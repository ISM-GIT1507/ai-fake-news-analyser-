from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.schemas.news import (
    NewsListResponse,
    NewsArticleSchema,
    NewsVerifyRequest,
    NewsVerifyResponse
)
from app.services.news_service import news_service
from app.services.live_news_service import live_news_service

router = APIRouter(prefix="/news", tags=["Verified News & Wire Database"])

@router.get("", response_model=NewsListResponse)
def get_verified_news(
    category: Optional[str] = Query(None, description="Category filter"),
    search: Optional[str] = Query(None, description="Search keyword in title, summary or tags"),
    verdict: Optional[str] = Query(None, description="Verdict filter (Verified Reliable, Debunked Hoax, etc.)"),
    limit: int = Query(50, ge=1, le=100),
    skip: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """
    Query the verified news & wire repository.
    Publicly accessible endpoint for all users without authentication.
    """
    total, articles = news_service.list_news(
        db=db,
        category=category,
        search=search,
        verdict=verdict,
        limit=limit,
        skip=skip
    )
    categories = [
        "All",
        "Health & Medicine",
        "Science & Space",
        "Technology & AI",
        "World & Geopolitics",
        "Debunked Viral Hoax"
    ]
    return NewsListResponse(
        total=total,
        categories=categories,
        articles=articles
    )

@router.get("/{article_id}", response_model=NewsArticleSchema)
def get_article_detail(
    article_id: int,
    db: Session = Depends(get_db)
):
    """
    Retrieve full factual details and evidence documentation for a verified news article.
    """
    article = news_service.get_article_by_id(db, article_id)
    if not article:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="News article not found in database")
    return article

@router.post("/verify", response_model=NewsVerifyResponse)
async def verify_news_claim(
    payload: NewsVerifyRequest,
    db: Session = Depends(get_db)
):
    """
    Verify any user-submitted news headline or claim against real-life news.
    Compares the claim, tells what the real news is, and displays whether it is FAKE or REAL.
    """
    if not payload.query or len(payload.query.strip()) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification query must be at least 3 characters long."
        )

    response = await news_service.verify_against_database(
        db=db,
        user_query=payload.query,
        headline=payload.headline
    )
    return response

@router.post("/sync-live")
async def sync_live_wire(db: Session = Depends(get_db)):
    """Fetch and sync real-time news articles from BBC, The Guardian, NPR, and global wires."""
    result = await live_news_service.fetch_and_sync_live_news(db)
    return {"message": "Live real-world news wire synced successfully", **result}

@router.post("/seed")
def seed_news_records(db: Session = Depends(get_db)):
    """Seed or update verified baseline news records."""
    count = news_service.seed_initial_news(db)
    return {"message": "News database populated successfully", "newly_added": count}
