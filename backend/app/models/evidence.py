import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Evidence(Base):
    __tablename__ = "evidence"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analyses.id", ondelete="CASCADE"), nullable=False, index=True)
    claim = Column(Text, nullable=False)
    source_name = Column(String(150), nullable=False)
    source_url = Column(String(500), nullable=True)
    evidence_summary = Column(Text, nullable=False)
    stance = Column(String(20), default="neutral") # "supporting", "contradicting", "neutral", "unverified"
    reliability_tier = Column(String(50), default="General") # "Government", "Academic/Peer-reviewed", "Major Fact-Checker", "Reputable News", "General Web"
    publication_date = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationship
    analysis = relationship("Analysis", back_populates="evidence_items")
