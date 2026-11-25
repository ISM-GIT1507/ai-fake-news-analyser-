from typing import List, Optional, Any, Dict
from pydantic import BaseModel

class NewsArticleSchema(BaseModel):
    id: int
    title: str
    slug: Optional[str] = None
    summary: str
    content: str
    publisher: str
    publisher_tier: str
    publisher_score: float
    source_url: Optional[str] = None
    category: str
    verdict: str
    published_at: str
    key_facts: List[str] = []
    debunk_notes: Optional[str] = None
    tags: List[str] = []

    class Config:
        from_attributes = True

class NewsListResponse(BaseModel):
    total: int
    categories: List[str]
    articles: List[NewsArticleSchema]

class NewsVerifyRequest(BaseModel):
    query: str
    headline: Optional[str] = None
    category: Optional[str] = None

class NewsComparisonMatch(BaseModel):
    article: NewsArticleSchema
    similarity_score: float
    relation: str  # "supports", "contradicts", "addresses_topic", "disputes_claim"
    key_matching_points: List[str]
    discrepancy_analysis: Optional[str] = None

class SideBySideComparison(BaseModel):
    input_claim: str
    real_world_fact: str

class NewsVerifyResponse(BaseModel):
    query: str
    overall_verdict: str  # "FAKE NEWS / DEBUNKED HOAX", "REAL / VERIFIED NEWS", "POTENTIALLY MISLEADING", "UNVERIFIED / NO CREDIBLE RECORD"
    is_fake: bool
    confidence_score: float
    explanation: str

    # Real news details
    real_news_headline: Optional[str] = None
    real_news_publisher: Optional[str] = None
    real_news_summary: Optional[str] = None
    real_news_url: Optional[str] = None
    real_news_date: Optional[str] = None

    # Side-by-side comparison
    side_by_side: Optional[SideBySideComparison] = None
    discrepancy_points: List[str] = []

    matched_articles: List[NewsComparisonMatch] = []
    verification_timestamp: str
    is_conclusive: bool
    recommended_action: str
