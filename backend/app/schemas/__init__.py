from app.schemas.auth import UserRegister, UserLogin, UserResponse, TokenResponse, UserProfileUpdate
from app.schemas.analysis import (
    TextAnalysisRequest, UrlAnalysisRequest, FactCheckRequest,
    ClaimItem, EvidenceItem, AnalysisBaseResponse, AnalysisDetailResponse,
    TaskStatusResponse
)
from app.schemas.dashboard import DashboardStatsResponse, DistributionItem, TrendItem

__all__ = [
    "UserRegister", "UserLogin", "UserResponse", "TokenResponse", "UserProfileUpdate",
    "TextAnalysisRequest", "UrlAnalysisRequest", "FactCheckRequest",
    "ClaimItem", "EvidenceItem", "AnalysisBaseResponse", "AnalysisDetailResponse",
    "TaskStatusResponse", "DashboardStatsResponse", "DistributionItem", "TrendItem"
]
