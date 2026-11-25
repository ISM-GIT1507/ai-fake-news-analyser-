#!/usr/bin/env bash
# AI Fake News & Media Analyzer - Unified Startup Script

set -e

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"

echo "=========================================================="
echo "      AI FAKE NEWS & MEDIA ANALYZER - STARTUP             "
echo "=========================================================="

# 1. Check Python Venv
if [ ! -d "$BACKEND_DIR/venv" ]; then
    echo "[!] Setting up Python virtual environment in backend/venv..."
    cd "$BACKEND_DIR"
    python3 -m venv venv
    ./venv/bin/pip install --upgrade pip
    ./venv/bin/pip install -r requirements.txt
fi

# 2. Check Frontend Build if dist does not exist
if [ ! -d "$FRONTEND_DIR/dist" ]; then
    echo "[!] Building frontend distribution..."
    cd "$FRONTEND_DIR"
    if [ ! -d "node_modules" ]; then
        npm install
    fi
    npm run build
fi

# 3. Start Backend Server
echo "[*] Launching Unified FastAPI Full-Stack Server on http://localhost:8000 ..."
echo "[*] Swagger OpenAPI Documentation: http://localhost:8000/docs"
echo "[*] Press Ctrl+C to terminate."
echo "=========================================================="

cd "$BACKEND_DIR"
PYTHONPATH=. ./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
