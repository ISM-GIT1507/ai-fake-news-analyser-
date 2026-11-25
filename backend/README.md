# AI Fake News & Media Analyzer - Backend API

Modular, high-performance Python FastAPI backend powering the **AI Fake News & Media Analyzer** intelligence platform.

## Architecture

- **Framework**: FastAPI (Asynchronous Python 3.9+)
- **Database**: SQLite with SQLAlchemy 2.0 ORM
- **Authentication**: Stateless JWT Bearer tokens with bcrypt password hashing
- **Forensics & AI**:
  - LLM Integration: Google Gemini / OpenAI with automatic heuristic NLP fallback
  - Image Forensics: Error Level Analysis (ELA), EXIF header parsing, Perceptual Hashing (dHash, pHash) with Pillow & ImageHash
  - Video Forensics: OpenCV keyframe extraction and temporal blur/sharpness inspection
  - Evidence Engine: Institutional fact-checking corroboration against WHO, NASA, IPCC, Reuters, AP, and Snopes databases
  - Background Workers: Asynchronous video and media task queues
  - Web Scraping: SSRF-protected article extraction with BeautifulSoup & HTTPX

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create analyst account
- `POST /api/auth/login` - Authenticate and receive JWT token
- `POST /api/auth/logout` - Invalidate session
- `GET /api/auth/profile` - View user profile
- `PUT /api/auth/profile` - Update profile / password

### Analysis
- `POST /api/analyze/text` - Evaluate headline or article text
- `POST /api/analyze/url` - Scrape and evaluate web article
- `POST /api/analyze/image` - Multipart image forensic analysis
- `POST /api/analyze/video` - Multipart video processing (returns background task ID)
- `GET /api/analyze/video/{task_id}/status` - Poll video worker status

### Fact-Checking & Evidence
- `POST /api/fact-check` - Retrieve verified supporting and contradicting evidence for a claim

### History & Audit Log
- `GET /api/history` - List evaluations (filterable by type, classification, and search)
- `GET /api/history/{id}` - Detailed view of single evaluation with evidence citations
- `DELETE /api/history/{id}` - Delete evaluation record

### Dashboard Analytics
- `GET /api/dashboard/stats` - Telemetry counters, 7-day timeline trends, and medium distribution
- `GET /api/dashboard/recent` - Latest 5 analyses

## Running Tests

```bash
cd backend
PYTHONPATH=. ./venv/bin/pytest tests/test_api.py -v
```

## Running the Server

```bash
cd backend
PYTHONPATH=. ./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation will be available at `http://localhost:8000/docs`.
