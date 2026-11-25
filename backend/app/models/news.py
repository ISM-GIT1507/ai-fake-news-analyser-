import datetime
from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from app.database import Base

class NewsArticle(Base):
    __tablename__ = "news_articles"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False, index=True)
    slug = Column(String(500), index=True)
    summary = Column(Text, nullable=False)
    content = Column(Text, nullable=False)
    publisher = Column(String(150), nullable=False, index=True)
    publisher_tier = Column(String(50), default="Tier 1 Wire Service")
    publisher_score = Column(Float, default=95.0)
    source_url = Column(String(500), nullable=True)
    category = Column(String(50), nullable=False, index=True) # "Health & Medicine", "Science & Space", "World & Geopolitics", "Technology & AI", "Debunked Viral Hoax"
    verdict = Column(String(50), nullable=False) # "Verified Reliable", "Debunked Hoax", "Potentially Misleading", "Unverified"
    published_at = Column(String(100), nullable=False)
    key_facts_json = Column(Text, nullable=True) # JSON array of bulleted verified facts
    tags_json = Column(Text, nullable=True) # JSON array of search/match keywords
    debunk_notes = Column(Text, nullable=True) # Explanation if hoax/misleading
    created_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)
