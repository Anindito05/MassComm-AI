from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel

from app.database import get_db
from app.models import User, Campaign, CampaignDispatch
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/campaigns", tags=["Campaign Management"])

#  SCHEMAS 
class CampaignCreate(BaseModel):
    title: str
    content: str
    target_state: Optional[str] = None
    target_city: Optional[str] = None
    template_id: Optional[int] = None

#  ADMIN ROUTES 
@router.get("/audit-logs")
def view_audit_logs(user: User = Depends(require_admin)):
    """Your original route: Reserved for Module 3 Admin Auditing."""
    return {"message": "Welcome Admin. Here are the logs."}

#  MANAGER ROUTES 
@router.get("/filters")
def get_audience_filters(db: Session = Depends(get_db), current_manager: User = Depends(get_current_user)):
    """Gets unique states and cities for the Manager's dropdowns."""
    states = db.query(User.state).filter(User.role == "audience", User.state.isnot(None)).distinct().all()
    cities = db.query(User.city).filter(User.role == "audience", User.city.isnot(None)).distinct().all()
    
    return {
        "states": [s[0] for s in states],
        "cities": [c[0] for c in cities]
    }

@router.post("/dispatch")
def dispatch_campaign(
    payload: CampaignCreate, 
    db: Session = Depends(get_db), 
    current_manager: User = Depends(get_current_user)
):
    """Filters audience, creates campaign, and dispatches messages."""
    
    # Filter the Audience
    query = db.query(User).filter(User.role == "audience")
    if payload.target_state and payload.target_state != "all":
        query = query.filter(User.state == payload.target_state)
    if payload.target_city and payload.target_city != "all":
        query = query.filter(User.city == payload.target_city)
        
    target_audience = query.all()
    
    if not target_audience:
        raise HTTPException(status_code=404, detail="No audience members match these filters.")

    # Create the Campaign Record
    new_campaign = Campaign(
        title=payload.title,
        description=payload.content,
        created_by=current_manager.uid,
        template_id=payload.template_id if payload.template_id != "custom" else None,
        status="completed" # Auto-completing for Milestone 1 in-app delivery
    )
    db.add(new_campaign)
    db.flush() # Gets the new campaign ID before committing
    
    # Create the Dispatch Records (In-App Inbox Messages)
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
    
    return {
        "status": "success", 
        "message": f"Broadcast successfully dispatched to {len(target_audience)} citizens.",
        "recipients": len(target_audience)
    }

#  AUDIENCE ROUTES 
@router.get("/inbox")
def get_audience_inbox(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Fetches all messages for the logged-in Audience member."""
    dispatches = db.query(CampaignDispatch).filter(
        CampaignDispatch.recipient_uid == current_user.uid
    ).order_by(CampaignDispatch.sent_at.desc()).all()
    
    inbox = []
    for d in dispatches:
        inbox.append({
            "id": d.id,
            "title": d.campaign.title,
            "content": d.campaign.description,
            "sent_at": d.sent_at,
            "status": d.dispatch_status
        })
        
    return inbox