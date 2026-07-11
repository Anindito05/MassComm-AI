# app/routers/templates.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import CampaignTemplate, User
from app.schemas import TemplateCreate, TemplateResponse
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/templates", tags=["Campaign Templates"])

# Managers and Admins can view templates
@router.get("/", response_model=List[TemplateResponse])
def get_templates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user) 
):
    templates = db.query(CampaignTemplate).all()
    return templates

# Admins can create new templates
@router.post("/", response_model=TemplateResponse)
def create_template(
    template_data: TemplateCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    new_template = CampaignTemplate(
        category=template_data.category,
        template_name=template_data.template_name,
        base_content_english=template_data.base_content_english,
        suggested_channels=template_data.suggested_channels
    )
    db.add(new_template)
    db.commit()
    db.refresh(new_template)
    return new_template