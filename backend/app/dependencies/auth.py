# dependencies/auth.py
import os
import firebase_admin
from firebase_admin import credentials, auth
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.config import settings

if not firebase_admin._apps:
    if not os.path.exists(settings.FIREBASE_CREDS_PATH):
        raise RuntimeError(
            f"CRITICAL: Firebase credentials not found at '{settings.FIREBASE_CREDS_PATH}'. "
            "Please download your service account JSON from Firebase and place it in the backend folder."
        )
    cred = credentials.Certificate(settings.FIREBASE_CREDS_PATH)
    firebase_admin.initialize_app(cred)

security = HTTPBearer()

def verify_firebase_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verifies the JWT token with Firebase and returns the decoded token data."""
    token = credentials.credentials
    try:
        decoded_token = auth.verify_id_token(token)
        return decoded_token
    except auth.ExpiredIdTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid authentication credentials: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )

def get_current_user(decoded_token: dict = Depends(verify_firebase_token), db: Session = Depends(get_db)):
    """Fetches the user from MySQL using the Firebase UID."""
    uid = decoded_token.get("uid")
    user = db.query(User).filter(User.uid == uid).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found in MySQL database. Needs synchronization.",
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated.",
        )
        
    return user

def require_admin(user: User = Depends(get_current_user)):
    """RBAC Dependency: Only allows admins."""
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions. Admin access required."
        )
    return user

def require_campaign_manager(user: User = Depends(get_current_user)):
    """RBAC Dependency: Allows admins and campaign managers."""
    if user.role not in ["admin", "campaign_manager"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions. Campaign Manager access required."
        )
    return user