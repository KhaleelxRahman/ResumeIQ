from __future__ import annotations

import io
import os
import tempfile
from pathlib import Path

import fitz
from docx import Document


def _make_single_column_pdf_bytes() -> bytes:
    doc = fitz.open()
    page = doc.new_page()
    lines = [
        "Priya Nair",
        "priya.nair@example.edu | +1-555-0144 | Austin, TX | github.com/priyanair",
        "PROFESSIONAL SUMMARY",
        "Computer science student building Flask APIs, React apps, and PostgreSQL tools.",
        "TECHNICAL SKILLS",
        "Python, Flask, React, TypeScript, SQL, PostgreSQL, Docker, Git",
        "EDUCATION",
        "B.S. in Computer Science, University of Texas, Expected May 2026",
        "PROJECTS",
        "Campus Transit Tracker | Built a React and Flask dashboard serving 150 active users with automated tests.",
    ]
    y = 60
    for line in lines:
        page.insert_text((50, y), line, fontsize=11)
        y += 22
    data = doc.tobytes()
    doc.close()
    return data


def _make_multi_column_pdf_bytes() -> bytes:
    doc = fitz.open()
    page = doc.new_page(width=612, height=792)
    page.insert_text((50, 50), "Arjun Rao | arjun@example.edu | Austin, TX", fontsize=12)

    left_lines = [
        ("SKILLS", 110),
        ("Python, SQL, Docker", 130),
        ("Git, Linux, Flask", 150),
        ("EDUCATION", 190),
        ("B.Tech Computer Science", 210),
        ("State University 2026", 230),
    ]
    right_lines = [
        ("SUMMARY", 110),
        ("Engineering student building web APIs.", 130),
        ("PROJECTS", 160),
        ("Built a REST service in Flask.", 190),
        ("Deployed Docker app for 80 peers.", 210),
        ("Analyzed PostgreSQL queries.", 230),
    ]
    for text, y in left_lines:
        page.insert_text((45, y), text, fontsize=10)
    for text, y in right_lines:
        page.insert_text((340, y), text, fontsize=10)

    data = doc.tobytes()
    doc.close()
    return data


def _make_valid_docx_bytes() -> bytes:
    doc = Document()
    doc.add_paragraph("Meera Kapoor | meera@example.edu | +1-555-0177 | Seattle, WA")
    doc.add_paragraph("PROFESSIONAL SUMMARY")
    doc.add_paragraph("Final-year undergraduate experienced in Python, TypeScript, and Cloud Infrastructure.")
    doc.add_paragraph("SKILLS")
    doc.add_paragraph("Python, TypeScript, React, Docker, AWS, SQL, Git")
    doc.add_paragraph("EDUCATION")
    doc.add_paragraph("B.S. in Informatics, University of Washington, 2026")
    doc.add_paragraph("PROJECTS")
    doc.add_paragraph("Designed and deployed automated lab grading pipeline in Python and Docker for 90 students.")
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_workspace_cookie_session_lifecycle_and_csrf_protection(client):
    # 1. Create workspace session -> emits HttpOnly cookie
    session_resp = client.post("/api/workspaces/session")
    assert session_resp.status_code == 201
    ws_id = session_resp.get_json()["workspace_id"]

    set_cookie_headers = session_resp.headers.getlist("Set-Cookie")
    assert any("resumeiq_ws_session=" in c and "HttpOnly" in c and "Path=/api" in c for c in set_cookie_headers)

    # 2. Cookie authenticates GET /api/workspaces/session and GET /api/resumes WITHOUT header
    restore_resp = client.get("/api/workspaces/session")
    assert restore_resp.status_code == 200
    restore_body = restore_resp.get_json()
    assert restore_body["authenticated"] is True
    assert restore_body["workspace_id"] == ws_id

    list_resp = client.get("/api/resumes?include_samples=false")
    assert list_resp.status_code == 200
    assert list_resp.get_json()["resumes"] == []

    # 3. Cookie-authenticated state mutation WITHOUT X-Requested-With or trusted Origin fails CSRF (403)
    csrf_blocked = client.post(
        "/api/resumes/builder",
        json={
            "title": "CSRF Probe Resume",
            "template_slug": "swiss-technical",
            "contact": {"full_name": "Test User", "email": "test@example.edu"},
            "sections": [{"section_type": "skills", "raw_heading": "Skills", "content_text": "Python"}],
        },
    )
    assert csrf_blocked.status_code == 403
    assert csrf_blocked.get_json()["error"]["code"] == "CSRF_VALIDATION_FAILED"

    # 4. Cookie-authenticated state mutation WITH X-Requested-With succeeds cleanly
    csrf_allowed = client.post(
        "/api/resumes/builder",
        headers={"X-Requested-With": "ResumeIQ-SPA"},
        json={
            "title": "Cookie Session Resume",
            "template_slug": "swiss-technical",
            "contact": {"full_name": "Cookie User", "email": "cookie@example.edu"},
            "sections": [{"section_type": "skills", "raw_heading": "Skills", "content_text": "Python, SQL"}],
        },
    )
    assert csrf_allowed.status_code == 201
    assert csrf_allowed.get_json()["title"] == "Cookie Session Resume"

    # 5. Purge workspace via cookie clears cookie and invalidates subsequent /session
    purge_blocked = client.delete("/api/workspaces/current")
    assert purge_blocked.status_code == 403

    purge_ok = client.delete("/api/workspaces/current", headers={"X-Requested-With": "ResumeIQ-SPA"})
    assert purge_ok.status_code == 204
    cleared_cookies = purge_ok.headers.getlist("Set-Cookie")
    assert any("resumeiq_ws_session=;" in c or "Max-Age=0" in c for c in cleared_cookies)

    after_purge = client.get("/api/workspaces/session")
    assert after_purge.status_code == 401


