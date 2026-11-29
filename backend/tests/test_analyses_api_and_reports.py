from __future__ import annotations

import fitz
from sqlalchemy import select

from app.models.entities import JobDescription


def _create_workspace_token(client) -> str:
    resp = client.post("/api/workspaces/session")
    assert resp.status_code == 201
    return resp.get_json()["token"]


def _create_sample_builder_resume(client, token: str, title: str = "Student Portfolio Resume", extra_sections=None):
    sections = extra_sections or [
        {
            "section_type": "summary",
            "raw_heading": "Professional Summary",
            "content_text": "Computer Science undergraduate focused on Python, Flask, React, and PostgreSQL web systems.",
        },
        {
            "section_type": "skills",
            "raw_heading": "Technical Skills",
            "content_text": "Languages: Python, JavaScript, TypeScript, SQL\nFrameworks: Flask, React\nTools: Git, Docker, PostgreSQL, Communication",
        },
        {
            "section_type": "education",
            "raw_heading": "Education",
            "content_text": "B.S. in Computer Science, State University, Expected May 2026",
        },
        {
            "section_type": "projects",
            "raw_heading": "Projects",
            "content_text": "Built a campus study planner using React, Flask, and PostgreSQL with automated unit tests and Docker deployment for 120 students.",
        },
    ]
    resp = client.post(
        "/api/resumes/builder",
        headers={"X-Workspace-Token": token},
        json={
            "title": title,
            "template_slug": "swiss-technical",
            "contact": {
                "full_name": "Jordan Lee",
                "email": "jordan@university.edu",
                "phone": "555-0102",
                "location": "Austin, TX",
                "github": "github.com/jordanlee",
                "linkedin": "linkedin.com/in/jordanlee",
                "portfolio": "",
            },
            "sections": sections,
        },
    )
    assert resp.status_code == 201
    return resp.get_json()


def test_general_audit_hides_job_match_and_avoids_fabricated_metrics(client):
    token = _create_workspace_token(client)
    resume = _create_sample_builder_resume(
        client,
        token,
        title="Sparse Student Draft",
        extra_sections=[
            {
                "section_type": "skills",
                "raw_heading": "Skills",
                "content_text": "Python, SQL",
            }
        ],
    )
    resume_id = resume["id"]
    version_id = resume["version"]["version_id"]

    resp = client.post(
        f"/api/resumes/{resume_id}/versions/{version_id}/analyze",
        headers={"X-Workspace-Token": token},
        json={"experience_track": "student_fresher"},
    )
    assert resp.status_code == 201
    body = resp.get_json()

    assert body["resume_title"] == "Sparse Student Draft"
    assert body["version_number"] == 1
    assert body["has_job_match"] is False
    assert body["skill_match_pct"] is None
    assert body["job_role_title"] is None
    assert body["skill_matches"] == []
    assert 0 <= body["quality_score"] <= 100
    assert 0 <= body["ats_estimate"] <= 100

    # Recommendations must never contain fabricated sample percentages or user counts
    all_rec_text = " ".join(
        f"{r['issue']} {r['evidence']} {r['suggested_improvement']} {r.get('example_rewrite') or ''}"
        for r in body["recommendations"]
    )
    assert "200+" not in all_rec_text
    assert "25%" not in all_rec_text
    assert "10,000+" not in all_rec_text
    assert len(body["recommendations"]) >= 4

    # Export PDF for General Audit should omit Job / Skill Match Score
    pdf_resp = client.get(
        f"/api/analyses/{body['analysis_id']}/export?format=pdf",
        headers={"X-Workspace-Token": token},
    )
    assert pdf_resp.status_code == 200
    assert pdf_resp.mimetype == "application/pdf"
    assert pdf_resp.data.startswith(b"%PDF-")

    doc = fitz.open(stream=pdf_resp.data, filetype="pdf")
    pdf_text = "\n".join(page.get_text("text") for page in doc)
    assert "Sparse Student Draft" in pdf_text
    assert "Resume Quality Score" in pdf_text
    assert "ATS Compatibility Estimate" in pdf_text
    assert "Job / Skill Match Score" not in pdf_text


