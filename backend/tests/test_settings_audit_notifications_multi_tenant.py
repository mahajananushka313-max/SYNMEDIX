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
        chain.upsert.return_value = chain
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


def test_get_settings_scoped_and_no_secrets():
    sb = _mock_sb(
        table_map={
            "organization_settings": [{"critical_days_threshold": 5}],
            "ai_configuration": [{"primary_model": "RandomForestRegressor"}],
        }
    )
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.settings.get_supabase_client", return_value=sb
    ):
        res = client.get("/api/v1/settings", headers={"Authorization": "Bearer valid"})
    assert res.status_code == 200
    body = res.json()
    assert body["organization_id"] == "org-1"
    assert "api_key" not in str(body).lower()


def test_update_settings_rejects_viewer_rbac():
    sb = _mock_sb(role="Viewer")
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.settings.get_supabase_client", return_value=sb
    ):
        res = client.put(
            "/api/v1/settings",
            headers={"Authorization": "Bearer valid"},
            json={"critical_days_threshold": 3},
        )
    assert res.status_code == 403


def test_audit_logs_append_only_no_delete():
    sb = _mock_sb()
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.audit.get_supabase_client", return_value=sb
    ):
        res = client.delete("/api/v1/audit-logs/aud-1", headers={"Authorization": "Bearer valid"})
    assert res.status_code in (404, 405)


def test_notifications_cross_tenant_returns_404():
    sb = _mock_sb(table_map={"notification_preferences": []})
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.notifications.get_supabase_client", return_value=sb
    ):
        res = client.post("/api/v1/notifications/notif-other/read", headers={"Authorization": "Bearer valid"})
    assert res.status_code == 404
