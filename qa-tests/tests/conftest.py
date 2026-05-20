import pytest
import requests

BASE_URL = "http://localhost:5000"
ML_URL = "http://localhost:8001"
REPORTS_URL = "http://localhost:8002"

@pytest.fixture(scope="session")
def api_base():
    return BASE_URL

@pytest.fixture(scope="session")
def ml_base():
    return ML_URL

@pytest.fixture(scope="session")
def reports_base():
    return REPORTS_URL

@pytest.fixture(scope="session")
def sample_building_id():
    try:
        res = requests.get(f"{BASE_URL}/api/buildings", timeout=5)
        buildings = res.json()
        return buildings[0]["id"] if buildings else 1
    except Exception:
        return 1
