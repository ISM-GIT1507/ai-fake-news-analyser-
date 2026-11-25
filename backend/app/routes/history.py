import json
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional, List

from app.database import get_db
from app.models.user import User
from app.models.analysis import Analysis
from app.models.evidence import Evidence
from app.schemas.analysis import AnalysisBaseResponse, AnalysisDetailResponse
from app.utils.security import get_optional_current_user
from app.routes.text_analysis import _get_or_create_demo_user

router = APIRouter(prefix="/history", tags=["Analysis History"])

@router.get("", response_model=List[AnalysisBaseResponse])
def get_history(
    input_type: Optional[str] = Query(None, description="Filter by type: text, url, image, video, fact_check"),
    classification: Optional[str] = Query(None, description="Filter by classification"),
    search: Optional[str] = Query(None, description="Search term in title or content"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user.id if current_user else _get_or_create_demo_user(db).id
    query = db.query(Analysis).filter(Analysis.user_id == user_id)
    
    if input_type and input_type != "all":
        query = query.filter(Analysis.input_type == input_type)
    if classification and classification != "all":
        query = query.filter(Analysis.classification == classification)
    if search:
        query = query.filter(
            (Analysis.title.ilike(f"%{search}%")) |
            (Analysis.input_reference.ilike(f"%{search}%"))
        )

    records = query.order_by(desc(Analysis.created_at)).offset(offset).limit(limit).all()
    return records

@router.get("/{analysis_id}", response_model=AnalysisDetailResponse)
def get_analysis_detail(
    analysis_id: int,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user.id if current_user else _get_or_create_demo_user(db).id
    analysis = db.query(Analysis).filter(
        Analysis.id == analysis_id,
        Analysis.user_id == user_id
    ).first()
    
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis record not found.")

    claims = []
    if analysis.claims_json:
        try:
            claims = json.loads(analysis.claims_json)
        except Exception:
            claims = []

    metadata = {}
    if analysis.metadata_json:
        try:
            metadata = json.loads(analysis.metadata_json)
        except Exception:
            metadata = {}

    evidence_items = db.query(Evidence).filter(Evidence.analysis_id == analysis.id).all()

    return {
        "id": analysis.id,
        "title": analysis.title,
        "input_type": analysis.input_type,
        "input_reference": analysis.input_reference,
        "classification": analysis.classification,
        "confidence_score": analysis.confidence_score,
        "sensationalism_score": analysis.sensationalism_score,
        "explanation": analysis.explanation,
        "created_at": analysis.created_at,
        "claims": claims,
        "evidence_items": evidence_items,
        "metadata": metadata
    }

@router.delete("/{analysis_id}", status_code=status.HTTP_200_OK)
def delete_analysis(
    analysis_id: int,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user.id if current_user else _get_or_create_demo_user(db).id
    analysis = db.query(Analysis).filter(
        Analysis.id == analysis_id,
        Analysis.user_id == user_id
    ).first()
    
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis record not found.")

    db.delete(analysis)
    db.commit()
    return {"message": "Analysis record deleted successfully.", "id": analysis_id}