def test_role_jd_custom_skills_persistence_history_and_pdf_export(client, db_session):
    token = _create_workspace_token(client)
    resume = _create_sample_builder_resume(client, token, title="Full-Stack Student Resume")
    resume_id = resume["id"]
    version_id = resume["version"]["version_id"]

    # 1. Invalid career role returns 404 cleanly
    bad_role = client.post(
        f"/api/resumes/{resume_id}/versions/{version_id}/analyze",
        headers={"X-Workspace-Token": token},
        json={"job_role_slug": "nonexistent-role"},
    )
    assert bad_role.status_code == 404
    assert bad_role.get_json()["error"]["code"] == "JOB_ROLE_NOT_FOUND"

    # 2. All 4 official career roles work deterministically
    for slug in ("data-analyst", "web-developer", "ai-engineer", "cloud-engineer"):
        r1 = client.post(
            f"/api/resumes/{resume_id}/versions/{version_id}/analyze",
            headers={"X-Workspace-Token": token},
            json={"job_role_slug": slug, "experience_track": "student_fresher"},
        )
        assert r1.status_code == 201
        d1 = r1.get_json()
        assert d1["has_job_match"] is True
        assert d1["skill_match_pct"] is not None
        assert len(d1["skill_matches"]) >= 14

    # 3. Job description text creates JobDescription record & persists match details cleanly
    jd_resp = client.post(
        f"/api/resumes/{resume_id}/versions/{version_id}/analyze",
        headers={"X-Workspace-Token": token},
        json={
            "job_description_title": "Backend Intern JD",
            "job_description_text": "Looking for Python, Flask, PostgreSQL, Kubernetes, and Agile collaboration experience.",
            "experience_track": "student_fresher",
        },
    )
    assert jd_resp.status_code == 201
    jd_data = jd_resp.get_json()
    assert jd_data["job_role_title"] == "Backend Intern JD"
    assert jd_data["has_job_match"] is True
    assert jd_data["skill_match_pct"] == 50.0

    # Verify JobDescription persisted in SQLAlchemy
    persisted_jds = db_session.scalars(select(JobDescription)).all()
    assert any(j.title == "Backend Intern JD" for j in persisted_jds)

    # Verify GET /api/analyses/<id> preserves canonical_key, status_note, resume_title, and evidence
    fetched = client.get(
        f"/api/analyses/{jd_data['analysis_id']}",
        headers={"X-Workspace-Token": token},
    )
    assert fetched.status_code == 200
    fetched_data = fetched.get_json()
    assert fetched_data["resume_title"] == "Full-Stack Student Resume"
    assert fetched_data["job_role_title"] == "Backend Intern JD"
    k8s_match = next(m for m in fetched_data["skill_matches"] if m["canonical_key"] == "kubernetes")
    assert k8s_match["match_status"] == "missing"
    assert "does not prove lack of skill" in k8s_match["status_note"].lower()

    # 4. Verify PDF export includes full persisted data
    pdf_resp = client.get(
        f"/api/analyses/{jd_data['analysis_id']}/export?format=pdf",
        headers={"X-Workspace-Token": token},
    )
    assert pdf_resp.status_code == 200
    assert pdf_resp.data.startswith(b"%PDF-")
    doc = fitz.open(stream=pdf_resp.data, filetype="pdf")
    pdf_text = "\n".join(page.get_text("text") for page in doc)
    assert "Full-Stack Student Resume" in pdf_text
    assert "Backend Intern JD" in pdf_text
    assert "Job / Skill Match Score" in pdf_text
    assert "Kubernetes" in pdf_text
    assert "Prioritized Improvement Recommendations" in pdf_text

    # Unsupported format rejected cleanly
    bad_fmt = client.get(
        f"/api/analyses/{jd_data['analysis_id']}/export?format=docx",
        headers={"X-Workspace-Token": token},
    )
    assert bad_fmt.status_code == 400

    # 5. History endpoint lists all analyses with counts
    hist_resp = client.get("/api/analyses", headers={"X-Workspace-Token": token})
    assert hist_resp.status_code == 200
    analyses = hist_resp.get_json()["analyses"]
    assert len(analyses) == 5
    assert analyses[0]["analysis_id"] == jd_data["analysis_id"]
    assert analyses[0]["recommendations_count"] == len(jd_data["recommendations"])


def test_workspace_isolation_and_delete_for_analyses(client):
    token_a = _create_workspace_token(client)
    token_b = _create_workspace_token(client)

    resume_a = _create_sample_builder_resume(client, token_a, title="Workspace A Private")
    analyze_resp = client.post(
        f"/api/resumes/{resume_a['id']}/versions/{resume_a['version']['version_id']}/analyze",
        headers={"X-Workspace-Token": token_a},
        json={"custom_skill_requirements": ["Python", "Docker", "GraphQL"]},
    )
    assert analyze_resp.status_code == 201
    analysis_id = analyze_resp.get_json()["analysis_id"]

    # Workspace B cannot view, export, delete, or re-analyze Workspace A's records
    assert client.get(f"/api/analyses/{analysis_id}", headers={"X-Workspace-Token": token_b}).status_code == 404
    assert client.get(f"/api/analyses/{analysis_id}/export?format=pdf", headers={"X-Workspace-Token": token_b}).status_code == 404
    assert client.delete(f"/api/analyses/{analysis_id}", headers={"X-Workspace-Token": token_b}).status_code == 404
    assert client.post(
        f"/api/resumes/{resume_a['id']}/versions/{resume_a['version']['version_id']}/analyze",
        headers={"X-Workspace-Token": token_b},
        json={"experience_track": "student_fresher"},
    ).status_code == 404

    # Workspace B history stays empty
    assert client.get("/api/analyses", headers={"X-Workspace-Token": token_b}).get_json()["analyses"] == []

    # Workspace A can delete its own analysis, leaving the resume intact
    del_resp = client.delete(f"/api/analyses/{analysis_id}", headers={"X-Workspace-Token": token_a})
    assert del_resp.status_code == 204
    assert client.get(f"/api/analyses/{analysis_id}", headers={"X-Workspace-Token": token_a}).status_code == 404
    assert client.get(f"/api/resumes/{resume_a['id']}", headers={"X-Workspace-Token": token_a}).status_code == 200
