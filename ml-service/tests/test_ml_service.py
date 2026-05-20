import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

def test_detect_insufficient_data():
    r = client.post("/detect", json={"building_id": 1, "values": [100.0, 110.0], "metric": "EnergyKWh"})
    assert r.status_code == 200
    assert r.json()["is_anomaly"] == False

def test_detect_normal():
    vals = [180.0, 182.0, 179.0, 183.0, 181.0, 180.5, 182.5, 179.5, 181.5, 180.0, 181.0]
    r = client.post("/detect", json={"building_id": 1, "values": vals, "metric": "EnergyKWh"})
    assert r.status_code == 200
    assert "is_anomaly" in r.json()

def test_detect_anomaly():
    vals = [180.0, 182.0, 179.0, 183.0, 181.0, 180.5, 182.5, 179.5, 181.5, 180.0, 850.0]
    r = client.post("/detect", json={"building_id": 2, "values": vals, "metric": "EnergyKWh"})
    assert r.status_code == 200
    assert r.json()["is_anomaly"] == True
    assert "Unusual" in r.json()["message"]

def test_co2_anomaly():
    vals = [600.0, 620.0, 610.0, 630.0, 615.0, 605.0, 625.0, 618.0, 612.0, 608.0, 1800.0]
    r = client.post("/detect", json={"building_id": 3, "values": vals, "metric": "CO2ppm"})
    assert r.status_code == 200
    assert r.json()["is_anomaly"] == True
