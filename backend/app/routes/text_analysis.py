import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.models.user import User
from app.models.analysis import Analysis
from app.models.evidence import Evidence
from app.schemas.analysis import TextAnalysisRequest, UrlAnalysisRequest, AnalysisDetailResponse
from app.services.text_service import text_service
from app.utils.security import get_optional_current_user

router = APIRouter(prefix="/analyze", tags=["Text & URL Analysis"])

@router.post("/text", response_model=AnalysisDetailResponse)
async def analyze_text(
    payload: TextAnalysisRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    try:
        result = await text_service.analyze_text(payload.text, payload.headline)
        
        # Determine user id (if not logged in, use or create a demo user)
        user_id = current_user.id if current_user else _get_or_create_demo_user(db).id
        
        # Save to database
        analysis = Analysis(
            user_id=user_id,
            title=result["title"],
            input_type="text",
            input_reference=payload.text[:300],
            classification=result["classification"],
            confidence_score=result["confidence_score"],
            sensationalism_score=result.get("sensationalism_score", 0.0),
            explanation=result["explanation"],
            claims_json=json.dumps(result["claims"]),
            metadata_json=json.dumps(result.get("metadata", {}))
        )
        db.add(analysis)
        db.commit()
        db.refresh(analysis)

        # Save evidence items
        saved_evidence = []
        for ev in result.get("evidence_items", []):
            db_ev = Evidence(
                analysis_id=analysis.id,
                claim=ev["claim"],
                source_name=ev["source_name"],
                source_url=ev.get("source_url"),
                evidence_summary=ev["evidence_summary"],
                stance=ev["stance"],
                reliability_tier=ev.get("reliability_tier", "General"),
                publication_date=ev.get("publication_date")
            )
            db.add(db_ev)
            saved_evidence.append(db_ev)
        db.commit()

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
            "claims": result["claims"],
            "evidence_items": result["evidence_items"],
            "metadata": result.get("metadata", {})
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Text analysis failed: {str(e)}")

@router.post("/url", response_model=AnalysisDetailResponse)
async def analyze_url(
    payload: UrlAnalysisRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Step 1: Extract article text from URL
        extracted = await text_service.extract_article_from_url(payload.url)
        
        # Step 2: Analyze article
        result = await text_service.analyze_text(extracted["text"], extracted["title"])
        
        user_id = current_user.id if current_user else _get_or_create_demo_user(db).id

        analysis = Analysis(
            user_id=user_id,
            title=extracted["title"],
            input_type="url",
            input_reference=payload.url,
            classification=result["classification"],
            confidence_score=result["confidence_score"],
            sensationalism_score=result.get("sensationalism_score", 0.0),
            explanation=result["explanation"],
            claims_json=json.dumps(result["claims"]),
            metadata_json=json.dumps({
                "url": payload.url,
                "domain": extracted["url"],
                "extracted_length": len(extracted["text"]),
                **result.get("metadata", {})
            })
        )
        db.add(analysis)
        db.commit()
        db.refresh(analysis)

        for ev in result.get("evidence_items", []):
            db_ev = Evidence(
                analysis_id=analysis.id,
                claim=ev["claim"],
                source_name=ev["source_name"],
                source_url=ev.get("source_url"),
                evidence_summary=ev["evidence_summary"],
                stance=ev["stance"],
                reliability_tier=ev.get("reliability_tier", "General"),
                publication_date=ev.get("publication_date")
            )
            db.add(db_ev)
        db.commit()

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
            "claims": result["claims"],
            "evidence_items": result["evidence_items"],
            "metadata": result.get("metadata", {})
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"URL analysis failed: {str(e)}")

def _get_or_create_demo_user(db: Session) -> User:
    demo = db.query(User).filter(User.username == "demo_guest").first()
    if not demo:
        from app.utils.security import hash_password
        demo = User(
            username="demo_guest",
            email="guest@fakenewsanalyzer.local",
            full_name="Demo Guest",
            hashed_password=hash_password("guest123456")
        )
        db.add(demo)
        db.commit()
        db.refresh(demo)
    return demo
