# backend/app/routers/ai_router.py
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.dependencies.auth import get_current_user
from app.models import User
from app.services.ai_service import generate_multilingual_campaign

router = APIRouter(prefix="/ai", tags=["AI Integration"])

class AIGenerateRequest(BaseModel):
    location: str
    event: str
    severity: str
    details: str

@router.post("/generate")
async def generate_content(
    payload: AIGenerateRequest, 
    current_manager: User = Depends(get_current_user)
):
    """Endpoint for managers to generate AI translations."""
    if current_manager.role not in ["campaign_manager", "admin"]:
        raise HTTPException(status_code=403, detail="Unauthorized")
        
    try:
        ai_response = await generate_multilingual_campaign(
            location=payload.location,
            event=payload.event,
            severity=payload.severity,
            details=payload.details
        )
        return {"status": "success", "data": ai_response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))