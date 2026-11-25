import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.models.user import User
from app.models.analysis import Analysis
from app.models.evidence import Evidence
from app.schemas.analysis import FactCheckRequest, AnalysisDetailResponse
from app.services.fact_check_service import fact_check_service
from app.utils.security import get_optional_current_user
from app.routes.text_analysis import _get_or_create_demo_user

router = APIRouter(prefix="/fact-check", tags=["Fact Checking"])

@router.post("", response_model=AnalysisDetailResponse)
async def fact_check(
    payload: FactCheckRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    try:
        result = await fact_check_service.verify_claim(payload.claim, payload.context)
        
        user_id = current_user.id if current_user else _get_or_create_demo_user(db).id

        claims_list = [{
            "claim": payload.claim,
            "assessment": "Disputed" if result["stance"] == "contradicting" else ("Verified" if result["stance"] == "supporting" else "Unverified"),
            "confidence": result["confidence_score"],
            "details": result["explanation"]
        }]

        analysis = Analysis(
            user_id=user_id,
            title=f"Fact Check: {payload.claim[:80]}",
            input_type="fact_check",
            input_reference=payload.claim,
            classification=result["classification"],
            confidence_score=result["confidence_score"],
            sensationalism_score=0.0,
            explanation=result["explanation"],
            claims_json=json.dumps(claims_list),
            metadata_json=json.dumps({
                "context": payload.context,
                "evidence_count": result.get("evidence_count", 0),
                "is_conclusive": result.get("is_conclusive", False)
            })
        )
        db.add(analysis)
        db.commit()
        db.refresh(analysis)

        saved_evidence = []
        for src in result.get("sources", []):
            db_ev = Evidence(
                analysis_id=analysis.id,
                claim=payload.claim,
                source_name=src["source_name"],
                source_url=src.get("source_url"),
                evidence_summary=src["evidence_summary"],
                stance=src["stance"],
                reliability_tier=src.get("reliability_tier", "Fact-Checking Record"),
                publication_date=src.get("publication_date")
            )
            db.add(db_ev)
            saved_evidence.append({
                "claim": payload.claim,
                "source_name": src["source_name"],
                "source_url": src.get("source_url"),
                "evidence_summary": src["evidence_summary"],
                "stance": src["stance"],
                "reliability_tier": src.get("reliability_tier", "Fact-Checking Record"),
                "publication_date": src.get("publication_date")
            })
        db.commit()

        return {
            "id": analysis.id,
            "title": analysis.title,
            "input_type": analysis.input_type,
            "input_reference": analysis.input_reference,
            "classification": analysis.classification,
            "confidence_score": analysis.confidence_score,
            "sensationalism_score": 0.0,
            "explanation": analysis.explanation,
            "created_at": analysis.created_at,
            "claims": claims_list,
            "evidence_items": saved_evidence,
            "metadata": {
                "evidence_count": result.get("evidence_count", 0),
                "is_conclusive": result.get("is_conclusive", False)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fact check failed: {str(e)}")
