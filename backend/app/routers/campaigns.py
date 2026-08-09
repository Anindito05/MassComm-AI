# backend/app/routers/campaigns.py
import json
import asyncio
import httpx
import requests
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, Union, List
from pydantic import BaseModel

from app.database import get_db
from app.models import User, Campaign, CampaignDispatch
from app.dependencies.auth import get_current_user, require_admin
from app.services.twilio_service import send_sms

router = APIRouter(prefix="/campaigns", tags=["Campaign Management"])

def get_language_code(language_name: str) -> str:
    mapping = {
        "English": "en", "Assamese": "en-as", "Bengali": "en-bn",
        "Gujarati": "en-gu", "Hindi": "en-hi", "Kannada": "en-kn",
        "Malayalam": "en-ml", "Marathi": "en-mr", "Odia": "en-or",
        "Punjabi": "en-pa", "Tamil": "en-ta", "Telugu": "en-te"
    }
    return mapping.get(language_name, "en")

async def send_all_emails_async(email_payloads):
    """Fires multiple HTTP requests concurrently using async/await."""
    async with httpx.AsyncClient() as client:
        tasks = [
            client.post("http://localhost:5000/api/mail", json=payload, timeout=15.0)
            for payload in email_payloads
        ]
        # Await all of them simultaneously
        results = await asyncio.gather(*tasks, return_exceptions=True)
        return results


class CampaignCreate(BaseModel):
    title: str
    content: Union[dict, str]
    target_state: Optional[str] = None
    target_city: Optional[str] = None
    template_id: Optional[int] = None
    channels: Optional[List[str]] = ["in_app"]

@router.get("/audit-logs")
def view_audit_logs(user: User = Depends(require_admin)):
    return {"message": "Welcome Admin. Here are the logs."}

@router.get("/filters")
def get_audience_filters(db: Session = Depends(get_db), current_manager: User = Depends(get_current_user)):
    states = db.query(User.state).filter(User.role == "audience", User.state.isnot(None)).distinct().all()
    cities = db.query(User.city).filter(User.role == "audience", User.city.isnot(None)).distinct().all()
    return {"states": [s[0] for s in states], "cities": [c[0] for c in cities]}

