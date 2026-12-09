from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _mock_sb(org_id="org-1", role="Healthcare Analyst", table_map=None):
    sb = MagicMock()
    sb.auth.get_user.return_value = SimpleNamespace(user=SimpleNamespace(id="user-1", email="analyst@org.com"))
    tmap = table_map or {}

    def table_router(name):
        chain = MagicMock()
        chain.select.return_value = chain
        chain.eq.return_value = chain
        chain.in_.return_value = chain
        if name == "organization_members":
            chain.execute.return_value = SimpleNamespace(
                data=[{"organization_id": org_id, "role": role, "status": "Active"}]
            )
        else:
            chain.execute.return_value = SimpleNamespace(data=tmap.get(name, []))
        return chain

    sb.table.side_effect = table_router
    return sb


def test_forecast_requires_auth():
    res = client.get("/api/v1/forecasts?medicine_id=med-1&facility_id=fac-1")
    assert res.status_code == 401


def test_forecast_rejects_cross_tenant_medicine():
    sb = _mock_sb(table_map={"medicines": []})
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.forecasts.get_supabase_client", return_value=sb
    ):
        res = client.get(
            "/api/v1/forecasts?medicine_id=med-other&facility_id=fac-1",
            headers={"Authorization": "Bearer valid"},
        )
    assert res.status_code == 404


def test_forecast_returns_insufficient_data_when_no_ledger_history():
    sb = _mock_sb(
        table_map={
            "medicines": [{"id": "med-1"}],
            "facilities": [{"id": "fac-1"}],
            "batches": [{"available_quantity": 120, "batch_status": "Active"}],
            "stock_ledger": [{"quantity": -10}, {"quantity": -12}],
        }
    )
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.forecasts.get_supabase_client", return_value=sb
    ):
        res = client.get(
            "/api/v1/forecasts?medicine_id=med-1&facility_id=fac-1",
            headers={"Authorization": "Bearer valid"},
        )
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "insufficient_data"
    assert body["verified_stock"] == 120


def test_forecast_succeeds_with_sufficient_history():
    sb = _mock_sb(
        table_map={
            "medicines": [{"id": "med-1"}],
            "facilities": [{"id": "fac-1"}],
            "batches": [{"available_quantity": 200, "batch_status": "Active"}],
            "stock_ledger": [{"quantity": -10} for _ in range(10)],
        }
    )
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.forecasts.get_supabase_client", return_value=sb
    ):
        res = client.get(
            "/api/v1/forecasts?medicine_id=med-1&facility_id=fac-1&horizon_days=14",
            headers={"Authorization": "Bearer valid"},
        )
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["verified_stock"] == 200
    assert body["historical_records_count"] == 10
