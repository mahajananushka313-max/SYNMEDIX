from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _mock_sb(org_id="org-1", role="Organization Admin", table_map=None):
    sb = MagicMock()
    sb.auth.get_user.return_value = SimpleNamespace(user=SimpleNamespace(id="user-1", email="admin@org.com"))
    tmap = table_map or {}

    def table_router(name):
        chain = MagicMock()
        chain.select.return_value = chain
        chain.insert.return_value = chain
        chain.update.return_value = chain
        chain.eq.return_value = chain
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


def test_create_po_rejects_cross_tenant_facility():
    sb = _mock_sb(table_map={"facilities": []})
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.procurement.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/procurement",
            headers={"Authorization": "Bearer valid"},
            json={"facility_id": "fac-other", "medicine_id": "med-1", "quantity": 50},
        )
    assert res.status_code == 404


def test_approve_po_rbac_rejects_procurement_officer():
    sb = _mock_sb(role="Procurement Officer")
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.procurement.get_supabase_client", return_value=sb
    ):
        res = client.post("/api/v1/procurement/po-1/approve", headers={"Authorization": "Bearer valid"})
    assert res.status_code == 403


def test_create_transfer_rejects_insufficient_batch_stock():
    sb = _mock_sb(
        table_map={
            "facilities": [{"id": "fac-1"}],
            "medicines": [{"id": "med-1"}],
            "batches": [{"id": "bat-1", "available_quantity": 10}],
        }
    )
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.transfers.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/transfers",
            headers={"Authorization": "Bearer valid"},
            json={
                "medicine_id": "med-1",
                "batch_id": "bat-1",
                "source_facility_id": "fac-1",
                "dest_facility_id": "fac-2",
                "quantity": 50,
            },
        )
    assert res.status_code == 400


def test_complete_transfer_prevents_duplicate_execution():
    sb = _mock_sb(
        table_map={
            "transfer_proposals": [
                {
                    "id": "trf-1",
                    "status": "Completed",
                    "batch_id": "bat-1",
                    "medicine_id": "med-1",
                    "source_facility_id": "fac-1",
                    "dest_facility_id": "fac-2",
                    "quantity": 10,
                }
            ]
        }
    )
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.transfers.get_supabase_client", return_value=sb
    ):
        res = client.post("/api/v1/transfers/trf-1/complete", headers={"Authorization": "Bearer valid"})
    assert res.status_code == 400
