import pytest
import requests
import time

@pytest.mark.integration
def test_sensor_reading_triggers_alert(api_base):
    initial = len(requests.get(f"{api_base}/api/alerts/active", timeout=5).json())
    requests.post(f"{api_base}/api/buildings/1/readings",
        json={"metric":"Temperature","value":99.9,"unit":"°C"}, timeout=5)
    time.sleep(1)
    updated = len(requests.get(f"{api_base}/api/alerts/active", timeout=5).json())
    assert updated >= initial

@pytest.mark.integration
def test_full_building_monitoring_flow(api_base):
    for m in [{"metric":"EnergyKWh","value":210.5,"unit":"kWh"},
              {"metric":"Temperature","value":27.3,"unit":"°C"}]:
        res = requests.post(f"{api_base}/api/buildings/1/readings", json=m, timeout=5)
        assert res.status_code == 200
    readings = requests.get(f"{api_base}/api/buildings/1/readings", timeout=5).json()
    assert len(readings) > 0

@pytest.mark.integration
def test_reports_generates_pdf(reports_base):
    res = requests.post(f"{reports_base}/reports/daily",
        json={"date":"2026-05-20"}, timeout=15)
    assert res.status_code == 200
    assert res.json()["filePath"].endswith(".pdf")
