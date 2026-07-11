from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import UserSyncRequest
from app.dependencies.auth import verify_firebase_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/sync-user")
def sync_firebase_user(
    sync_data: UserSyncRequest,
    decoded_token: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    uid = decoded_token.get("uid")
    existing_user = db.query(User).filter(User.uid == uid).first()
    
    if existing_user:
        if sync_data.full_name != "User" and existing_user.full_name == "User":
            existing_user.full_name = sync_data.full_name
            db.commit()
            db.refresh(existing_user)

        return {
            "message": "User already synced.",
            "uid": existing_user.uid,
            "role": existing_user.role,
            "is_active": existing_user.is_active
        }
    
    #  ROLE LOGIC & BOOTSTRAP 
    user_count = db.query(User).count()
    is_first_user = user_count == 0
    
    if is_first_user:
        assigned_role = "admin"
        assigned_status = True
    elif sync_data.requested_role == "campaign_manager":
        assigned_role = "campaign_manager"
        assigned_status = False # Internal staff must be approved by Admin
    else:
        assigned_role = "audience"
        assigned_status = True # Public get immediate access

    try:
        new_user = User(
            uid=uid,
            email=sync_data.email,
            full_name=sync_data.full_name,
            phone_number=sync_data.phone_number,
            organization=sync_data.organization,
            state=sync_data.state,
            city=sync_data.city,
            language_pref=sync_data.language_pref,
            role=assigned_role,
            is_active=assigned_status
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        return {
            "message": "User successfully synced.",
            "uid": new_user.uid,
            "role": new_user.role,
            "is_active": new_user.is_active
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))