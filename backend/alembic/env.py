from __future__ import annotations

import os
from logging.config import fileConfig

from alembic import context
from dotenv import load_dotenv
from sqlalchemy import pool

import app.models  # noqa: F401
from app.extensions import Base, build_engine, normalize_database_url

load_dotenv()

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def get_database_url() -> str:
    raw = os.getenv("DATABASE_URL") or config.get_main_option("sqlalchemy.url") or ""
    return normalize_database_url(raw)


def run_migrations_offline() -> None:
    url = get_database_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        render_as_batch=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    url = get_database_url()
    connectable = build_engine(url)
    if url.startswith("sqlite"):
        # Avoid StaticPool edge issues during offline/batch migrations while keeping FK enforcement active.
        from sqlalchemy import create_engine, event

        connectable = create_engine(url, poolclass=pool.NullPool)

        @event.listens_for(connectable, "connect")
        def _set_sqlite_fk_pragma(dbapi_connection, _connection_record) -> None:
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            render_as_batch=True,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
