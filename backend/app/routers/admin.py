import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.dependencies.auth import require_admin 

router = APIRouter(prefix="/admin", tags=["Admin Operations"])

@router.get("/users/all")
def get_all_users(db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """Fetches every system user for monitoring."""
    return db.query(User).all()

@router.get("/users/pending")
def get_pending_users(db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """Fetches users waiting for access activation."""
    return db.query(User).filter(User.is_active == False).all()

@router.put("/users/{user_uid}/approve")
def approve_user(user_uid: str, role: str = "campaign_manager", db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """Approves a user account and sets their final workspace role."""
    user = db.query(User).filter(User.uid == user_uid).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if role not in ["admin", "campaign_manager"]:
        raise HTTPException(status_code=400, detail="Invalid workspace role conversion")
        
    user.role = role
    user.is_active = True
    db.commit()
    return {"message": f"User approved as {role}."}

@router.put("/users/{user_uid}/deauthorize")
def deauthorize_user(user_uid: str, db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """De-authorizes managers or audience immediately. Admins require majority voting."""
    target_user = db.query(User).filter(User.uid == user_uid).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Target user not found")

    # Flow for standard accounts
    if target_user.role != "admin":
        target_user.is_active = False
        db.commit()
        return {"status": "success", "message": f"{target_user.role.capitalize()} account suspended."}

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
        return {"status": "majority_reached", "message": f"Majority verified ({len(current_votes)}/{total_admin_count}). Admin suspended."}
    
    db.commit()
    return {
        "status": "vote_cast", 
        "message": f"Vote recorded. Current tally: {len(current_votes)} out of {total_admin_count} active admins. Needs {required_votes} to execute."
    }