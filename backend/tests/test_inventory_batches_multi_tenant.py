from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _mock_sb(org_id="org-1", role="Inventory Manager", table_map=None):
    sb = MagicMock()
    sb.auth.get_user.return_value = SimpleNamespace(user=SimpleNamespace(id="user-1", email="inv@org.com"))
    tmap = table_map or {}

    def table_router(name):
        chain = MagicMock()
        chain.select.return_value = chain
        chain.insert.return_value = chain
        chain.update.return_value = chain
        chain.eq.return_value = chain
        chain.in_.return_value = chain
        chain.gt.return_value = chain
        chain.order.return_value = chain
        if name == "organization_members":
            chain.execute.return_value = SimpleNamespace(
                data=[{"organization_id": org_id, "role": role, "status": "Active"}]
            )
        else:
            chain.execute.return_value = SimpleNamespace(data=tmap.get(name, []))
        return chain

    sb.table.side_effect = table_router
    return sb


def test_list_medicines_scoped():
    sb = _mock_sb(table_map={"medicines": [{"id": "med-1", "organization_id": "org-1", "name": "Amoxicillin"}]})
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.inventory.get_supabase_client", return_value=sb
    ):
        res = client.get("/api/v1/medicines", headers={"Authorization": "Bearer valid"})
    assert res.status_code == 200
    assert len(res.json()) == 1


def test_create_batch_rejects_viewer_rbac():
    sb = _mock_sb(role="Viewer")
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.batches.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/batches",
            headers={"Authorization": "Bearer valid"},
            json={
                "batch_number": "BAT-100",
                "medicine_id": "med-1",
                "facility_id": "fac-1",
                "mfg_date": "2025-01-01",
                "expiry_date": "2027-01-01",
                "available_quantity": 50,
            },
        )
    assert res.status_code == 403


def test_create_batch_rejects_invalid_medicine_reference():
    sb = _mock_sb(table_map={"medicines": []})
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.batches.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/batches",
            headers={"Authorization": "Bearer valid"},
            json={
                "batch_number": "BAT-100",
                "medicine_id": "med-other-org",
                "facility_id": "fac-1",
                "mfg_date": "2025-01-01",
                "expiry_date": "2027-01-01",
                "available_quantity": 50,
            },
        )
    assert res.status_code == 404


def test_issue_stock_prevents_negative_inventory():
    sb = _mock_sb(table_map={"batches": [{"id": "bat-1", "available_quantity": 10, "expiry_date": "2027-01-01"}]})
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.inventory.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/inventory/issue",
            headers={"Authorization": "Bearer valid"},
            json={"facility_id": "fac-1", "medicine_id": "med-1", "quantity": 25},
        )
    assert res.status_code == 400


def test_issue_stock_fefo_deducts_earliest_batch_first():
    sb = _mock_sb(
        table_map={
            "batches": [
                {"id": "bat-early", "available_quantity": 15, "expiry_date": "2027-01-01"},
                {"id": "bat-late", "available_quantity": 40, "expiry_date": "2027-08-01"},
            ]
        }
    )
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.inventory.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/inventory/issue",
            headers={"Authorization": "Bearer valid"},
            json={"facility_id": "fac-1", "medicine_id": "med-1", "quantity": 20},
        )
    assert res.status_code == 200
    data = res.json()
    assert data["issued_total"] == 20
    assert data["movements"][0]["batch_id"] == "bat-early"
    assert data["movements"][0]["issued"] == 15
    assert data["movements"][1]["batch_id"] == "bat-late"
    assert data["movements"][1]["issued"] == 5