def test_multi_column_pdf_triggers_ats_penalty_and_formatting_recommendation(client):
    token = client.post("/api/workspaces/session").get_json()["token"]

    single_upload = client.post(
        "/api/resumes/upload",
        headers={"X-Workspace-Token": token},
        data={"file": (io.BytesIO(_make_single_column_pdf_bytes()), "single.pdf")},
        content_type="multipart/form-data",
    )
    assert single_upload.status_code == 201
    single_data = single_upload.get_json()

    multi_upload = client.post(
        "/api/resumes/upload",
        headers={"X-Workspace-Token": token},
        data={"file": (io.BytesIO(_make_multi_column_pdf_bytes()), "multi.pdf")},
        content_type="multipart/form-data",
    )
    assert multi_upload.status_code == 201
    multi_data = multi_upload.get_json()
    assert any(w["code"] == "MULTI_COLUMN_LAYOUT" for w in multi_data["version"]["parse_warnings"])

    single_eval = client.post(
        f"/api/resumes/{single_data['id']}/versions/{single_data['version']['version_id']}/analyze",
        headers={"X-Workspace-Token": token},
        json={"experience_track": "student_fresher"},
    )
    multi_eval = client.post(
        f"/api/resumes/{multi_data['id']}/versions/{multi_data['version']['version_id']}/analyze",
        headers={"X-Workspace-Token": token},
        json={"experience_track": "student_fresher"},
    )
    assert single_eval.status_code == 201
    assert multi_eval.status_code == 201

    s_json = single_eval.get_json()
    m_json = multi_eval.get_json()
    assert m_json["ats_breakdown"]["parseability_score"] <= s_json["ats_breakdown"]["parseability_score"] - 5
    assert any("Multi-column layout detected" in note for note in m_json["ats_breakdown"]["notes"])
    formatting_recs = [r for r in m_json["recommendations"] if r["category"] == "Formatting & Action Verbs"]
    assert len(formatting_recs) == 1
    assert "Multi-column layout detected" in formatting_recs[0]["evidence"]


