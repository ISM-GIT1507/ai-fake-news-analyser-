import json
import os
import re
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.models.user import User
from app.models.analysis import Analysis
from app.models.evidence import Evidence
from app.schemas.analysis import AnalysisDetailResponse
from app.services.image_service import image_service
from app.services.live_news_service import live_news_service
from app.utils.validators import validate_and_save_upload
from app.utils.security import get_optional_current_user
from app.routes.text_analysis import _get_or_create_demo_user

router = APIRouter(prefix="/analyze", tags=["Image Analysis"])

@router.post("/image", response_model=AnalysisDetailResponse)
async def analyze_image(
    file: UploadFile = File(...),
    context: Optional[str] = Form(None),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Validate and save
        saved_path, original_filename = validate_and_save_upload(file, is_video=False)
        
        # Analyze
        result = image_service.analyze_image(saved_path, original_filename)

        # Retrieve most relevant news & articles from optional user context, EXIF description, or filename
        search_query = (context or "").strip()
        if not search_query:
            exif = result.get("metadata", {}).get("exif", {})
            exif_desc = exif.get("ImageDescription") or exif.get("XPTitle") or exif.get("XPSubject") or ""
            base_name = os.path.splitext(original_filename)[0]
            cleaned_name = re.sub(r'[_\-]+', ' ', base_name)
            search_query = f"{exif_desc} {cleaned_name}".strip()

        related_res = {"articles": [], "encyclopedia": None}
        if len(search_query) >= 3:
            try:
                related_res = await live_news_service.find_most_relevant_articles(search_query, limit=5)
            except Exception:
                pass

        result["metadata"]["related_articles"] = related_res.get("articles", [])
        result["metadata"]["encyclopedia_summary"] = related_res.get("encyclopedia")
        if context and context.strip():
            result["metadata"]["search_context"] = context.strip()
        
        user_id = current_user.id if current_user else _get_or_create_demo_user(db).id

        analysis = Analysis(
            user_id=user_id,
            title=result["title"],
            input_type="image",
            input_reference=original_filename,
            classification=result["classification"],
            confidence_score=result["confidence_score"],
            sensationalism_score=0.0,
            explanation=result["explanation"],
            claims_json=json.dumps(result["claims"]),
            metadata_json=json.dumps(result["metadata"])
        )
        db.add(analysis)
        db.commit()
        db.refresh(analysis)

        for ev in result["evidence_items"]:
            db_ev = Evidence(
                analysis_id=analysis.id,
                claim=ev["claim"],
                source_name=ev["source_name"],
                source_url=ev.get("source_url"),
                evidence_summary=ev["evidence_summary"],
                stance=ev["stance"],
                reliability_tier=ev.get("reliability_tier", "Forensic Signal"),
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
            "sensationalism_score": 0.0,
            "explanation": analysis.explanation,
            "created_at": analysis.created_at,
            "claims": result["claims"],
            "evidence_items": result["evidence_items"],
            "metadata": result["metadata"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image analysis failed: {str(e)}")
