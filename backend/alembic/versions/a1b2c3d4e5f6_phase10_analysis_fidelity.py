"""phase10_analysis_fidelity

Revision ID: a1b2c3d4e5f6
Revises: 96cd3747957a
Create Date: 2026-11-28 20:35:00.000000
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa


revision = "a1b2c3d4e5f6"
down_revision = "96cd3747957a"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("analyses", schema=None) as batch_op:
        batch_op.alter_column(
            "skill_match_pct",
            existing_type=sa.Float(),
            nullable=True,
        )
        batch_op.add_column(sa.Column("target_label", sa.String(length=160), nullable=True))

    with op.batch_alter_table("analysis_skill_matches", schema=None) as batch_op:
        batch_op.add_column(sa.Column("canonical_key", sa.String(length=100), nullable=True))
        batch_op.add_column(sa.Column("status_note", sa.String(length=320), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("analysis_skill_matches", schema=None) as batch_op:
        batch_op.drop_column("status_note")
        batch_op.drop_column("canonical_key")

    with op.batch_alter_table("analyses", schema=None) as batch_op:
        batch_op.drop_column("target_label")
        batch_op.alter_column(
            "skill_match_pct",
            existing_type=sa.Float(),
            nullable=False,
        )
