# backend/app/models.py
from sqlalchemy import Column, String, Integer, Boolean, Enum, Text, ForeignKey, BigInteger, DateTime, func
from sqlalchemy.orm import relationship
from datetime import datetime 
from app.database import Base

class User(Base):
    __tablename__ = "users"
    uid = Column(String(50), primary_key=True, index=True)
    full_name = Column(String(100), nullable=False) # CHANGED FROM 'name'
    email = Column(String(100), unique=True, index=True, nullable=False)
    phone_number = Column(String(20), nullable=True)
    organization = Column(String(100), nullable=True)
    state = Column(String(50), nullable=True)
    city = Column(String(50), nullable=True) 
    language_pref = Column(String(50), default="English")
    role = Column(String(20), default="audience") 
    is_active = Column(Boolean, default=True) 
    is_super_admin = Column(Boolean, default=False) 
    deauth_votes = Column(Text, default="[]") 
    created_at = Column(DateTime, default=datetime.utcnow)

    # ADDED MISSING RELATIONSHIPS
    profile = relationship("UserProfile", back_populates="user")
    campaigns = relationship("Campaign", back_populates="creator")

class UserProfile(Base):
    __tablename__ = "user_profiles"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False)
    department = Column(String(100))
    geographical_scope = Column(String(100))
    preferred_language = Column(String(50), default="English")

    user = relationship("User", back_populates="profile")

class AudienceSegment(Base):
    __tablename__ = "audience_segments"
    id = Column(Integer, primary_key=True, autoincrement=True)
    segment_name = Column(String(100), nullable=False)
    geographical_region = Column(String(100))
    language_preference = Column(String(50))
    demographic_group = Column(String(100))
    recipient_count = Column(Integer, default=0)

    campaigns = relationship("Campaign", back_populates="segment")

class CampaignTemplate(Base):
    __tablename__ = "campaign_templates"
    id = Column(Integer, primary_key=True, autoincrement=True)
    category = Column(Enum("emergency_alert", "awareness_drive", "educational", "announcement"), nullable=False)
    template_name = Column(String(150), nullable=False)
    base_content_english = Column(Text, nullable=False)
    suggested_channels = Column(String(100), nullable=False)

    campaigns = relationship("Campaign", back_populates="template")

class Campaign(Base):
    __tablename__ = "campaigns"
    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    created_by = Column(String(128), ForeignKey("users.uid"), nullable=False)
    segment_id = Column(Integer, ForeignKey("audience_segments.id", ondelete="SET NULL"))
    template_id = Column(Integer, ForeignKey("campaign_templates.id", ondelete="SET NULL"))
    status = Column(Enum("draft", "scheduled", "processing", "completed", "failed"), default="draft")
    created_at = Column(DateTime, default=func.now())

    creator = relationship("User", back_populates="campaigns")
    segment = relationship("AudienceSegment", back_populates="campaigns")
    template = relationship("CampaignTemplate", back_populates="campaigns")
    dispatches = relationship("CampaignDispatch", back_populates="campaign")

class Recipient(Base):
    __tablename__ = "recipients"
    id = Column(Integer, primary_key=True, autoincrement=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(255))
    phone_number = Column(String(20), nullable=False)
    whatsapp_active = Column(Boolean, default=True)
    geographical_region = Column(String(100))
    primary_language = Column(String(50), default="English")
    is_active = Column(Boolean, default=True)

class CampaignDispatch(Base):
    __tablename__ = "campaign_dispatches"
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=False)
    recipient_uid = Column(String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False) 
    
    channel = Column(Enum("email", "sms", "whatsapp", "in_app"), default="in_app")
    dispatch_status = Column(Enum("queued", "sent", "delivered", "failed"), default="delivered")
    error_message = Column(Text)
    sent_at = Column(DateTime, default=func.now())

    campaign = relationship("Campaign", back_populates="dispatches")
    recipient = relationship("User", foreign_keys=[recipient_uid])