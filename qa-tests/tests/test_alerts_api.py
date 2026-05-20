import pytest
import requests

@pytest.mark.api
def test_get_active_alerts(api_base):
    res = requests.get(f"{api_base}/api/alerts/active", timeout=5)
    assert res.status_code == 200
    assert isinstance(res.json(), list)

@pytest.mark.api
def test_alerts_severity_valid(api_base):
    alerts = requests.get(f"{api_base}/api/alerts/active", timeout=5).json()
    for a in alerts:
        assert a["severity"] in {"Info","Warning","Critical"}

@pytest.mark.api
def test_active_alerts_not_resolved(api_base):
    alerts = requests.get(f"{api_base}/api/alerts/active", timeout=5).json()
    for a in alerts:
        assert a["isResolved"] == False