@router.post("/dispatch")
def dispatch_campaign(
    payload: CampaignCreate, 
    db: Session = Depends(get_db), 
    current_manager: User = Depends(get_current_user)
):
    query = db.query(User).filter(
        User.role == "audience",
        User.organization == current_manager.organization
    )
    if payload.target_state and payload.target_state != "all":
        query = query.filter(User.state == payload.target_state)
    if payload.target_city and payload.target_city != "all":
        query = query.filter(User.city == payload.target_city)
        
    target_audience = query.all()
    if not target_audience:
        raise HTTPException(status_code=404, detail="No audience members found in your organization matching these filters.")

    campaign_description = json.dumps(payload.content) if isinstance(payload.content, dict) else payload.content

    new_campaign = Campaign(
        title=payload.title,
        description=campaign_description,
        created_by=current_manager.uid,
        template_id=payload.template_id if payload.template_id != "custom" else None,
        status="completed"
    )
    db.add(new_campaign)
    db.flush() 

    # Channel Selection Logic
    selected_channels = set(payload.channels or [])
    selected_channels.add("in_app") # Web In-App is MANDATORY
    
    dispatches = []
    email_payloads = []  
    email_dispatches = []   
    
    for user in target_audience:
        user_lang_code = get_language_code(user.language_pref)
        
        # Extract localized text for SMS/Email payloads
        localized_text = campaign_description
        if isinstance(payload.content, dict) and "translations" in payload.content:
            localized_text = payload.content["translations"].get(user_lang_code, payload.content["translations"].get("en", ""))

        # 1. MANDATORY WEB IN-APP DISPATCH
        dispatches.append(CampaignDispatch(
            campaign_id=new_campaign.id,
            recipient_uid=user.uid,
            channel="in_app",
            dispatch_status="delivered"
        ))
        
        # 2. OPTIONAL SMS DISPATCH
        if "sms" in selected_channels and user.phone_number:
            sms_body = f"ALERT: {payload.title}\n{localized_text}"
            sms_sent = send_sms(user.phone_number, sms_body)
            
            dispatches.append(CampaignDispatch(
                campaign_id=new_campaign.id,
                recipient_uid=user.uid,
                channel="sms",
                dispatch_status="sent" if sms_sent else "failed"
            ))

        # 3. ASYNC EMAIL QUEUE (Prepares the data, does not send yet)
        if "email" in selected_channels and user.email:
            mail_payload = {
                "to": user.email,
                "subject": f"MassComm AI Alert: {payload.title}",
                "text": localized_text
            }
            email_payloads.append(mail_payload)
            
            dispatch_record = CampaignDispatch(
                campaign_id=new_campaign.id,
                recipient_uid=user.uid,
                channel="email",
                dispatch_status="queued"
            )
            email_dispatches.append(dispatch_record)
            dispatches.append(dispatch_record)
            
    if email_payloads:
        try:
            print(f"🚀 Firing {len(email_payloads)} emails concurrently via Node.js...")
            # Execute the async function from our synchronous route
            results = asyncio.run(send_all_emails_async(email_payloads))
            
            for dispatch_record, result in zip(email_dispatches, results):
                if isinstance(result, Exception):
                    print(f" Node.js Mailer Error: {result}")
                    dispatch_record.dispatch_status = "failed"
                elif result.status_code == 200:
                    dispatch_record.dispatch_status = "sent"
                else:
                    dispatch_record.dispatch_status = "failed"
        except Exception as e:
            print(f" Async Execution Error: {e}")
            for d in email_dispatches:
                d.dispatch_status = "failed"
        
    db.add_all(dispatches)
    db.commit()
    
    return {
        "status": "success", 
        "message": f"Broadcast dispatched to {len(target_audience)} citizens across channels: {', '.join(selected_channels)}."
    }

@router.get("/inbox")
def get_audience_inbox(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    dispatches = db.query(CampaignDispatch).filter(
        CampaignDispatch.recipient_uid == current_user.uid
    ).order_by(CampaignDispatch.sent_at.desc()).all()
    
    inbox = []
    user_lang_code = get_language_code(current_user.language_pref)
    
    for d in dispatches:
        localized_message = d.campaign.description
        
        try:
            content_dict = json.loads(d.campaign.description)
            if "translations" in content_dict:
                localized_message = content_dict["translations"].get(user_lang_code, content_dict["translations"].get("en", ""))
        except json.JSONDecodeError:
            pass
            
        inbox.append({
            "id": d.id,
            "title": d.campaign.title,
            "content": localized_message,
            "sent_at": d.sent_at,
            "channel": d.channel,
            "status": d.dispatch_status
        })
        
    return inbox

@router.get("/my-campaigns")
def get_manager_campaigns(
    db: Session = Depends(get_db), 
    current_manager: User = Depends(get_current_user)
):
    """Retrieves all campaigns dispatched by the logged-in campaign manager."""
    campaigns = (
        db.query(Campaign)
        .filter(Campaign.created_by == current_manager.uid)
        .order_by(Campaign.created_at.desc())
        .all()
    )

    result = []
    for c in campaigns:
        # Calculate dispatch counts
        total_dispatches = len(c.dispatches)
        delivered = sum(1 for d in c.dispatches if d.dispatch_status in ["delivered", "sent"])
        failed = sum(1 for d in c.dispatches if d.dispatch_status == "failed")

        # Parse JSON content if applicable
        parsed_content = c.description
        try:
            parsed_content = json.loads(c.description)
        except (json.JSONDecodeError, TypeError):
            pass

        result.append({
            "id": c.id,
            "title": c.title,
            "description": parsed_content,
            "status": c.status,
            "created_at": c.created_at,
            "total_dispatches": total_dispatches,
            "delivered": delivered,
            "failed": failed,
        })
        
    return result