from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _mock_sb(org_id="org-1", role="Organization Admin", table_data=None):
    sb = MagicMock()
    sb.auth.get_user.return_value = SimpleNamespace(user=SimpleNamespace(id="user-1", email="admin@org.com"))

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
            chain.execute.return_value = SimpleNamespace(data=table_data if table_data is not None else [])
        return chain

    sb.table.side_effect = table_router
    return sb


def test_list_facilities_scoped():
    sb = _mock_sb(table_data=[{"id": "fac-1", "organization_id": "org-1", "name": "Metro General"}])
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.facilities.get_supabase_client", return_value=sb
    ):
        res = client.get("/api/v1/facilities", headers={"Authorization": "Bearer valid"})
    assert res.status_code == 200
    assert len(res.json()) == 1


def test_create_facility_rbac_rejects_viewer():
    sb = _mock_sb(role="Viewer")
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.facilities.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/facilities",
            headers={"Authorization": "Bearer valid"},
            json={
                "code": "FAC-201",
                "name": "Viewer Clinic",
                "facility_type": "Clinic",
                "city": "Boston",
                "address": "1 Main St",
                "lat": 42.36,
                "lng": -71.05,
                "storage_capacity": 5000,
            },
        )
    assert res.status_code == 403


def test_cross_tenant_facility_get_returns_404():
    sb = _mock_sb(org_id="org-1", table_data=[])
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.facilities.get_supabase_client", return_value=sb
    ):
        res = client.get("/api/v1/facilities/fac-other-org", headers={"Authorization": "Bearer valid"})
    assert res.status_code == 404
