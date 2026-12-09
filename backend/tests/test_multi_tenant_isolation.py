from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_gemini_explain_requires_auth_context():
    res = client.post(
        "/api/v1/intelligence/gemini/explain",
        json={"medicine_id": "MED-001", "facility_id": "FAC-102", "current_stock": 180, "horizon_days": 30},
    )
    assert res.status_code == 401


def test_gemini_explain_scopes_queries_to_organization_id():
    sb = MagicMock()
    sb.auth.get_user.return_value = SimpleNamespace(user=SimpleNamespace(id="user-1", email="admin@org.com"))

    eq_calls = []

    def make_chain(data):
        chain = MagicMock()
        chain.select.return_value = chain
        chain.in_.return_value = chain

        def track_eq(col, val):
            eq_calls.append((col, val))
            return chain

        chain.eq.side_effect = track_eq
        chain.execute.return_value = SimpleNamespace(data=data)
        return chain

    def table_router(name):
        if name == "organization_members":
            return make_chain([{"organization_id": "org-verified-99", "role": "Organization Admin", "status": "Active"}])
        return make_chain([])

    sb.table.side_effect = table_router

    with patch("app.core.security.get_supabase_client", return_value=sb), patch(
        "app.services.gemini_service.get_supabase_client", return_value=sb
    ), patch("app.services.gemini_service.get_settings") as mock_settings:
        mock_settings.return_value = SimpleNamespace(gemini_api_key="test-key", gemini_model="gemini-3.5-flash-lite")
        with patch("app.services.gemini_service.genai.Client") as mock_genai:
            mock_genai.return_value.models.generate_content.return_value = SimpleNamespace(text="Grounded explanation")
            res = client.post(
                "/api/v1/intelligence/gemini/explain",
                headers={"Authorization": "Bearer valid-token", "X-Organization-Id": "org-verified-99"},
                json={"medicine_id": "MED-001", "facility_id": "FAC-102", "current_stock": 180, "horizon_days": 30},
            )

    assert res.status_code == 200
    assert ("organization_id", "org-verified-99") in eq_calls