def test_full_e2e_upload_builder_versioning_analysis_export_and_cascade(client):
    tmp_dir = Path(tempfile.gettempdir())
    before_tmp = {p.name for p in tmp_dir.iterdir()}

    token = client.post("/api/workspaces/session").get_json()["token"]
    headers = {"X-Workspace-Token": token}

    # Upload DOCX & verify clean extraction
    docx_upload = client.post(
        "/api/resumes/upload",
        headers=headers,
        data={"file": (io.BytesIO(_make_valid_docx_bytes()), "meera_cv.docx")},
        content_type="multipart/form-data",
    )
    assert docx_upload.status_code == 201
    docx_data = docx_upload.get_json()
    assert docx_data["source_type"] == "upload_docx"
    assert "Python" in docx_data["version"]["structured_payload"]["skills"]

    # Create Builder v1 -> Save v2 -> Verify v1 restoration via ?version_id=
    builder_v1 = client.post(
        "/api/resumes/builder",
        headers=headers,
        json={
            "title": "QA Portfolio Resume",
            "template_slug": "swiss-technical",
            "contact": {
                "full_name": "Meera Kapoor",
                "email": "meera@example.edu",
                "phone": "555-0177",
                "location": "Seattle, WA",
                "github": "github.com/meerak",
            },
            "sections": [
                {
                    "section_type": "summary",
                    "raw_heading": "Professional Summary",
                    "content_text": "CS senior building backend APIs with Python and Flask.",
                },
                {
                    "section_type": "skills",
                    "raw_heading": "Technical Skills",
                    "content_text": "Python, Flask, React, SQL, Docker",
                },
                {
                    "section_type": "education",
                    "raw_heading": "Education",
                    "content_text": "B.S. Computer Science, University of Washington, 2026",
                },
                {
                    "section_type": "projects",
                    "raw_heading": "Projects",
                    "content_text": "Built an automated grading pipeline using Python and Docker for 90 students.",
                },
            ],
        },
    )
    assert builder_v1.status_code == 201
    v1_body = builder_v1.get_json()
    resume_id = v1_body["id"]
    v1_id = v1_body["version"]["version_id"]

    builder_v2 = client.post(
        f"/api/resumes/{resume_id}/versions",
        headers=headers,
        json={
            "title": "QA Portfolio Resume",
            "template_slug": "academic-editorial",
            "contact": {
                "full_name": "Meera Kapoor",
                "email": "meera@example.edu",
                "phone": "555-0177",
                "location": "Seattle, WA",
                "github": "github.com/meerak",
            },
            "sections": [
                {
                    "section_type": "summary",
                    "raw_heading": "Professional Summary",
                    "content_text": "CS senior building backend APIs with Python, Flask, and PostgreSQL.",
                },
                {
                    "section_type": "skills",
                    "raw_heading": "Technical Skills",
                    "content_text": "Python, Flask, React, TypeScript, SQL, PostgreSQL, Docker, Git",
                },
                {
                    "section_type": "education",
                    "raw_heading": "Education",
                    "content_text": "B.S. Computer Science, University of Washington, 2026",
                },
                {
                    "section_type": "projects",
                    "raw_heading": "Projects",
                    "content_text": "Built an automated grading pipeline using Python, PostgreSQL, and Docker for 90 students.",
                },
            ],
        },
    )
    assert builder_v2.status_code == 201
    v2_body = builder_v2.get_json()
    v2_id = v2_body["version"]["version_id"]
    assert v2_body["version"]["version_number"] == 2
    assert len(v2_body["versions"]) == 2

    # Restore v1 specifically
    restored_v1 = client.get(f"/api/resumes/{resume_id}?version_id={v1_id}", headers=headers)
    assert restored_v1.status_code == 200
    assert restored_v1.get_json()["version"]["template_slug"] == "swiss-technical"

    # Export v2 PDF & verify selectable text
    resume_pdf = client.get(f"/api/resumes/{resume_id}/versions/{v2_id}/export?format=pdf", headers=headers)
    assert resume_pdf.status_code == 200
    assert resume_pdf.data.startswith(b"%PDF-")
    r_doc = fitz.open(stream=resume_pdf.data, filetype="pdf")
    r_text = "\n".join(p.get_text("text") for p in r_doc)
    r_doc.close()
    assert "MEERA KAPOOR" in r_text
    assert "PostgreSQL" in r_text

    # Run evaluation on JD containing zero recognized canonical skills -> honest has_job_match=False
    empty_skill_jd = client.post(
        f"/api/resumes/{resume_id}/versions/{v2_id}/analyze",
        headers=headers,
        json={
            "job_description_title": "Library Desk Coordinator",
            "job_description_text": "Organize archival binders, greet campus visitors, and manage desk schedules.",
            "experience_track": "student_fresher",
        },
    )
    assert empty_skill_jd.status_code == 201
    empty_jd_json = empty_skill_jd.get_json()
    assert empty_jd_json["has_job_match"] is False
    assert empty_jd_json["skill_match_pct"] is None
    assert empty_jd_json["job_role_title"] == "Library Desk Coordinator"

    # Run evaluation against Web Developer role & export PDF
    web_eval = client.post(
        f"/api/resumes/{resume_id}/versions/{v2_id}/analyze",
        headers=headers,
        json={"job_role_slug": "web-developer", "experience_track": "student_fresher"},
    )
    assert web_eval.status_code == 201
    web_json = web_eval.get_json()
    assert web_json["has_job_match"] is True

    analysis_pdf = client.get(f"/api/analyses/{web_json['analysis_id']}/export?format=pdf", headers=headers)
    assert analysis_pdf.status_code == 200
    a_doc = fitz.open(stream=analysis_pdf.data, filetype="pdf")
    a_text = "\n".join(p.get_text("text") for p in a_doc)
    a_doc.close()
    assert "QA Portfolio Resume" in a_text
    assert "Web Developer" in a_text

    # Cascade deletion of resume removes child analyses too
    assert len(client.get("/api/analyses", headers=headers).get_json()["analyses"]) == 2
    del_resume = client.delete(f"/api/resumes/{resume_id}", headers=headers)
    assert del_resume.status_code == 204
    assert client.get("/api/analyses", headers=headers).get_json()["analyses"] == []

    after_tmp = {p.name for p in tmp_dir.iterdir()}
    new_resumeiq_temps = [n for n in (after_tmp - before_tmp) if "resumeiq" in n.lower()]
    assert new_resumeiq_temps == []
