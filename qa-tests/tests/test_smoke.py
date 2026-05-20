import pytest
import requests

@pytest.mark.smoke
def test_ml_service_health(ml_base):
    res = requests.get(f"{ml_base}/health", timeout=5)
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

@pytest.mark.smoke
def test_reports_service_health(reports_base):
    res = requests.get(f"{reports_base}/health", timeout=5)
    assert res.status_code == 200

@pytest.mark.smoke
def test_realtime_server_health():
    res = requests.get("http://localhost:4000/health", timeout=5)
    assert res.status_code == 200
    assert res.json()["status"] == "ok"
