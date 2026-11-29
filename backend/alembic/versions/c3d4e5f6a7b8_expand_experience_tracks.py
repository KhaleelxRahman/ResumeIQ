"""expand_experience_tracks

Revision ID: c3d4e5f6a7b8
Revises: b2c3d4e5f6a7
Create Date: 2026-11-29 01:05:00.000000
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa


revision = "c3d4e5f6a7b8"
down_revision = "b2c3d4e5f6a7"
branch_labels = None
depends_on = None

_OLD_ENUM = sa.Enum("student_fresher", "junior", "mid", name="experience_track_enum", native_enum=False)
_NEW_ENUM = sa.Enum(
    "student_fresher",
    "internship",
    "research",
    "career_change",
    "junior",
    "mid",
    name="experience_track_enum",
    native_enum=False,
)


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("ALTER TABLE analyses DROP CONSTRAINT IF EXISTS experience_track_enum")
    with op.batch_alter_table("analyses", schema=None) as batch_op:
        batch_op.alter_column(
            "experience_track",
            existing_type=_OLD_ENUM,
            type_=_NEW_ENUM,
            existing_nullable=False,
        )


def downgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("ALTER TABLE analyses DROP CONSTRAINT IF EXISTS experience_track_enum")
    with op.batch_alter_table("analyses", schema=None) as batch_op:
        batch_op.alter_column(
            "experience_track",
            existing_type=_NEW_ENUM,
            type_=_OLD_ENUM,
            existing_nullable=False,
        )
