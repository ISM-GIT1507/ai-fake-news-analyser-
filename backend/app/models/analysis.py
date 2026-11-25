import datetime
from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Analysis(Base):
    __tablename__ = "analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=True)
    input_type = Column(String(20), nullable=False)  # "text", "url", "image", "video", "fact_check"
    input_reference = Column(Text, nullable=False)    # Text sample, URL, or uploaded filename
    classification = Column(String(50), nullable=False) # "Likely Reliable", "Potentially Misleading", "Unverified", "Insufficient Evidence"
    confidence_score = Column(Float, nullable=False, default=0.0)
    sensationalism_score = Column(Float, nullable=True, default=0.0)
    explanation = Column(Text, nullable=False)
    claims_json = Column(Text, nullable=True)        # Serialized JSON list of claims
    metadata_json = Column(Text, nullable=True)      # Serialized JSON metadata (EXIF, frames, audio)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    
    # Relationships
    user = relationship("User", back_populates="analyses")
    evidence_items = relationship("Evidence", back_populates="analysis", cascade="all, delete-orphan")
