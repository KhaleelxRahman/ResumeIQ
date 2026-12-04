"""cinematic_studio

Revision ID: d4e5f6a7b8c9
Revises: c3d4e5f6a7b8
Create Date: 2026-12-02 02:10:00.000000
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa


revision = "d4e5f6a7b8c9"
down_revision = "c3d4e5f6a7b8"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "studio_projects",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("workspace_id", sa.Uuid(as_uuid=True), sa.ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("resolution_preset", sa.String(32), nullable=False, server_default="full_hd"),
        sa.Column("aspect_ratio", sa.String(16), nullable=False, server_default="16:9"),
        sa.Column("fps", sa.Integer(), nullable=False, server_default="30"),
        sa.Column("ducking_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("music_volume", sa.Float(), nullable=False, server_default="0.25"),
        sa.Column("voiceover_volume", sa.Float(), nullable=False, server_default="1.0"),
        sa.Column("subtitles_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("settings_json", sa.JSON(), nullable=False),
        sa.Column("version_number", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_studio_projects_workspace_id", "studio_projects", ["workspace_id"])
    op.create_index("ix_studio_projects_workspace_updated", "studio_projects", ["workspace_id", "updated_at"])

    op.create_table(
        "studio_assets",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("workspace_id", sa.Uuid(as_uuid=True), sa.ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False),
        sa.Column("project_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("filename", sa.String(255), nullable=False),
        sa.Column("media_type", sa.String(16), nullable=False),
        sa.Column("mime_type", sa.String(80), nullable=False),
        sa.Column("extension", sa.String(16), nullable=False),
        sa.Column("storage_relpath", sa.String(320), nullable=False),
        sa.Column("thumbnail_relpath", sa.String(320), nullable=True),
        sa.Column("size_bytes", sa.Integer(), nullable=False),
        sa.Column("duration_seconds", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("width", sa.Integer(), nullable=True),
        sa.Column("height", sa.Integer(), nullable=True),
        sa.Column("fps", sa.Float(), nullable=True),
        sa.Column("has_audio", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("audio_sample_rate", sa.Integer(), nullable=True),
        sa.Column("metadata_json", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_studio_assets_workspace_id", "studio_assets", ["workspace_id"])
    op.create_index("ix_studio_assets_project_id", "studio_assets", ["project_id"])

    op.create_table(
        "studio_scenes",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("project_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("order_index", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("objective", sa.Text(), nullable=False, server_default=""),
        sa.Column("narration_text", sa.Text(), nullable=False, server_default=""),
        sa.Column("duration_seconds", sa.Float(), nullable=False, server_default="5.0"),
        sa.Column("video_asset_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_assets.id", ondelete="SET NULL"), nullable=True),
        sa.Column("audio_asset_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_assets.id", ondelete="SET NULL"), nullable=True),
        sa.Column("title_overlay", sa.String(180), nullable=False, server_default=""),
        sa.Column("lower_third_text", sa.String(180), nullable=False, server_default=""),
        sa.Column("caption_text", sa.Text(), nullable=False, server_default=""),
        sa.Column("transition_type", sa.String(32), nullable=False, server_default="fade_black"),
        sa.Column("transition_duration", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("motion_effect", sa.String(32), nullable=False, server_default="none"),
        sa.Column("visual_filters_json", sa.JSON(), nullable=False),
        sa.Column("trim_start", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("trim_end", sa.Float(), nullable=True),
        sa.Column("mute_audio", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("clip_volume", sa.Float(), nullable=False, server_default="1.0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_studio_scenes_project_id", "studio_scenes", ["project_id"])

    op.create_table(
        "studio_timeline_clips",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("project_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("track_type", sa.String(32), nullable=False),
        sa.Column("asset_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_assets.id", ondelete="SET NULL"), nullable=True),
        sa.Column("scene_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_scenes.id", ondelete="SET NULL"), nullable=True),
        sa.Column("label", sa.String(160), nullable=False),
        sa.Column("start_seconds", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("duration_seconds", sa.Float(), nullable=False, server_default="5.0"),
        sa.Column("trim_start", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("trim_end", sa.Float(), nullable=True),
        sa.Column("volume", sa.Float(), nullable=False, server_default="1.0"),
        sa.Column("gain_db", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("fade_in_seconds", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("fade_out_seconds", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("muted", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("effects_json", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_studio_timeline_clips_project_id", "studio_timeline_clips", ["project_id"])

    op.create_table(
        "studio_captions",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("project_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("order_index", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("start_seconds", sa.Float(), nullable=False, server_default="0.0"),
        sa.Column("end_seconds", sa.Float(), nullable=False, server_default="4.0"),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("position", sa.String(16), nullable=False, server_default="bottom"),
        sa.Column("font_size", sa.Integer(), nullable=False, server_default="32"),
        sa.Column("color_hex", sa.String(16), nullable=False, server_default="#FFFFFF"),
    )
    op.create_index("ix_studio_captions_project_id", "studio_captions", ["project_id"])

    op.create_table(
        "studio_render_jobs",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("workspace_id", sa.Uuid(as_uuid=True), sa.ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False),
        sa.Column("project_id", sa.Uuid(as_uuid=True), sa.ForeignKey("studio_projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("status", sa.String(24), nullable=False, server_default="queued"),
        sa.Column("preset", sa.String(32), nullable=False, server_default="full_hd"),
        sa.Column("width", sa.Integer(), nullable=False, server_default="1920"),
        sa.Column("height", sa.Integer(), nullable=False, server_default="1080"),
        sa.Column("fps", sa.Integer(), nullable=False, server_default="30"),
        sa.Column("video_bitrate", sa.String(24), nullable=False, server_default="5000k"),
        sa.Column("progress_pct", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("current_stage", sa.String(120), nullable=False, server_default="Queued"),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("output_relpath", sa.String(320), nullable=True),
        sa.Column("output_size_bytes", sa.Integer(), nullable=True),
        sa.Column("output_duration_seconds", sa.Float(), nullable=True),
        sa.Column("output_probe_json", sa.JSON(), nullable=False),
        sa.Column("filter_graph_summary", sa.Text(), nullable=False, server_default=""),
        sa.Column("cancel_requested", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("pid", sa.Integer(), nullable=True),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_studio_render_jobs_workspace_id", "studio_render_jobs", ["workspace_id"])
    op.create_index("ix_studio_render_jobs_project_id", "studio_render_jobs", ["project_id"])
    op.create_index("ix_studio_render_jobs_status", "studio_render_jobs", ["status"])
    op.create_index("ix_studio_render_jobs_project_created", "studio_render_jobs", ["project_id", "created_at"])


def downgrade() -> None:
    op.drop_index("ix_studio_render_jobs_project_created", table_name="studio_render_jobs")
    op.drop_index("ix_studio_render_jobs_status", table_name="studio_render_jobs")
    op.drop_index("ix_studio_render_jobs_project_id", table_name="studio_render_jobs")
    op.drop_index("ix_studio_render_jobs_workspace_id", table_name="studio_render_jobs")
    op.drop_table("studio_render_jobs")

    op.drop_index("ix_studio_captions_project_id", table_name="studio_captions")
    op.drop_table("studio_captions")

    op.drop_index("ix_studio_timeline_clips_project_id", table_name="studio_timeline_clips")
    op.drop_table("studio_timeline_clips")

    op.drop_index("ix_studio_scenes_project_id", table_name="studio_scenes")
    op.drop_table("studio_scenes")

    op.drop_index("ix_studio_assets_project_id", table_name="studio_assets")
    op.drop_index("ix_studio_assets_workspace_id", "studio_assets")
    op.drop_table("studio_assets")

    op.drop_index("ix_studio_projects_workspace_updated", table_name="studio_projects")
    op.drop_index("ix_studio_projects_workspace_id", table_name="studio_projects")
    op.drop_table("studio_projects")
