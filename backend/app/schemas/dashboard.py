from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.schemas.analysis import AnalysisBaseResponse

class DistributionItem(BaseModel):
    name: str
    value: int
    color: Optional[str] = None

class TrendItem(BaseModel):
    date: str
    reliable: int
    misleading: int
    unverified: int
    total: int

class DashboardStatsResponse(BaseModel):
    total_analyses: int
    reliable_count: int
    misleading_count: int
    unverified_count: int
    insufficient_evidence_count: int
    average_confidence: float
    type_distribution: List[DistributionItem]
    activity_trends: List[TrendItem]
    recent_analyses: List[AnalysisBaseResponse]
