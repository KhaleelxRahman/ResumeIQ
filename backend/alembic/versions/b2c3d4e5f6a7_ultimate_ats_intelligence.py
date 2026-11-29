"""ultimate_ats_intelligence

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-11-29 00:15:00.000000
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa


revision = "b2c3d4e5f6a7"
down_revision = "a1b2c3d4e5f6"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("analyses", schema=None) as batch_op:
        batch_op.add_column(sa.Column("structure_score", sa.Integer(), nullable=True))
        batch_op.add_column(sa.Column("extraction_confidence", sa.Float(), nullable=True))
        batch_op.add_column(sa.Column("extraction_confidence_status", sa.String(length=32), nullable=True))
        batch_op.add_column(sa.Column("findings_json", sa.JSON(), nullable=True))
        batch_op.add_column(sa.Column("skill_evidence_summary_json", sa.JSON(), nullable=True))
        batch_op.add_column(sa.Column("job_match_breakdown_json", sa.JSON(), nullable=True))
        batch_op.add_column(sa.Column("rule_set_version", sa.String(length=48), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("analyses", schema=None) as batch_op:
        batch_op.drop_column("rule_set_version")
        batch_op.drop_column("job_match_breakdown_json")
        batch_op.drop_column("skill_evidence_summary_json")
        batch_op.drop_column("findings_json")
        batch_op.drop_column("extraction_confidence_status")
        batch_op.drop_column("extraction_confidence")
        batch_op.drop_column("structure_score")
