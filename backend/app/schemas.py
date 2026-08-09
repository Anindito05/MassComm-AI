# backend/app/schemas.py
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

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

class DispatchResponse(BaseModel):
    id: int
    recipient_uid: str
    channel: str
    dispatch_status: str
    sent_at: datetime

    class Config:
        from_attributes = True


class CampaignAdminResponse(BaseModel):
    id: int
    title: str
    status: str
    created_at: datetime

    created_by: str
    creator_name: str
    organization: str

    total_dispatches: int
    delivered: int
    failed: int

    class Config:
        from_attributes = True


class CampaignStats(BaseModel):
    total_campaigns: int
    total_dispatches: int
    delivered: int
    failed: int

    sms: int
    email: int
    in_app: int