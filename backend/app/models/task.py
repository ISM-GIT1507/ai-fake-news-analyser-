import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.database import Base

class ProcessingTask(Base):
    __tablename__ = "processing_tasks"
    
    id = Column(String(50), primary_key=True, index=True) # UUID task string
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    task_type = Column(String(50), nullable=False) # "video_analysis", "audio_analysis", etc.
    status = Column(String(20), default="PENDING") # "PENDING", "PROCESSING", "COMPLETED", "FAILED"
    progress = Column(Float, default=0.0) # 0 to 100
    current_step = Column(String(100), default="Initialized")
    result_id = Column(Integer, nullable=True) # points to created Analysis id upon completion
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # Relationship
    user = relationship("User", back_populates="tasks")
