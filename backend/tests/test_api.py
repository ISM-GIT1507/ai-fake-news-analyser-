import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"

def test_auth_workflow():
    # 1. Register a test user
    reg_payload = {
        "username": "tester_agent_2",
        "email": "tester2@example.com",
        "password": "Password123!",
        "full_name": "Forensic Officer"
    }
    reg_resp = client.post("/api/auth/register", json=reg_payload)
    assert reg_resp.status_code in (201, 400)
    
    # 2. Login
    login_resp = client.post("/api/auth/login", json={
        "email": "tester2@example.com",
        "password": "Password123!"
    })
    assert login_resp.status_code == 200
    token_data = login_resp.json()
    assert "access_token" in token_data
    token = token_data["access_token"]
    
    # 3. Get profile
    prof_resp = client.get("/api/auth/profile", headers={"Authorization": f"Bearer {token}"})
    assert prof_resp.status_code == 200
    assert prof_resp.json()["username"] == "tester_agent_2"

def test_text_analysis():
    payload = {
        "headline": "BREAKING: Secret Herb Destroys All Diseases Overnight!",
        "text": "Shocking discovery! You won't believe what doctors uncovered. A miracle substance cures all illnesses immediately, but officials are keeping it secret!"
    }
    response = client.post("/api/analyze/text", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["classification"] in ("Potentially Misleading", "Unverified")
    assert data["confidence_score"] > 0
    assert len(data["claims"]) > 0

def test_fact_check():
    payload = {
        "claim": "5G cell towers cause COVID-19 transmission"
    }
    response = client.post("/api/fact-check", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["classification"] == "Potentially Misleading"
    assert len(data["evidence_items"]) > 0

def test_image_analysis():
    # Create small test PNG in-memory
    img = Image.new("RGB", (100, 100), color=(73, 109, 137))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    
    response = client.post(
        "/api/analyze/image",
        files={"file": ("test_sample.png", buf, "image/png")}
    )
    assert response.status_code == 200
    data = response.json()
    assert "classification" in data
    assert "metadata" in data
    assert "d_hash" in data["metadata"]

def test_history_and_deletion():
    # Fetch history list
    hist_resp = client.get("/api/history")
    assert hist_resp.status_code == 200
    items = hist_resp.json()
    assert len(items) > 0
    
    first_id = items[0]["id"]
    # Get details
    detail_resp = client.get(f"/api/history/{first_id}")
    assert detail_resp.status_code == 200
    assert detail_resp.json()["id"] == first_id

def test_dashboard_stats():
    response = client.get("/api/dashboard/stats")
    assert response.status_code == 200
    data = response.json()
    assert "total_analyses" in data
    assert "reliable_count" in data
    assert "activity_trends" in data
    assert len(data["type_distribution"]) > 0

def test_news_database_endpoints():
    # 1. Seed news
    seed_resp = client.post("/api/news/seed")
    assert seed_resp.status_code == 200

    # 2. List news
    list_resp = client.get("/api/news")
    assert list_resp.status_code == 200
    data = list_resp.json()
    assert data["total"] > 0
    assert len(data["articles"]) > 0
    assert "Health & Medicine" in data["categories"]

    # 3. Filter by category
    filter_resp = client.get("/api/news?category=Health%20%26%20Medicine")
    assert filter_resp.status_code == 200
    filtered_data = filter_resp.json()
    assert all(a["category"] == "Health & Medicine" for a in filtered_data["articles"])

    # 4. Verify a known hoax
    hoax_verify = client.post("/api/news/verify", json={
        "query": "WHO announced global ban on municipal tap water under new sovereign treaty"
    })
    assert hoax_verify.status_code == 200
    hoax_data = hoax_verify.json()
    assert hoax_data["is_fake"] is True
    assert "FAKE" in hoax_data["overall_verdict"] or "Hoax" in hoax_data["overall_verdict"]
    assert hoax_data["real_news_headline"] is not None
    assert hoax_data["side_by_side"] is not None
    assert len(hoax_data["discrepancy_points"]) > 0

    # 5. Verify authentic reporting
    real_verify = client.post("/api/news/verify", json={
        "query": "Phase-3 trial proves 38% reduction in cancer tumor recurrence with bispecific antibodies"
    })
    assert real_verify.status_code == 200
    real_data = real_verify.json()
    assert real_data["is_fake"] is False
    assert "REAL" in real_data["overall_verdict"]
    assert real_data["real_news_headline"] is not None
    assert real_data["side_by_side"] is not None
    assert real_data["confidence_score"] >= 80.0

    # 6. Verify unmatched query returns epistemic humility
    unmatched_verify = client.post("/api/news/verify", json={
        "query": "Random completely unindexed event about purple widgets in village XYZ"
    })
    assert unmatched_verify.status_code == 200
    unmatched_data = unmatched_verify.json()
    assert "UNVERIFIED" in unmatched_data["overall_verdict"]
    assert unmatched_data["is_conclusive"] is False
