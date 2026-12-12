from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import app
from app.services.olostep.budget import CreditBudgetExceeded, CreditTracker
from app.services.olostep.cache import OlostepCache, normalize_url
from app.services.olostep.client import OlostepClient, select_high_signal_urls


def test_select_high_signal_urls_prioritizes_intent_pages() -> None:
    urls = [
        "https://acme.io/privacy-policy",
        "https://acme.io/terms",
        "https://acme.io/careers",
        "https://acme.io/blog/series-a-launch",
        "https://acme.io/pricing",
        "https://external-site.com/careers",
    ]
    selected = select_high_signal_urls(urls, base_url="https://acme.io", max_urls=3)
    assert len(selected) == 3
    assert "https://acme.io/careers" in selected
    assert "https://acme.io/blog/series-a-launch" in selected
    assert all("external-site.com" not in u for u in selected)


def test_credit_tracker_enforces_run_budget() -> None:
    tracker = CreditTracker(budget_limit=5)
    assert tracker.check_and_reserve("answers") == 3
    assert tracker.check_and_reserve("maps") == 1
    assert tracker.check_and_reserve("scrapes") == 1
    with pytest.raises(CreditBudgetExceeded):
        tracker.check_and_reserve("scrapes")


@pytest.mark.asyncio
async def test_cache_serves_repeat_requests_at_zero_credit_cost(tmp_path: Path) -> None:
    cache = OlostepCache(db_path=tmp_path / "cache.db", ttl_hours=24)
    key = cache.build_key(
        "scrapes", {"url": normalize_url("https://acme.io/"), "formats": ["markdown"]}
    )
    cache.set(key, "scrapes", {"result": {"markdown_content": "Cached content"}})

    settings = Settings(OLOSTEP_MOCK_MODE=False, OLOSTEP_API_KEY="dummy-key")
    client = OlostepClient(settings=settings, cache=cache)
    res = await client.scrape("https://acme.io")

    assert res["markdown"] == "Cached content"
    assert client.tracker.cache_hits == 1
    assert client.tracker.estimated_credits_used == 0


def test_api_end_to_end_mock_mode() -> None:
    client = TestClient(app)

    health = client.get("/api/v1/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    discover = client.post(
        "/api/v1/leads/discover",
        json={
            "industry": "B2B SaaS",
            "location": "United States",
            "icp_description": "Mid-market revenue and operations teams adopting AI workflows",
            "seller_offering": "Automated B2B intent intelligence",
            "target_count": 3,
            "deep_research": False,
        },
    )
    assert discover.status_code == 200
    payload = discover.json()
    assert len(payload["leads"]) == 3
    assert payload["credit_usage"]["estimated_credits_used"] == 0
    assert payload["mock_mode"] is True

    first_lead = payload["leads"][0]
    assert first_lead["score"]["total_score"] > 0
    assert len(first_lead["signals"]) >= 1
    assert first_lead["outreach"]["subject"]

    lead_detail = client.get(f"/api/v1/leads/{first_lead['id']}")
    assert lead_detail.status_code == 200
    assert lead_detail.json()["company_name"] == first_lead["company_name"]

    csv_resp = client.get("/api/v1/leads/export/csv")
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers["content-type"]
    assert "company_name,website,industry" in csv_resp.text
    assert first_lead["company_name"] in csv_resp.text


def test_frontend_compat_endpoints_mock_mode(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.db import auth_repository

    monkeypatch.setattr(
        auth_repository,
        "get_user_repository",
        lambda: auth_repository.UserRepository(db_path=tmp_path / "users.db"),
    )
    from app.api.routes import auth as auth_routes

    monkeypatch.setattr(auth_routes, "get_user_repository", auth_repository.get_user_repository)

    client = TestClient(app)

    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    # Unauthenticated discovery must be blocked
    unauth = client.post(
        "/api/leads/discover",
        json={
            "industry": "B2B SaaS",
            "location": "United States",
            "icpDescription": "Mid-market revenue teams adopting AI workflows",
            "signalFocus": ["hiring", "tech_adoption"],
            "maxLeads": 3,
        },
    )
    assert unauth.status_code == 401

    # Sign up, sign in, and verify /api/auth/me
    signup = client.post(
        "/api/auth/signup",
        json={
            "name": "Mueeza Irfan",
            "email": "mueeza@leadora.ai",
            "password": "securepassword123",
            "workspace": "Leadora HQ",
        },
    )
    assert signup.status_code == 201
    token = signup.json()["token"]
    assert signup.json()["user"]["email"] == "mueeza@leadora.ai"

    signin = client.post(
        "/api/auth/signin",
        json={"email": "mueeza@leadora.ai", "password": "securepassword123"},
    )
    assert signin.status_code == 200
    headers = {"Authorization": f"Bearer {signin.json()['token']}"}

    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["name"] == "Mueeza Irfan"

    discover = client.post(
        "/api/leads/discover",
        headers=headers,
        json={
            "industry": "B2B SaaS",
            "location": "United States",
            "icpDescription": "Mid-market revenue teams adopting AI workflows",
            "signalFocus": ["hiring", "tech_adoption"],
            "maxLeads": 3,
        },
    )
    assert discover.status_code == 200
    data = discover.json()
    assert len(data["leads"]) == 3
    assert len(data["trace"]) >= 3

    lead = data["leads"][0]
    assert "companyName" in lead
    assert isinstance(lead["score"], int)
    assert len(lead["scoreBreakdown"]) >= 1
    assert len(lead["evidence"]) >= 1

    outreach = client.post(
        f"/api/leads/{lead['id']}/outreach",
        headers=headers,
        json={"tone": "executive", "customNote": "Mention Q1 rollout", "lead": lead},
    )
    assert outreach.status_code == 200
    email = outreach.json()
    assert email["tone"] == "executive"
    assert email["subject"]
    assert "Mention Q1 rollout" in email["body"]
