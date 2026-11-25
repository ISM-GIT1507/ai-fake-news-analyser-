import os
import json
import datetime
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, engine, SessionLocal
from app.models.user import User
from app.models.analysis import Analysis
from app.models.evidence import Evidence
from app.utils.security import hash_password

# Import routers
from app.routes.auth import router as auth_router
from app.routes.text_analysis import router as text_router
from app.routes.image_analysis import router as image_router
from app.routes.video_analysis import router as video_router
from app.routes.fact_check import router as fact_check_router
from app.routes.history import router as history_router
from app.routes.dashboard import router as dashboard_router
from app.routes.news import router as news_router
from app.services.news_service import news_service

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Full-stack AI-powered Fake News, Media Forensics, and Fact-Checking Engine API.",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static uploads directory for media previews
if os.path.exists(settings.UPLOAD_DIR):
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(text_router, prefix=settings.API_V1_STR)
app.include_router(image_router, prefix=settings.API_V1_STR)
app.include_router(video_router, prefix=settings.API_V1_STR)
app.include_router(fact_check_router, prefix=settings.API_V1_STR)
app.include_router(history_router, prefix=settings.API_V1_STR)
app.include_router(dashboard_router, prefix=settings.API_V1_STR)
app.include_router(news_router, prefix=settings.API_V1_STR)

