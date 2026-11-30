from __future__ import annotations

from app import create_app
from app.config import AppConfig
from app.extensions import build_engine, normalize_database_url


def test_normalize_database_url_and_postgres_engine_config():
    assert normalize_database_url("postgres://user:pass@ep-demo.neon.tech/neondb?sslmode=require") == (
        "postgresql+psycopg://user:pass@ep-demo.neon.tech/neondb?sslmode=require"
    )
    assert normalize_database_url("postgresql://user:pass@ep-demo.neon.tech/neondb") == (
        "postgresql+psycopg://user:pass@ep-demo.neon.tech/neondb"
    )
    assert normalize_database_url("sqlite:///./resumeiq_dev.db") == "sqlite:///./resumeiq_dev.db"

    pg_engine = build_engine("postgresql://user:pass@ep-demo.neon.tech/neondb")
    try:
        assert pg_engine.dialect.name == "postgresql"
        assert pg_engine.dialect.driver == "psycopg"
        assert pg_engine.pool._pre_ping is True
        assert pg_engine.pool._recycle == 240
    finally:
        pg_engine.dispose()


def test_production_cors_never_falls_back_to_localhost(monkeypatch):
    monkeypatch.setenv("FLASK_ENV", "production")
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://user:pass@ep-demo.neon.tech/neondb?sslmode=require")
    monkeypatch.setenv("CORS_ORIGINS", "*")
    monkeypatch.delenv("FRONTEND_URL", raising=False)
    cfg = AppConfig()
    assert cfg.CORS_ORIGINS == []

    monkeypatch.setenv("FRONTEND_URL", "https://resumeiq.vercel.app/")
    cfg_with_frontend = AppConfig()
    assert cfg_with_frontend.CORS_ORIGINS == ["https://resumeiq.vercel.app"]


def test_production_https_hsts_cookies_and_liveness_probe():
    prod_app = create_app(
        {
            "APP_ENV": "production",
            "TESTING": True,
            "DATABASE_URL": "sqlite:///:memory:",
            "CREATE_TABLES_ON_INIT": True,
            "AUTO_SEED_CORE": False,
            "TRUST_PROXY_HEADERS": True,
            "CORS_ORIGINS": ["https://resumeiq.vercel.app"],
            "RATE_LIMIT_ENABLED": False,
        }
    )
    try:
        client = prod_app.test_client()

        live = client.get(
            "/api/health/live",
            headers={"X-Forwarded-Proto": "https", "X-Forwarded-Host": "resumeiq-api.onrender.com"},
        )
        assert live.status_code == 200
        assert live.get_json() == {"status": "ok"}
        assert "max-age=31536000" in (live.headers.get("Strict-Transport-Security") or "")

        sess = client.post(
            "/api/workspaces/session",
            headers={
                "Origin": "https://resumeiq.vercel.app",
                "X-Forwarded-Proto": "https",
                "X-Forwarded-Host": "resumeiq-api.onrender.com",
            },
        )
        assert sess.status_code == 201
        set_cookies = sess.headers.getlist("Set-Cookie")
        session_cookie = next(c for c in set_cookies if c.startswith("resumeiq_ws_session="))
        assert "HttpOnly" in session_cookie
        assert "Secure" in session_cookie
        assert "SameSite=None" in session_cookie
        assert "Path=/api" in session_cookie
    finally:
        prod_app.config["DB_ENGINE"].dispose()


def test_production_fails_startup_without_postgres_database_url(monkeypatch):
    import pytest
    monkeypatch.setenv("FLASK_ENV", "production")
    monkeypatch.delenv("TESTING", raising=False)
    monkeypatch.delenv("DATABASE_URL", raising=False)
    with pytest.raises(ValueError, match="DATABASE_URL is missing or points to SQLite"):
        create_app({"TESTING": False})

    monkeypatch.setenv("DATABASE_URL", "sqlite:///./resumeiq_dev.db")
    with pytest.raises(ValueError, match="DATABASE_URL is missing or points to SQLite"):
        create_app({"TESTING": False})

