import pytest
import requests

@pytest.mark.ml
def test_ml_health(ml_base):
    res = requests.get(f"{ml_base}/health", timeout=5)
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

@pytest.mark.ml
def test_detect_normal_readings(ml_base):
    vals = [200.0,198.0,202.0,199.0,201.0,200.5,199.5,201.5,200.0,199.0,200.0]
    res = requests.post(f"{ml_base}/detect",
        json={"building_id":1,"values":vals,"metric":"EnergyKWh"}, timeout=10)
    assert res.status_code == 200
    assert "is_anomaly" in res.json()
    assert "score" in res.json()

@pytest.mark.ml
def test_detect_returns_valid_response(ml_base):
    vals = [200.0,198.0,202.0,199.0,201.0,200.5,199.5,201.5,200.0,199.0,850.0]
    res = requests.post(f"{ml_base}/detect",
        json={"building_id":2,"values":vals,"metric":"EnergyKWh"}, timeout=10)
    assert res.status_code == 200
    data = res.json()
    assert "is_anomaly" in data
    assert "score" in data
    assert "message" in data
    assert isinstance(data["is_anomaly"], bool)

@pytest.mark.ml
def test_detect_insufficient_data(ml_base):
    res = requests.post(f"{ml_base}/detect",
        json={"building_id":1,"values":[200.0,198.0],"metric":"EnergyKWh"}, timeout=5)
    assert res.status_code == 200
    assert res.json()["is_anomaly"] == False
