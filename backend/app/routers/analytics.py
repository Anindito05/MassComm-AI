# app/routers/analytics.py
#
# NEW FILE — does not modify any existing router, model, or logic.
# Provides read-only aggregate stats for the Admin and Manager dashboards.

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import Optional

from app.database import get_db
from app.models import User, Campaign, CampaignDispatch, CampaignTemplate
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/analytics", tags=["Analytics"])


# ---------------------------------------------------------------------------
# Admin-only: system-wide overview
# ---------------------------------------------------------------------------
@router.get("/overview")
def system_overview(db: Session = Depends(get_db), current_admin: User = Depends(require_admin)):
    """High-level counts for the Admin dashboard."""

    # Users by role
    role_counts_raw = db.query(User.role, func.count(User.uid)).group_by(User.role).all()
    users_by_role = {role: count for role, count in role_counts_raw}

    # Pending approvals (managers awaiting activation)
    pending_count = db.query(User).filter(User.is_active == False).count()

    # Campaigns by status
    campaign_status_raw = db.query(Campaign.status, func.count(Campaign.id)).group_by(Campaign.status).all()
    campaigns_by_status = {status: count for status, count in campaign_status_raw}

    # Dispatches by channel
    channel_raw = db.query(CampaignDispatch.channel, func.count(CampaignDispatch.id)).group_by(CampaignDispatch.channel).all()
    dispatches_by_channel = {channel: count for channel, count in channel_raw}

    # Templates by category
    template_category_raw = db.query(CampaignTemplate.category, func.count(CampaignTemplate.id)).group_by(CampaignTemplate.category).all()
    templates_by_category = {category: count for category, count in template_category_raw}

    # Audience by state (top 8)
    state_raw = (
        db.query(User.state, func.count(User.uid))
        .filter(User.role == "audience", User.state.isnot(None))
        .group_by(User.state)
        .order_by(func.count(User.uid).desc())
        .limit(8)
        .all()
    )
    audience_by_state = [{"state": s, "count": c} for s, c in state_raw]

    # Dispatch volume for the last 7 days (for a simple line/bar chart)
    seven_days_ago = datetime.utcnow() - timedelta(days=6)
    daily_raw = (
        db.query(func.date(CampaignDispatch.sent_at), func.count(CampaignDispatch.id))
        .filter(CampaignDispatch.sent_at >= seven_days_ago)
        .group_by(func.date(CampaignDispatch.sent_at))
        .order_by(func.date(CampaignDispatch.sent_at))
        .all()
    )
    daily_dispatch_volume = [{"date": str(d), "count": c} for d, c in daily_raw]

    return {
        "users_by_role": users_by_role,
        "pending_approvals": pending_count,
        "campaigns_by_status": campaigns_by_status,
        "dispatches_by_channel": dispatches_by_channel,
        "templates_by_category": templates_by_category,
        "audience_by_state": audience_by_state,
        "daily_dispatch_volume": daily_dispatch_volume,
        "total_users": db.query(User).count(),
        "total_campaigns": db.query(Campaign).count(),
        "total_dispatches": db.query(CampaignDispatch).count(),
    }


# ---------------------------------------------------------------------------
# Campaign manager: their own campaign performance
# ---------------------------------------------------------------------------
@router.get("/manager-summary")
def manager_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Stats scoped to the logged-in manager's own campaigns.
    Admins get the same view but scoped to campaigns they personally created."""

    my_campaigns = db.query(Campaign).filter(Campaign.created_by == current_user.uid)
    my_campaign_ids = [c.id for c in my_campaigns.all()]

    total_campaigns = len(my_campaign_ids)

    status_raw = (
        db.query(Campaign.status, func.count(Campaign.id))
        .filter(Campaign.created_by == current_user.uid)
        .group_by(Campaign.status)
        .all()
    )
    campaigns_by_status = {status: count for status, count in status_raw}

    total_recipients_reached = 0
    if my_campaign_ids:
        total_recipients_reached = (
            db.query(func.count(CampaignDispatch.id))
            .filter(CampaignDispatch.campaign_id.in_(my_campaign_ids))
            .scalar()
        ) or 0

    # Most recent campaigns with their recipient counts
    recent = my_campaigns.order_by(Campaign.created_at.desc()).limit(5).all()
    recent_campaigns = []
    for c in recent:
        recipient_count = db.query(func.count(CampaignDispatch.id)).filter(
            CampaignDispatch.campaign_id == c.id
        ).scalar() or 0
        recent_campaigns.append({
            "id": c.id,
            "title": c.title,
            "status": c.status,
            "created_at": c.created_at,
            "recipient_count": recipient_count,
        })

    return {
        "total_campaigns": total_campaigns,
        "campaigns_by_status": campaigns_by_status,
        "total_recipients_reached": total_recipients_reached,
        "recent_campaigns": recent_campaigns,
    }


# ---------------------------------------------------------------------------
# Audience filter helper reused for a small "reach estimate" widget
# ---------------------------------------------------------------------------
@router.get("/audience-count")
def audience_count(
    state: Optional[str] = None,
    city: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Returns how many audience members match a given state/city filter —
    useful for showing a live 'this will reach N people' estimate while a
    manager is still filling out the broadcast form, before they dispatch it."""
    query = db.query(User).filter(User.role == "audience")
    if state and state != "all":
        query = query.filter(User.state == state)
    if city and city != "all":
        query = query.filter(User.city == city)
    return {"count": query.count()}
