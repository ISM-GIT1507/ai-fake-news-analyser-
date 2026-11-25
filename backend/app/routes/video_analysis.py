import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.models.user import User
from app.models.task import ProcessingTask
from app.schemas.analysis import TaskStatusResponse
from app.utils.validators import validate_and_save_upload
from app.utils.security import get_optional_current_user
from app.workers.video_worker import process_video_background
from app.routes.text_analysis import _get_or_create_demo_user

router = APIRouter(prefix="/analyze", tags=["Video Analysis"])

@router.post("/video", response_model=TaskStatusResponse)
async def analyze_video(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Validate and save video file
        saved_path, original_filename = validate_and_save_upload(file, is_video=True)
        
        user_id = current_user.id if current_user else _get_or_create_demo_user(db).id
        task_id = str(uuid.uuid4())
        
        # Create Task record
        task = ProcessingTask(
            id=task_id,
            user_id=user_id,
            task_type="video_analysis",
            status="PENDING",
            progress=5.0,
            current_step="Uploaded. Enqueued for forensic analysis."
        )
        db.add(task)
        db.commit()

        # Add background task
        background_tasks.add_task(
            process_video_background,
            task_id=task_id,
            video_path=saved_path,
            user_id=user_id,
            original_filename=original_filename
        )

        return {
            "task_id": task.id,
            "status": task.status,
            "progress": task.progress,
            "current_step": task.current_step,
            "result_id": None,
            "error_message": None
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to initiate video analysis: {str(e)}")

@router.get("/video/{task_id}/status", response_model=TaskStatusResponse)
def get_video_task_status(task_id: str, db: Session = Depends(get_db)):
    task = db.query(ProcessingTask).filter(ProcessingTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    return {
        "task_id": task.id,
        "status": task.status,
        "progress": task.progress,
        "current_step": task.current_step,
        "result_id": task.result_id,
        "error_message": task.error_message
    }
