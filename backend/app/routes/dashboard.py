import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import Optional, List

from app.database import get_db
from app.models.user import User
from app.models.analysis import Analysis
from app.schemas.dashboard import DashboardStatsResponse, DistributionItem, TrendItem
from app.schemas.analysis import AnalysisBaseResponse
from app.utils.security import get_optional_current_user
from app.routes.text_analysis import _get_or_create_demo_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard Analytics"])

@router.get("/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user.id if current_user else _get_or_create_demo_user(db).id
    user_query = db.query(Analysis).filter(Analysis.user_id == user_id)
    
    total = user_query.count()
    reliable = user_query.filter(Analysis.classification == "Likely Reliable").count()
    misleading = user_query.filter(Analysis.classification == "Potentially Misleading").count()
    unverified = user_query.filter(Analysis.classification == "Unverified").count()
    insufficient = user_query.filter(Analysis.classification == "Insufficient Evidence").count()

    avg_conf_raw = db.query(func.avg(Analysis.confidence_score)).filter(Analysis.user_id == user_id).scalar()
    avg_conf = round(float(avg_conf_raw), 1) if avg_conf_raw else 0.0

    # Type distribution
    type_counts = db.query(Analysis.input_type, func.count(Analysis.id)).filter(
        Analysis.user_id == user_id
    ).group_by(Analysis.input_type).all()
    
    distribution_map = {
        "text": {"name": "Text & Articles", "color": "#8B5CF6"},      # Purple
        "url": {"name": "URL Sources", "color": "#06B6D4"},           # Cyan
        "image": {"name": "Image Forensics", "color": "#EC4899"},     # Pink
        "video": {"name": "Video Analysis", "color": "#3B82F6"},      # Blue
        "fact_check": {"name": "Fact Checking", "color": "#10B981"}   # Emerald
    }
    
    distribution = []
    found_types = set()
    for itype, count in type_counts:
        meta = distribution_map.get(itype, {"name": itype.capitalize(), "color": "#6366F1"})
        distribution.append(DistributionItem(name=meta["name"], value=count, color=meta["color"]))
        found_types.add(itype)
        
    for k, meta in distribution_map.items():
        if k not in found_types:
            distribution.append(DistributionItem(name=meta["name"], value=0, color=meta["color"]))

    # Activity trends for last 7 days
    today = datetime.datetime.utcnow().date()
    trends = []
    for i in range(6, -1, -1):
        day = today - datetime.timedelta(days=i)
        day_start = datetime.datetime.combine(day, datetime.time.min)
        day_end = datetime.datetime.combine(day, datetime.time.max)
        
        day_records = user_query.filter(
            Analysis.created_at >= day_start,
            Analysis.created_at <= day_end
        ).all()
        
        day_rel = sum(1 for r in day_records if r.classification == "Likely Reliable")
        day_mis = sum(1 for r in day_records if r.classification == "Potentially Misleading")
        day_unv = sum(1 for r in day_records if r.classification in ("Unverified", "Insufficient Evidence"))
        
        trends.append(TrendItem(
            date=day.strftime("%b %d"),
            reliable=day_rel,
            misleading=day_mis,
            unverified=day_unv,
            total=len(day_records)
        ))

    recent = user_query.order_by(desc(Analysis.created_at)).limit(5).all()

    return {
        "total_analyses": total,
        "reliable_count": reliable,
        "misleading_count": misleading,
        "unverified_count": unverified,
        "insufficient_evidence_count": insufficient,
        "average_confidence": avg_conf,
        "type_distribution": distribution,
        "activity_trends": trends,
        "recent_analyses": recent
    }

@router.get("/recent", response_model=List[AnalysisBaseResponse])
def get_recent_analyses(
    limit: int = 5,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user.id if current_user else _get_or_create_demo_user(db).id
    recent = db.query(Analysis).filter(
        Analysis.user_id == user_id
    ).order_by(desc(Analysis.created_at)).limit(limit).all()
    return recent
