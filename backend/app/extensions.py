from __future__ import annotations

from contextlib import contextmanager
from typing import Iterator
from urllib.parse import parse_qs, urlparse

from sqlalchemy import Engine, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import StaticPool


class Base(DeclarativeBase):
    """Declarative base shared across all ResumeIQ ORM models and Alembic."""


def normalize_database_url(database_url: str) -> str:
    """Ensure Postgres URLs explicitly use the installed psycopg v3 driver."""
    trimmed = database_url.strip()
    if trimmed.startswith("postgres://"):
        return "postgresql+psycopg://" + trimmed[len("postgres://") :]
    if trimmed.startswith("postgresql://"):
        return "postgresql+psycopg://" + trimmed[len("postgresql://") :]
    return trimmed


def build_engine(database_url: str) -> Engine:
    """Create a cross-dialect SQLAlchemy 2.0 engine tuned for SQLite dev and Neon Postgres."""
    normalized_url = normalize_database_url(database_url)
    is_sqlite = normalized_url.startswith("sqlite")
    kwargs: dict[str, object] = {
        "future": True,
        "pool_pre_ping": True,
    }

    if is_sqlite:
        kwargs["connect_args"] = {"check_same_thread": False}
        if normalized_url.endswith(":memory:") or ":memory:" in normalized_url:
            kwargs["poolclass"] = StaticPool
    else:
        # Neon free tier auto-suspends after 5 minutes of inactivity.
        kwargs["pool_recycle"] = 240
        kwargs["pool_size"] = 5
        kwargs["max_overflow"] = 5
        kwargs["pool_timeout"] = 15

        parsed = urlparse(normalized_url)
        query_params = parse_qs(parsed.query)
        connect_args: dict[str, object] = {"connect_timeout": 10}
        host = (parsed.hostname or "").lower()
        if "sslmode" not in query_params and host not in {"", "localhost", "127.0.0.1"}:
            connect_args["sslmode"] = "require"
        kwargs["connect_args"] = connect_args

    engine = create_engine(normalized_url, **kwargs)

    if is_sqlite:
        @event.listens_for(engine, "connect")
        def _set_sqlite_pragma(dbapi_connection, _connection_record) -> None:
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

    return engine


def create_session_factory(engine: Engine) -> sessionmaker[Session]:
    """Return a configured sessionmaker bound to the active engine."""
    return sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


@contextmanager
def session_scope(factory: sessionmaker[Session]) -> Iterator[Session]:
    """Transactional session scope with automatic rollback on exceptions."""
    session = factory()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
