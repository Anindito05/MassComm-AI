# backend/app/schemas.py
from pydantic import BaseModel, EmailStr
from typing import Optional

# --- USER SCHEMAS ---
class UserCreate(BaseModel):
    uid: str
    email: EmailStr
    full_name: str

class UserSyncRequest(BaseModel):
    email: str
    full_name: str
    requested_role: str = "audience" 
    phone_number: Optional[str] = None
    organization: Optional[str] = None
    state: Optional[str] = None
    city: Optional[str] = None
    language_pref: Optional[str] = "English"

class UserResponse(BaseModel):
    uid: str
    email: EmailStr
    full_name: str
    role: str
    is_active: bool

    class Config:
        from_attributes = True

# --- TEMPLATE SCHEMAS ---
class TemplateCreate(BaseModel):
    category: str # "emergency_alert", "awareness_drive", "educational", "announcement"
    template_name: str
    base_content_english: str
    suggested_channels: str

class TemplateResponse(BaseModel):
    id: int
    category: str
    template_name: str
    base_content_english: str
    suggested_channels: str

    class Config:
        from_attributes = True