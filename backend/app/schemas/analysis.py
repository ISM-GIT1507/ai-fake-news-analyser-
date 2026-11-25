from pydantic import BaseModel, HttpUrl, Field
from typing import Optional, List, Any, Dict
import datetime

class TextAnalysisRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=50000, description="The news text or article to analyze")
    headline: Optional[str] = Field(None, max_length=500, description="Optional headline")

class UrlAnalysisRequest(BaseModel):
    url: str = Field(..., description="Article URL to extract and analyze")

class FactCheckRequest(BaseModel):
    claim: str = Field(..., min_length=5, max_length=1000, description="Factual claim to verify")
    context: Optional[str] = Field(None, max_length=2000, description="Optional context")

class ClaimItem(BaseModel):
    claim: str
    assessment: str # "Verified", "Disputed", "Unverified", "Misleading"
    confidence: float # 0 - 100
    details: str

class EvidenceItem(BaseModel):
    id: Optional[int] = None
    claim: Optional[str] = ""
    source_name: str
    source_url: Optional[str] = None
    evidence_summary: str
    stance: str = "neutral" # "supporting", "contradicting", "neutral"
    reliability_tier: str = "General"
    publication_date: Optional[str] = None

class AnalysisBaseResponse(BaseModel):
    id: int
    title: Optional[str] = None
    input_type: str
    input_reference: str
    classification: str # "Likely Reliable", "Potentially Misleading", "Unverified", "Insufficient Evidence"
    confidence_score: float
    sensationalism_score: Optional[float] = 0.0
    explanation: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class AnalysisDetailResponse(AnalysisBaseResponse):
    claims: List[ClaimItem] = []
    evidence_items: List[EvidenceItem] = []
    metadata: Dict[str, Any] = {}

class TaskStatusResponse(BaseModel):
    task_id: str
    status: str # "PENDING", "PROCESSING", "COMPLETED", "FAILED"
    progress: float
    current_step: str
    result_id: Optional[int] = None
    error_message: Optional[str] = None
