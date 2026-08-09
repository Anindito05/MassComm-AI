# backend/app/routers/admin.py
import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.dependencies.auth import require_admin
from app.models import (
    User,
    Campaign,
    CampaignDispatch
)

router = APIRouter(
    prefix="/admin",
    tags=["Admin Operations"]
)

def apply_campaign_scope(query, current_admin):
    """
    Restrict campaigns to organization unless user
    is Super Admin.
    """
    if not current_admin.is_super_admin:
        query = query.filter(
            User.organization == current_admin.organization
        )
    return query


@router.get("/campaigns")
def get_campaigns(
    page: int = 1,
    limit: int = 10,
    search: Optional[str] = None,
    status: Optional[str] = None,
    organization: Optional[str] = None,
    manager: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    query = (
        db.query(Campaign)
        .join(
            User,
            Campaign.created_by == User.uid
        )
    )
    query = apply_campaign_scope(query, current_admin)
    if search:
        query = query.filter(
            Campaign.title.ilike(f"%{search}%")
        )
    if status:
        query = query.filter(
            Campaign.status == status
        )
    if manager:
        query = query.filter(
            User.full_name.ilike(f"%{manager}%")
        )
    if current_admin.is_super_admin:
        if organization:

            query = query.filter(

                User.organization == organization

            )

    total = query.count()

    campaigns = (

        query

        .order_by(Campaign.created_at.desc())

        .offset((page - 1) * limit)

        .limit(limit)

        .all()

    )

    response = []

    for campaign in campaigns:

        dispatches = (

            db.query(CampaignDispatch)

            .filter(
                CampaignDispatch.campaign_id == campaign.id
            )

            .all()

        )

        delivered = len(

            [

                x

                for x in dispatches

                if x.dispatch_status in [

                    "sent",

                    "delivered"

                ]

            ]

        )

        failed = len(

            [

                x

                for x in dispatches

                if x.dispatch_status == "failed"

            ]

        )

        response.append(

            {

                "id": campaign.id,

                "title": campaign.title,

                "status": campaign.status,

                "created_at": campaign.created_at,

                "created_by": campaign.created_by,

                "creator_name": campaign.creator.full_name,

                "organization": campaign.creator.organization,

                "total_dispatches": len(dispatches),

                "delivered": delivered,

                "failed": failed

            }

        )

    return {

        "page": page,

        "limit": limit,

        "total": total,

        "campaigns": response

    }


# =====================================================
# CAMPAIGN DASHBOARD STATS
# =====================================================

@router.get("/campaigns/stats")
def campaign_statistics(

    db: Session = Depends(get_db),

    current_admin: User = Depends(require_admin)

):

    campaign_query = (

        db.query(Campaign)

        .join(

            User,

            Campaign.created_by == User.uid

        )

    )

    dispatch_query = (

        db.query(

            CampaignDispatch

        )

        .join(

            Campaign,

            CampaignDispatch.campaign_id == Campaign.id

        )

        .join(

            User,

            Campaign.created_by == User.uid

        )

    )

    campaign_query = apply_campaign_scope(

        campaign_query,

        current_admin

    )

    dispatch_query = apply_campaign_scope(

        dispatch_query,

        current_admin

    )

    campaigns = campaign_query.count()

    dispatches = dispatch_query.all()

    return {

        "total_campaigns": campaigns,

        "total_dispatches": len(dispatches),

        "delivered": len(

            [

                x

                for x in dispatches

                if x.dispatch_status in [

                    "sent",

                    "delivered"

                ]

            ]

        ),

        "failed": len(

            [

                x

                for x in dispatches

                if x.dispatch_status == "failed"

            ]

        ),

        "sms": len(

            [

                x

                for x in dispatches

                if x.channel == "sms"

            ]

        ),

        "email": len(

            [

                x

                for x in dispatches

                if x.channel == "email"

            ]

        ),

        "in_app": len(

            [

                x

                for x in dispatches

                if x.channel == "in_app"

            ]

        )

    }

# =====================================================
# CAMPAIGN DETAILS
# =====================================================

@router.get("/campaigns/{campaign_id}")
def campaign_details(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    query = (
        db.query(Campaign)
        .join(
            User,
            Campaign.created_by == User.uid
        )
        .filter(
            Campaign.id == campaign_id
        )
    )
    query = apply_campaign_scope(
        query,
        current_admin
    )
    campaign = query.first()
    if not campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )
    dispatches = (
        db.query(CampaignDispatch)
        .filter(
            CampaignDispatch.campaign_id == campaign.id
        )
        .all()
    )
    delivered = len([
        x for x in dispatches
        if x.dispatch_status in ["sent", "delivered"]
    ])
    failed = len([
        x for x in dispatches
        if x.dispatch_status == "failed"
    ])
    return {
        "campaign": {
            "id": campaign.id,
            "title": campaign.title,
            "description": campaign.description,
            "status": campaign.status,
            "created_at": campaign.created_at,
            "creator": {
                "uid": campaign.creator.uid,
                "name": campaign.creator.full_name,
                "email": campaign.creator.email,
                "organization": campaign.creator.organization
            }
        },
        "summary": {
            "total_dispatches": len(dispatches),
            "delivered": delivered,
            "failed": failed
        }
    }

@router.get("/campaigns/{campaign_id}/dispatches")
def campaign_dispatches(
    campaign_id: int,
    page: int = 1,
    limit: int = 20,
    search: Optional[str] = None,
    status: Optional[str] = None,
    channel: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    campaign = (
        db.query(Campaign)
        .join(
            User,
            Campaign.created_by == User.uid
        )
        .filter(
            Campaign.id == campaign_id
        )
        .first()
    )
    if not campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )
    if (
        not current_admin.is_super_admin
        and campaign.creator.organization != current_admin.organization
    ):
        raise HTTPException(
            status_code=403,
            detail="Access denied."
        )
    query = (
        db.query(
            CampaignDispatch
        )
        .filter(
            CampaignDispatch.campaign_id == campaign_id
        )
    )
    if status:
        query = query.filter(
            CampaignDispatch.dispatch_status == status
        )
    if channel:
        query = query.filter(
            CampaignDispatch.channel == channel
        )
    dispatches = query.all()
    records = []
    for dispatch in dispatches:
        recipient = (
            db.query(User)
            .filter(
                User.uid == dispatch.recipient_uid
            )
            .first()
        )
        if recipient is None:
            continue
        if search:
            keyword = search.lower()
            if (
                keyword not in recipient.full_name.lower()
                and keyword not in recipient.email.lower()
            ):
                continue
        records.append({
            "dispatch_id": dispatch.id,
            "recipient_uid": recipient.uid,
            "recipient_name": recipient.full_name,
            "email": recipient.email,
            "phone": recipient.phone_number,
            "organization": recipient.organization,
            "state": recipient.state,
            "city": recipient.city,
            "preferred_language": recipient.language_pref,
            "channel": dispatch.channel,
            "status": dispatch.dispatch_status,
            "sent_at": dispatch.sent_at
        })
    total = len(records)
    start = (page - 1) * limit
    end = start + limit
    return {
        "page": page,
        "limit": limit,
        "total": total,
        "records": records[start:end]

    }
@router.get("/users/all")
def get_all_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    """
    Super Admin:
        Can view every user.
    Organization Admin:
        Can only view users belonging to
        their own organization.
    """
    query = db.query(User)
    if not current_admin.is_super_admin:
        query = query.filter(
            User.organization == current_admin.organization
        )
    return (
        query
        .order_by(User.full_name.asc())
        .all()
    )
@router.get("/users/pending")
def get_pending_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    """
    Returns users waiting for approval.
    """
    query = db.query(User).filter(
        User.is_active == False
    )
    if not current_admin.is_super_admin:
        query = query.filter(
            User.organization == current_admin.organization
        )
    return (
        query
        .order_by(User.full_name.asc())
        .all()
    )
# APPROVE USER
@router.put("/users/{user_uid}/approve")
def approve_user(
    user_uid: str,
    role: str = "campaign_manager",
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    """
    Approves a pending workspace user.
    Admin may approve as:
        • campaign_manager
        • admin
    """
    target_user = (
        db.query(User)
        .filter(User.uid == user_uid)
        .first()
    )
    if not target_user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )
    if (
        not current_admin.is_super_admin
        and current_admin.organization != target_user.organization
    ):
        raise HTTPException(
            status_code=403,
            detail="Cannot approve users from another organization."
        )
    if role not in [
        "campaign_manager",
        "admin"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid role."
        )
    target_user.role = role
    target_user.is_active = True
    db.commit()
    return {
        "status": "success",
        "message": f"{target_user.full_name} approved as {role}."
    }
# DEAUTHORIZE USER
@router.put("/users/{user_uid}/deauthorize")
def deauthorize_user(
    user_uid: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    """
    Non-admin users are suspended immediately.
    Admin users require majority voting.
    """
    target_user = (
        db.query(User)
        .filter(User.uid == user_uid)
        .first()
    )
    if not target_user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )
    if (
        not current_admin.is_super_admin
        and current_admin.organization != target_user.organization
    ):
        raise HTTPException(
            status_code=403,
            detail="Cannot suspend users outside your organization."
        )
    # NORMAL USERS

    if target_user.role != "admin":
        target_user.is_active = False
        db.commit()
        return {
            "status": "success",
            "message": "Account suspended."
        }
    # ADMIN VOTING SYSTEM
    admin_query = db.query(User).filter(
        User.role == "admin",
        User.is_active == True
    )
    if not current_admin.is_super_admin:
        admin_query = admin_query.filter(
            User.organization == current_admin.organization
        )
    active_admins = admin_query.all()
    total_admins = len(active_admins)
    votes_required = (total_admins // 2) + 1
    try:
        current_votes = json.loads(
            target_user.deauth_votes or "[]"
        )
    except Exception:
        current_votes = []
    if current_admin.uid in current_votes:
        raise HTTPException(
            status_code=400,
            detail="You already voted."
        )
    current_votes.append(current_admin.uid)
    target_user.deauth_votes = json.dumps(current_votes)
    if len(current_votes) >= votes_required:
        target_user.is_active = False
        target_user.deauth_votes = "[]"
        db.commit()
        return {
            "status": "majority_reached",
            "message": "Administrator suspended."
        }
    db.commit()
    return {
        "status": "vote_cast",
        "votes": len(current_votes),
        "required": votes_required,
        "message": "Vote recorded."
    }