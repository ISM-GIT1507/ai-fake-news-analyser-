import datetime
import json
from app.database import SessionLocal
from app.models.task import ProcessingTask
from app.models.analysis import Analysis
from app.models.evidence import Evidence
from app.services.video_service import video_service

def process_video_background(task_id: str, video_path: str, user_id: int, original_filename: str):
    """Background worker job to process video without blocking the HTTP request."""
    db = SessionLocal()
    try:
        task = db.query(ProcessingTask).filter(ProcessingTask.id == task_id).first()
        if not task:
            return

        # Step 1: Initialize
        task.status = "PROCESSING"
        task.progress = 25.0
        task.current_step = "Reading video container and extracting metadata..."
        db.commit()

        # Step 2: Keyframe extraction and analysis
        task.progress = 55.0
        task.current_step = "Sampling keyframes and computing forensic variances..."
        db.commit()

        result = video_service.extract_metadata_and_keyframes(video_path, task_id)

        # Step 3: Record analysis in database
        task.progress = 85.0
        task.current_step = "Consolidating report and evidence..."
        db.commit()

        analysis = Analysis(
            user_id=user_id,
            title=result["title"],
            input_type="video",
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

        # Add evidence items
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

        # Complete task
        task.status = "COMPLETED"
        task.progress = 100.0
        task.current_step = "Analysis complete."
        task.result_id = analysis.id
        task.completed_at = datetime.datetime.utcnow()
        db.commit()

    except Exception as e:
        db.rollback()
        task = db.query(ProcessingTask).filter(ProcessingTask.id == task_id).first()
        if task:
            task.status = "FAILED"
            task.error_message = str(e)
            task.current_step = f"Error: {str(e)}"
            db.commit()
    finally:
        db.close()
