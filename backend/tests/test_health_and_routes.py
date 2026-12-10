from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_endpoint_returns_ok() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"


def test_core_api_routes_are_registered() -> None:
    paths = set(app.openapi()["paths"].keys())
    assert "/api/health" in paths
    assert len(paths) >= 10
