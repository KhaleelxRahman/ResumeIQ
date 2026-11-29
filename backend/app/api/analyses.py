from __future__ import annotations

from uuid import UUID

from flask import Blueprint, Response, current_app, g, jsonify, request

from app.api.auth_workspace import ApiError, require_workspace
from app.api.rate_limit import enforce_rate_limit
from app.models.entities import Workspace
from app.schemas.contracts import (
    AnalysisListResponseDTO,
    AssistantQuestionRequestDTO,
    RunAnalysisRequestDTO,
)
from app.services.assistant_service import answer_grounded_analysis_question
from app.services.scoring_service import (
    delete_workspace_analysis,
    export_analysis_pdf,
    get_analysis_detail,
    list_workspace_analyses,
    run_resume_analysis,
)

analyses_bp = Blueprint("analyses", __name__)


def _parse_uuid(raw_id: str, label: str = "Identifier") -> UUID:
    try:
        return UUID(raw_id)
    except ValueError as exc:
        raise ApiError(400, "INVALID_UUID", f"{label} must be a valid UUID.") from exc


@analyses_bp.post("/resumes/<string:resume_id>/versions/<string:version_id>/analyze")
@require_workspace
def analyze_resume_version(resume_id: str, version_id: str):
    """Run deterministic scoring engine, evaluate ATS estimate & role match, and save analysis."""
    cfg = current_app.config["APP_CONFIG"]
    enforce_rate_limit("resume_analysis", cfg.RATE_LIMIT_UPLOAD_PER_MIN, window_seconds=60)

    parsed_resume_id = _parse_uuid(resume_id, "Resume ID")
    parsed_version_id = _parse_uuid(version_id, "Version ID")

    if request.data and request.data.strip():
        raw_json = request.get_json(silent=True)
        if raw_json is None or not isinstance(raw_json, dict):
            raise ApiError(400, "INVALID_JSON", "A valid JSON request body is required.")
    else:
        raw_json = {}

    dto = RunAnalysisRequestDTO.model_validate(raw_json)
    ws: Workspace = g.workspace

    detail = run_resume_analysis(
        session=g.db_session,
        workspace=ws,
        resume_id=parsed_resume_id,
        version_id=parsed_version_id,
        job_role_slug=dto.job_role_slug,
        job_description_id=dto.job_description_id,
        job_description_title=dto.job_description_title,
        job_description_text=dto.job_description_text,
        custom_skill_requirements=dto.custom_skill_requirements,
        experience_track=dto.experience_track,
    )
    return jsonify(detail.model_dump(mode="json")), 201


@analyses_bp.get("/analyses")
@require_workspace
def list_analyses():
    """List all saved analysis history records for the active workspace."""
    ws: Workspace = g.workspace
    items = list_workspace_analyses(g.db_session, ws)
    response_dto = AnalysisListResponseDTO(analyses=items)
    return jsonify(response_dto.model_dump(mode="json")), 200


@analyses_bp.get("/analyses/<string:analysis_id>")
@require_workspace
def get_analysis(analysis_id: str):
    """Retrieve saved analysis evaluation snapshot and recommendations."""
    parsed_analysis_id = _parse_uuid(analysis_id, "Analysis ID")
    ws: Workspace = g.workspace
    detail = get_analysis_detail(g.db_session, ws, parsed_analysis_id)
    return jsonify(detail.model_dump(mode="json")), 200


@analyses_bp.post("/analyses/<string:analysis_id>/assistant")
@require_workspace
def ask_analysis_assistant(analysis_id: str):
    """Answer grounded questions about a saved analysis record using persisted evidence & KB rules."""
    cfg = current_app.config["APP_CONFIG"]
    enforce_rate_limit("analysis_assistant", cfg.RATE_LIMIT_UPLOAD_PER_MIN, window_seconds=60)

    parsed_analysis_id = _parse_uuid(analysis_id, "Analysis ID")
    raw_json = request.get_json(silent=True)
    if raw_json is None or not isinstance(raw_json, dict):
        raise ApiError(400, "INVALID_JSON", "A valid JSON request body is required.")

    dto = AssistantQuestionRequestDTO.model_validate(raw_json)
    ws: Workspace = g.workspace
    reply = answer_grounded_analysis_question(
        session=g.db_session,
        workspace=ws,
        analysis_id=parsed_analysis_id,
        question=dto.question,
    )
    return jsonify(reply.model_dump(mode="json")), 200


@analyses_bp.delete("/analyses/<string:analysis_id>")
@require_workspace
def delete_analysis(analysis_id: str):
    """Permanently delete a saved analysis record owned by the workspace."""
    cfg = current_app.config["APP_CONFIG"]
    enforce_rate_limit("analysis_delete", cfg.RATE_LIMIT_DELETE_PER_MIN, window_seconds=60)
    parsed_analysis_id = _parse_uuid(analysis_id, "Analysis ID")
    ws: Workspace = g.workspace
    delete_workspace_analysis(g.db_session, ws, parsed_analysis_id)
    return "", 204


@analyses_bp.get("/analyses/<string:analysis_id>/export")
@require_workspace
def export_analysis_report(analysis_id: str):
    """Stream a professionally formatted ReportLab PDF audit report for a saved analysis."""
    cfg = current_app.config["APP_CONFIG"]
    enforce_rate_limit("analysis_export", cfg.RATE_LIMIT_EXPORT_PER_MIN, window_seconds=60)
    parsed_analysis_id = _parse_uuid(analysis_id, "Analysis ID")
    fmt = (request.args.get("format") or "pdf").strip().lower()
    if fmt != "pdf":
        raise ApiError(400, "UNSUPPORTED_FORMAT", "Only format=pdf export is supported for analysis audit reports.")

    ws: Workspace = g.workspace
    pdf_bytes, download_name = export_analysis_pdf(g.db_session, ws, parsed_analysis_id)
    return Response(
        pdf_bytes,
        status=200,
        mimetype="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{download_name}"',
            "Cache-Control": "no-store",
        },
    )
