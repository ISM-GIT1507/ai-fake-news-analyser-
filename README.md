# TruthLens — AI Fake News & Media Analyzer

TruthLens is an AI-powered media verification platform designed to detect misinformation, fake news, and manipulated imagery. It provides real-world news cross-examination against accredited wire services (BBC, The Guardian, NPR, Reuters, WHO, NASA) alongside digital image forensics (EXIF provenance, perceptual hashing, and Error Level Analysis - ELA).

---

## 🌟 Key Features

1. **Live Reality Checker & News Cross-Examination**:
   - Compare user-submitted claims against real-time news stories and known viral debunks.
   - Shows clear verdicts: `🚨 FAKE NEWS / DEBUNKED HOAX`, `✅ REAL & VERIFIED NEWS`, `⚠️ POTENTIALLY MISLEADING`, or `⚪ UNVERIFIED`.
   - Side-by-side comparison: *Your Claim* vs. *The Authenticated Real News* with citations and discrepancy analysis.
2. **Text & URL Article Verifier**:
   - Analyzes raw text or scrapes article URLs.
   - Evaluates clickbait syntax, emotional density, and sensationalism scores (0–100%).
   - Extracts discrete claims with verification indicators.
3. **Photo Forensics & Error Level Analysis (ELA)**:
   - Detects digital photo manipulation, localized compression variance, and resaving anomalies.
   - Inspects EXIF metadata for AI generators (Midjourney, DALL-E, Stable Diffusion) and editing software (Photoshop, Canva, GIMP).
   - Generates perceptual image hashes (dHash, pHash).
4. **Live Breaking Wire Feeds**:
   - Live RSS ingestion from BBC World, Technology, Science, Health, The Guardian, and NPR.
   - Auto-updating breaking news ticker with source accreditation.
5. **Clean Editorial Design**:
   - Editorial white and soft sage green theme (`#16A34A` / `#F8FAF9`).
   - Zero glowing or neon effects; public access without forced login walls.

---

## 🏗️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React
- **Backend**: Python 3.9+, FastAPI, SQLAlchemy 2.0, Pydantic V2, SQLite
- **Forensics & AI**: Pillow, OpenCV, ImageHash, NumPy, BeautifulSoup4, HTTPX
- **Authentication**: JWT (PyJWT), bcrypt

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.9 or higher
- Node.js 18+ and npm

### 2. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/truthlens-fake-news-analyzer.git
cd truthlens-fake-news-analyzer
```

### 3. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Run the backend server
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
*API documentation will be available at [http://localhost:8000/docs](http://localhost:8000/docs).*

### 4. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
*Access the frontend at [http://localhost:5173](http://localhost:5173).*

---

## ⚡ Option 2: Single-File Backend

A complete, standalone backend containing all verification logic in one single file is provided:
```bash
cd backend
python standalone_backend.py
```

---

## 📂 Project Structure

```
ai-fake-news-analyzer/
├── backend/
│   ├── app/
│   │   ├── models/           # SQLAlchemy models (User, Analysis, NewsArticle)
│   │   ├── routes/           # REST endpoints (auth, text, image, news)
│   │   ├── schemas/          # Pydantic validation schemas
│   │   ├── services/         # Verification engines (AI, live news, ELA)
│   │   ├── utils/            # JWT auth, bcrypt, URL validators
│   │   ├── config.py         # App settings & environment vars
│   │   └── main.py           # FastAPI entry point
│   ├── standalone_backend.py # Complete self-contained single-file backend
│   ├── requirements.txt      # Python dependencies
│   └── tests/                # Automated pytest suite
├── frontend/
│   ├── src/
│   │   ├── components/       # UI cards, badges, navbar, layout
│   │   ├── pages/            # LandingPage, TextAnalysis, ImageAnalysis
│   │   ├── services/         # Axios API client
│   │   └── App.jsx           # React Router
│   ├── package.json
│   └── vite.config.js
├── .gitignore                # Git exclusions (venv, node_modules, .db)
└── README.md
```

---

## 🧪 Testing

Run backend tests:
```bash
cd backend
pytest tests/ -v
```

---

## 📄 License
This project is licensed under the MIT License.
