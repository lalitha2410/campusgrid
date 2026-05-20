import pytest
import requests

EXPECTED_CODES = ["AB-1","AB-2","CB","SAC","ROCK","FS","LH-1","LH-2","LH-3","MH-1","MH-2","MH-3","MH-4","MH-5","MH-6"]

@pytest.mark.api
def test_get_all_buildings(api_base):
    res = requests.get(f"{api_base}/api/buildings", timeout=5)
    assert res.status_code == 200
    assert len(res.json()) == 15

@pytest.mark.api
def test_buildings_have_required_fields(api_base):
    buildings = requests.get(f"{api_base}/api/buildings", timeout=5).json()
    for b in buildings:
        assert "id" in b and "name" in b and "code" in b and "status" in b

@pytest.mark.api
def test_all_vit_ap_buildings_present(api_base):
    buildings = requests.get(f"{api_base}/api/buildings", timeout=5).json()
    codes = [b["code"] for b in buildings]
    for code in EXPECTED_CODES:
        assert code in codes

@pytest.mark.api
def test_building_status_valid(api_base):
    buildings = requests.get(f"{api_base}/api/buildings", timeout=5).json()
    for b in buildings:
        assert b["status"] in {"Normal","Warning","Critical","Offline"}

@pytest.mark.api
def test_get_building_by_id(api_base, sample_building_id):
    res = requests.get(f"{api_base}/api/buildings/{sample_building_id}", timeout=5)
    assert res.status_code == 200

@pytest.mark.api
def test_post_sensor_reading(api_base, sample_building_id):
    res = requests.post(f"{api_base}/api/buildings/{sample_building_id}/readings",
        json={"metric":"Temperature","value":28.5,"unit":"°C"}, timeout=5)
    assert res.status_code == 200
