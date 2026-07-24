import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.dependencies.auth import require_admin, get_current_user 

router = APIRouter(prefix="/admin", tags=["Admin Operations"])

@router.get("/users/all")
def get_all_users(db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """Fetches system users based on Admin clearance level."""
    query = db.query(User)
    
    # Normal admins can only see users in their organization
    if not current_admin.is_super_admin:
        query = query.filter(User.organization == current_admin.organization)
        
    return query.all()

@router.get("/users/pending")
def get_pending_users(db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """Fetches users waiting for access activation."""
    query = db.query(User).filter(User.is_active == False)
    
    # FIX 2: If the user is NOT a Super Admin, strictly filter by their organization
    if current_admin.is_super_admin == False:
        query = query.filter(User.organization == current_admin.organization)
        
    return query.all()

@router.put("/users/{user_uid}/approve")
def approve_user(user_uid: str, role: str = "campaign_manager", db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """Approves a user account and sets their final workspace role."""
    target_user = db.query(User).filter(User.uid == user_uid).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Prevent normal admins from approving users outside their organization
    if current_admin.is_super_admin == False and current_admin.organization != target_user.organization:
        raise HTTPException(status_code=403, detail="You can only approve members of your own organization.")

    if role not in ["admin", "campaign_manager"]:
        raise HTTPException(status_code=400, detail="Invalid workspace role conversion")
        
    # Apply the role the Admin clicked in the frontend!
    target_user.role = role
    target_user.is_active = True
    db.commit()
    return {"message": f"User approved as {role}."}

@router.put("/users/{user_uid}/deauthorize")
def deauthorize_user(user_uid: str, db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """De-authorizes managers or audience immediately. Admins require majority voting."""
    target_user = db.query(User).filter(User.uid == user_uid).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Target user not found")

    # Prevent normal admins from deauthorizing users outside their organization
    if current_admin.is_super_admin == False and current_admin.organization != target_user.organization:
        raise HTTPException(status_code=403, detail="You cannot deauthorize members of another organization.")

    # Flow for standard accounts
    if target_user.role != "admin":
        target_user.is_active = False
        db.commit()
        return {"status": "success", "message": f"Account suspended."}

    # Voting flow for Admins
    all_admins = db.query(User).filter(User.role == "admin", User.is_active == True).all()
    total_admin_count = len(all_admins)
    required_votes = (total_admin_count // 2) + 1

    try:
        current_votes = json.loads(target_user.deauth_votes or "[]")
    except Exception:
        current_votes = []

    if current_admin.uid in current_votes:
        raise HTTPException(status_code=400, detail="You have already cast your vote against this Admin.")

    current_votes.append(current_admin.uid)
    target_user.deauth_votes = json.dumps(current_votes)

    if len(current_votes) >= required_votes:
        target_user.is_active = False
        target_user.deauth_votes = "[]"
        db.commit()
        return {"status": "majority_reached", "message": f"Admin suspended."}
    
    db.commit()
    return {
        "status": "vote_cast", 
        "message": f"Vote recorded. Current tally: {len(current_votes)}/{required_votes} required."
    }