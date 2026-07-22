import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, Union
from pydantic import BaseModel

from app.database import get_db
from app.models import User, Campaign, CampaignDispatch
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/campaigns", tags=["Campaign Management"])

# --- HELPER LOGIC ---
def get_language_code(language_name: str) -> str:
    """Maps the database language preference to the JSON keys."""
    mapping = {
        "English": "en", "Assamese": "en-as", "Bengali": "en-bn",
        "Gujarati": "en-gu", "Hindi": "en-hi", "Kannada": "en-kn",
        "Malayalam": "en-ml", "Marathi": "en-mr", "Odia": "en-or",
        "Punjabi": "en-pa", "Tamil": "en-ta", "Telugu": "en-te"
    }
    return mapping.get(language_name, "en") # Default to English if not found

# --- SCHEMAS ---
class CampaignCreate(BaseModel):
    title: str
    content: Union[dict, str] # Can accept the AI JSON dictionary or standard strings
    target_state: Optional[str] = None
    target_city: Optional[str] = None
    template_id: Optional[int] = None

# --- ADMIN ROUTES ---
@router.get("/audit-logs")
def view_audit_logs(user: User = Depends(require_admin)):
    return {"message": "Welcome Admin. Here are the logs."}

# --- MANAGER ROUTES ---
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
    query = db.query(User).filter(User.role == "audience")
    if payload.target_state and payload.target_state != "all":
        query = query.filter(User.state == payload.target_state)
    if payload.target_city and payload.target_city != "all":
        query = query.filter(User.city == payload.target_city)
        
    target_audience = query.all()
    if not target_audience:
        raise HTTPException(status_code=404, detail="No audience members match these filters.")

    # Convert the AI JSON dictionary to a string so MySQL can save it in the description column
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
    
    # Send IN_APP messages only for Phase 1
    dispatches = []
    for user in target_audience:
        dispatch = CampaignDispatch(
            campaign_id=new_campaign.id,
            recipient_uid=user.uid,
            channel="in_app",
            dispatch_status="delivered"
        )
        dispatches.append(dispatch)
        
    db.add_all(dispatches)
    db.commit()
    
    return {"status": "success", "message": f"Broadcast dispatched to {len(target_audience)} citizens."}

# --- AUDIENCE ROUTES ---
@router.get("/inbox")
def get_audience_inbox(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    dispatches = db.query(CampaignDispatch).filter(
        CampaignDispatch.recipient_uid == current_user.uid
    ).order_by(CampaignDispatch.sent_at.desc()).all()
    
    inbox = []
    user_lang_code = get_language_code(current_user.language_pref)
    
    for d in dispatches:
        localized_message = d.campaign.description
        
        # Determine if the message is standard text or an AI JSON dictionary
        try:
            content_dict = json.loads(d.campaign.description)
            if "translations" in content_dict:
                # Extract the user's specific language, fallback to English if missing
                localized_message = content_dict["translations"].get(user_lang_code, content_dict["translations"].get("en", ""))
        except json.JSONDecodeError:
            pass # It was a normal string from Milestone 1, just pass it through normally
            
        inbox.append({
            "id": d.id,
            "title": d.campaign.title,
            "content": localized_message,
            "sent_at": d.sent_at,
            "status": d.dispatch_status
        })
        
    return inbox