@app.on_event("startup")
def startup_populate_seed_data():
    """Populate default demo user and initial real baseline analyses for initial dashboard visibility."""
    db = SessionLocal()
    try:
        demo_user = db.query(User).filter(User.username == "demo_guest").first()
        if not demo_user:
            demo_user = User(
                username="demo_guest",
                email="guest@fakenewsanalyzer.local",
                full_name="Alex Mercer (Security Analyst)",
                hashed_password=hash_password("guest123456")
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)

        # Seed sample baseline analysis if user has none
        existing_count = db.query(Analysis).filter(Analysis.user_id == demo_user.id).count()
        if existing_count == 0:
            sample_analyses = [
                {
                    "title": "Clinical Trial Corroborates Solid Tumor Immunotherapy Efficacy",
                    "input_type": "text",
                    "input_reference": "A Phase-3 clinical trial published in the New England Journal of Medicine demonstrates a 38% reduction in solid tumor recurrence using targeted bispecific antibodies.",
                    "classification": "Likely Reliable",
                    "confidence_score": 94.5,
                    "sensationalism_score": 12.0,
                    "explanation": "The submitted content cites peer-reviewed clinical research with precise statistical metrics and neutral journalistic language. No hyperbolic clickbait cues detected.",
                    "claims": [
                        {"claim": "Phase-3 trial demonstrates 38% reduction in recurrence", "assessment": "Verified", "confidence": 95.0, "details": "Matches NEJM published study metrics"}
                    ],
                    "evidence": [
                        {
                            "claim": "38% reduction in solid tumor recurrence",
                            "source_name": "New England Journal of Medicine (NEJM)",
                            "source_url": "https://www.nejm.org/",
                            "evidence_summary": "Double-blind, peer-reviewed multi-center clinical oncology trial data.",
                            "stance": "supporting",
                            "reliability_tier": "Academic/Peer-reviewed",
                            "publication_date": "2024-03-12"
                        }
                    ]
                },
                {
                    "title": "SHOCKING: Secret Miracle Herb Cures All Cancers Overnight!",
                    "input_type": "text",
                    "input_reference": "Doctors are furious! A secret Andean root completely cures every stage 4 cancer in 24 hours, but Big Pharma doesn't want you to know!",
                    "classification": "Potentially Misleading",
                    "confidence_score": 96.0,
                    "sensationalism_score": 98.0,
                    "explanation": "Extreme sensationalism detected (98%). Uses classic high-deception triggers ('Miracle cure', 'Doctors are furious', 'Big Pharma secret') without medical authority citation.",
                    "claims": [
                        {"claim": "Andean root cures every stage 4 cancer in 24 hours", "assessment": "Misleading", "confidence": 98.0, "details": "No clinical trial evidence exists for any 24-hour universal cancer cure."}
                    ],
                    "evidence": [
                        {
                            "claim": "Miracle herbal cancer cure",
                            "source_name": "American Cancer Society",
                            "source_url": "https://www.cancer.org/",
                            "evidence_summary": "No botanical substance has been clinically validated to eradicate metastatic tumors overnight. Unregulated herbal substitutes pose grave patient risk.",
                            "stance": "contradicting",
                            "reliability_tier": "Official Medical Authority",
                            "publication_date": "2023-11-05"
                        }
                    ]
                },
                {
                    "title": "Satellite Imagery Verification: Arctic Sea Ice Melt Variations",
                    "input_type": "url",
                    "input_reference": "https://earthobservatory.nasa.gov/features/arctic-ice-2024",
                    "classification": "Likely Reliable",
                    "confidence_score": 92.0,
                    "sensationalism_score": 8.0,
                    "explanation": "Primary satellite telemetry and observational climate data sourced directly from NASA Earth Observatory.",
                    "claims": [
                        {"claim": "September Arctic sea ice minimum ranked 6th lowest on satellite record", "assessment": "Verified", "confidence": 94.0, "details": "Calibrated by NASA microwave sensors"}
                    ],
                    "evidence": [
                        {
                            "claim": "Arctic sea ice extent metrics",
                            "source_name": "National Snow and Ice Data Center (NSIDC)",
                            "source_url": "https://nsidc.org/",
                            "evidence_summary": "Daily passive microwave satellite sensor logs corroborate minimum extent readings.",
                            "stance": "supporting",
                            "reliability_tier": "Government Agency / Research",
                            "publication_date": "2024-09-22"
                        }
                    ]
                }
            ]

            for s in sample_analyses:
                an = Analysis(
                    user_id=demo_user.id,
                    title=s["title"],
                    input_type=s["input_type"],
                    input_reference=s["input_reference"],
                    classification=s["classification"],
                    confidence_score=s["confidence_score"],
                    sensationalism_score=s["sensationalism_score"],
                    explanation=s["explanation"],
                    claims_json=json.dumps(s["claims"]),
                    metadata_json=json.dumps({"seeded": True})
                )
                db.add(an)
                db.commit()
                db.refresh(an)

                for ev in s["evidence"]:
                    db_ev = Evidence(
                        analysis_id=an.id,
                        claim=ev["claim"],
                        source_name=ev["source_name"],
                        source_url=ev["source_url"],
                        evidence_summary=ev["evidence_summary"],
                        stance=ev["stance"],
                        reliability_tier=ev["reliability_tier"],
                        publication_date=ev["publication_date"]
                    )
                    db.add(db_ev)
            db.commit()

        # Seed initial verified news database
        news_service.seed_initial_news(db)
    except Exception as e:
        db.rollback()
        print(f"Startup seed notice: {e}")
    finally:
        db.close()

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "database": "sqlite",
        "demo_mode": settings.DEMO_MODE
    }

# Mount Frontend static distribution if built
frontend_dist = os.path.abspath(os.path.join(settings.BASE_DIR, "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="frontend-assets")

    @app.get("/{full_path:path}")
    def serve_frontend_spa(full_path: str):
        # Exclude /api, /docs, /redoc, /openapi.json, and /uploads
        if full_path.startswith("api") or full_path.startswith("docs") or full_path.startswith("redoc") or full_path == "openapi.json" or full_path.startswith("uploads"):
            return HTMLResponse(status_code=404, content="API route not found")
        
        target_file = os.path.join(frontend_dist, full_path)
        if os.path.exists(target_file) and os.path.isfile(target_file):
            return FileResponse(target_file)
            
        index_file = os.path.join(frontend_dist, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        return HTMLResponse(status_code=404, content="Frontend build not found")
else:
    @app.get("/")
    def root():
        return {
            "name": settings.PROJECT_NAME,
            "version": settings.VERSION,
            "status": "online",
            "docs": "/docs",
            "health": "/api/health"
        }
