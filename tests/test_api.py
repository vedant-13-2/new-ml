import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["system"] == "PerformAI"
    assert data["status"] == "online"

def test_health_endpoint():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"
    assert data["model_loaded"] is True

def test_model_info_endpoint():
    response = client.get("/api/v1/model-info")
    assert response.status_code == 200
    data = response.json()
    assert "model_name" in data
    assert "test_r2" in data
    assert "all_models_compared" in data

def test_predict_endpoint():
    payload = {
        "quarter": "Quarter1",
        "department": "sewing",
        "day": "Thursday",
        "team": 8,
        "targeted_productivity": 0.80,
        "smv": 26.16,
        "wip": 1108.0,
        "over_time": 7080.0,
        "incentive": 98.0,
        "idle_time": 0.0,
        "idle_men": 0.0,
        "no_of_style_change": 0,
        "no_of_workers": 59.0
    }
    response = client.post("/api/v1/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "predicted_productivity" in data
    assert "performance_category" in data
    assert "shap_contributions" in data
    assert "recommendations" in data

def test_history_endpoint():
    response = client.get("/api/v1/history?limit=10")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

def test_analytics_endpoint():
    response = client.get("/api/v1/analytics")
    assert response.status_code == 200
    data = response.json()
    assert "total_predictions" in data
    assert "average_productivity" in data
    assert "feature_importance" in data
