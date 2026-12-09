from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from fastapi import Depends
from fastapi.testclient import TestClient

from app.core.security import AuthContext, get_auth_context
from app.main import app


@app.get("/api/v1/_test-auth-context")
def _test_auth_route(ctx: AuthContext = Depends(get_auth_context)):
    return {"user_id": ctx.user_id, "organization_id": ctx.organization_id, "role": ctx.role}


client = TestClient(app)


def _mock_supabase(user_id="user-1", email="admin@org.com", memberships=None, rpc_error=None):
    sb = MagicMock()
    sb.auth.get_user.return_value = SimpleNamespace(user=SimpleNamespace(id=user_id, email=email))

    table_chain = MagicMock()
    table_chain.select.return_value = table_chain
    table_chain.eq.return_value = table_chain
    table_chain.execute.return_value = SimpleNamespace(data=memberships if memberships is not None else [])
    sb.table.return_value = table_chain

    if rpc_error:
        sb.rpc.return_value.execute.side_effect = Exception(rpc_error)
    else:
        sb.rpc.return_value.execute.return_value = SimpleNamespace(
            data={"organization_id": "org-123", "role": "Organization Admin"}
        )
    return sb


def test_missing_authorization_token():
    res = client.get("/api/v1/_test-auth-context")
    assert res.status_code == 401


def test_invalid_or_expired_jwt():
    sb = MagicMock()
    sb.auth.get_user.side_effect = Exception("Invalid JWT")
    with patch("app.core.security.get_supabase_client", return_value=sb):
        res = client.get("/api/v1/_test-auth-context", headers={"Authorization": "Bearer bad-token"})
    assert res.status_code == 401


def test_inactive_organization_membership():
    sb = _mock_supabase(memberships=[])
    with patch("app.core.security.get_supabase_client", return_value=sb):
        res = client.get("/api/v1/_test-auth-context", headers={"Authorization": "Bearer valid-token"})
    assert res.status_code == 403


def test_cross_organization_access_denied():
    sb = _mock_supabase(memberships=[{"organization_id": "org-1", "role": "Organization Admin", "status": "Active"}])
    with patch("app.core.security.get_supabase_client", return_value=sb):
        res = client.get(
            "/api/v1/_test-auth-context",
            headers={"Authorization": "Bearer valid-token", "X-Organization-Id": "org-other"},
        )
    assert res.status_code == 403


def test_multiple_organizations_requires_header():
    sb = _mock_supabase(
        memberships=[
            {"organization_id": "org-1", "role": "Organization Admin", "status": "Active"},
            {"organization_id": "org-2", "role": "Viewer", "status": "Active"},
        ]
    )
    with patch("app.core.security.get_supabase_client", return_value=sb):
        res = client.get("/api/v1/_test-auth-context", headers={"Authorization": "Bearer valid-token"})
        assert res.status_code == 400

        res_ok = client.get(
            "/api/v1/_test-auth-context",
            headers={"Authorization": "Bearer valid-token", "X-Organization-Id": "org-2"},
        )
        assert res_ok.status_code == 200
        assert res_ok.json()["organization_id"] == "org-2"


def test_valid_onboarding():
    sb = _mock_supabase()
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.organizations.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/organizations/onboard",
            headers={"Authorization": "Bearer valid-token"},
            json={
                "organization_name": "North Valley Health",
                "org_type": "Hospital Network",
                "hq_location": "Boston, MA",
                "full_name": "Dr. Elena Vance",
            },
        )
    assert res.status_code == 201
    assert res.json()["organization_id"] == "org-123"
    assert res.json()["role"] == "Organization Admin"


def test_duplicate_onboarding():
    sb = _mock_supabase(rpc_error="User already belongs to an active organization.")
    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.api.routes.organizations.get_supabase_client", return_value=sb
    ):
        res = client.post(
            "/api/v1/organizations/onboard",
            headers={"Authorization": "Bearer valid-token"},
            json={
                "organization_name": "North Valley Health",
                "org_type": "Hospital Network",
                "hq_location": "Boston, MA",
                "full_name": "Dr. Elena Vance",
            },
        )
    assert res.status_code == 409
