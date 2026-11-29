from __future__ import annotations

import io
import logging
import stat
import zipfile
from datetime import datetime, timedelta, timezone

import pymupdf as fitz
from docx import Document
from sqlalchemy import select

from app import create_app
from app.api.auth_workspace import hash_workspace_token
from app.config import _parse_origins
from app.models.entities import JobDescription, Workspace


def _issue_token(client) -> tuple[str, str]:
    resp = client.post("/api/workspaces/session")
    assert resp.status_code == 201
    data = resp.get_json()
    return data["workspace_id"], data["token"]


def _make_sample_pdf(text: str = "Aarav Candidate\naarav@university.edu\nSKILLS\nPython, SQL, Flask, Docker\nEDUCATION\nB.Tech Computer Science 2026") -> bytes:
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 60), text, fontsize=11)
    raw = doc.tobytes()
    doc.close()
    return raw


def _make_sample_docx(text: str = "Aarav Candidate\naarav@university.edu\nSKILLS\nPython, SQL, Flask\nEDUCATION\nB.Tech CS 2026") -> bytes:
    doc = Document()
    for line in text.splitlines():
        doc.add_paragraph(line)
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_security_headers_and_cors_wildcard_rejected(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    assert "camera=()" in (res.headers.get("Permissions-Policy") or "")
    assert "no-store" in (res.headers.get("Cache-Control") or "")
    assert res.headers.get("Pragma") == "no-cache"
    assert "default-src 'none'" in (res.headers.get("Content-Security-Policy") or "")

    # Wildcard CORS origins must be rejected/filtered so credentials cannot be exposed broadly
    assert _parse_origins("*") == ["http://localhost:5173", "http://127.0.0.1:5173"]
    assert _parse_origins("*, https://app.resumeiq.edu") == ["https://app.resumeiq.edu"]


def test_token_validation_edge_cases_and_hash_only_persistence(client, db_session):
    for bad_token in ("", "short", "x" * 129):
        resp = client.get("/api/workspaces/current", headers={"X-Workspace-Token": bad_token})
        assert resp.status_code == 401
        assert resp.get_json()["error"]["code"] == "WORKSPACE_TOKEN_REQUIRED"

    forged = client.get(
        "/api/workspaces/current",
        headers={"X-Workspace-Token": "a" * 48},
    )
    assert forged.status_code == 401
    assert forged.get_json()["error"]["code"] == "WORKSPACE_TOKEN_INVALID"

    _, raw_token = _issue_token(client)
    ws = db_session.scalar(select(Workspace).where(Workspace.token_hash == hash_workspace_token(raw_token)))
    assert ws is not None
    assert ws.token_hash != raw_token
    assert len(ws.token_hash) == 64

    ws.expires_at = datetime.now(timezone.utc) - timedelta(seconds=10)
    db_session.commit()
    expired_resp = client.get("/api/resumes", headers={"X-Workspace-Token": raw_token})
    assert expired_resp.status_code == 401
    assert expired_resp.get_json()["error"]["code"] == "WORKSPACE_TOKEN_EXPIRED"


def test_cross_workspace_isolation_across_resumes_analyses_jds_and_pdfs(client):
    _, token_a = _issue_token(client)
    _, token_b = _issue_token(client)

    # Workspace A creates a builder resume and runs an analysis with a custom JD
    builder_resp = client.post(
        "/api/resumes/builder",
        headers={"X-Workspace-Token": token_a},
        json={
            "title": "Workspace A Resume",
            "template_slug": "swiss-technical",
            "contact": {
                "full_name": "Priya Verma",
                "email": "priya.private@university.edu",
                "phone": "+91-9811122233",
                "github": "https://github.com/priya-v",
            },
            "sections": [
                {"section_type": "skills", "raw_heading": "SKILLS", "content_text": "Python, SQL, Flask"},
                {"section_type": "education", "raw_heading": "EDUCATION", "content_text": "B.Tech CS 2026"},
            ],
        },
    )
    assert builder_resp.status_code == 201
    resume_a = builder_resp.get_json()
    resume_id = resume_a["id"]
    version_id = resume_a["version"]["version_id"]

    analysis_resp = client.post(
        f"/api/resumes/{resume_id}/versions/{version_id}/analyze",
        headers={"X-Workspace-Token": token_a},
        json={
            "job_description_title": "Private JD A",
            "job_description_text": "Looking for Python, Flask, SQL, and Docker.",
        },
    )
    assert analysis_resp.status_code == 201
    analysis_id = analysis_resp.get_json()["analysis_id"]

    # Workspace B cannot read, patch, snapshot, export, analyze, or delete Workspace A's resume
    assert client.get(f"/api/resumes/{resume_id}", headers={"X-Workspace-Token": token_b}).status_code == 404
    assert (
        client.patch(
            f"/api/resumes/{resume_id}/versions/{version_id}",
            headers={"X-Workspace-Token": token_b},
            json={"title": "Hijacked"},
        ).status_code
        == 404
    )
    assert (
        client.post(
            f"/api/resumes/{resume_id}/versions",
            headers={"X-Workspace-Token": token_b},
            json={
                "template_slug": "swiss-technical",
                "contact": {"full_name": "Attacker"},
                "sections": [{"section_type": "skills", "raw_heading": "SKILLS", "content_text": "Go"}],
            },
        ).status_code
        == 404
    )
    assert (
        client.get(
            f"/api/resumes/{resume_id}/versions/{version_id}/export?format=pdf",
            headers={"X-Workspace-Token": token_b},
        ).status_code
        == 404
    )
    assert (
        client.post(
            f"/api/resumes/{resume_id}/versions/{version_id}/analyze",
            headers={"X-Workspace-Token": token_b},
            json={},
        ).status_code
        == 404
    )
    assert client.delete(f"/api/resumes/{resume_id}", headers={"X-Workspace-Token": token_b}).status_code == 404

    # Workspace B cannot read, export, or delete Workspace A's analysis
    assert client.get(f"/api/analyses/{analysis_id}", headers={"X-Workspace-Token": token_b}).status_code == 404
    assert (
        client.get(
            f"/api/analyses/{analysis_id}/export?format=pdf",
            headers={"X-Workspace-Token": token_b},
        ).status_code
        == 404
    )
    assert client.delete(f"/api/analyses/{analysis_id}", headers={"X-Workspace-Token": token_b}).status_code == 404

    # Workspace B creates its own resume and tries to reference Workspace A's saved job_description_id
    with client.application.config["DB_SESSION_FACTORY"]() as s:
        jd_row = s.scalar(select(JobDescription).where(JobDescription.title == "Private JD A"))
        assert jd_row is not None
        jd_id_a = str(jd_row.id)

    resume_b = client.post(
        "/api/resumes/builder",
        headers={"X-Workspace-Token": token_b},
        json={
            "title": "Workspace B Resume",
            "template_slug": "swiss-technical",
            "contact": {"full_name": "Bob Student"},
            "sections": [{"section_type": "skills", "raw_heading": "SKILLS", "content_text": "Python"}],
        },
    ).get_json()
    cross_jd = client.post(
        f"/api/resumes/{resume_b['id']}/versions/{resume_b['version']['version_id']}/analyze",
        headers={"X-Workspace-Token": token_b},
        json={"job_description_id": jd_id_a},
    )
    assert cross_jd.status_code == 404


def test_sample_mutation_blocked_with_403(client):
    _, token = _issue_token(client)
    samples = client.get("/api/samples").get_json()["samples"]
    assert len(samples) >= 1
    sample_id = samples[0]["id"]
    sample_ver_id = samples[0]["active_version_id"]

    patch_resp = client.patch(
        f"/api/resumes/{sample_id}/versions/{sample_ver_id}",
        headers={"X-Workspace-Token": token},
        json={"title": "Tampered Sample"},
    )
    assert patch_resp.status_code == 403
    assert patch_resp.get_json()["error"]["code"] == "SAMPLE_READ_ONLY"

    del_resp = client.delete(f"/api/resumes/{sample_id}", headers={"X-Workspace-Token": token})
    assert del_resp.status_code == 403
    assert del_resp.get_json()["error"]["code"] == "SAMPLE_READ_ONLY"


def test_rate_limiting_on_export_delete_and_xff_spoof_resistance():
    limited_app = create_app(
        {
            "TESTING": True,
            "DATABASE_URL": "sqlite:///:memory:",
            "CREATE_TABLES_ON_INIT": True,
            "AUTO_SEED_CORE": False,
            "TRUST_PROXY_HEADERS": False,
            "RATE_LIMIT_ENABLED": True,
            "RATE_LIMIT_SESSION_PER_MIN": 1,
            "RATE_LIMIT_UPLOAD_PER_MIN": 5,
            "RATE_LIMIT_DELETE_PER_MIN": 1,
            "RATE_LIMIT_EXPORT_PER_MIN": 1,
        }
    )
    try:
        c = limited_app.test_client()

        # Spoofing X-Forwarded-For must NOT bypass session creation limit when TRUST_PROXY_HEADERS=False
        s1 = c.post("/api/workspaces/session", headers={"X-Forwarded-For": "203.0.113.1"})
        s2 = c.post("/api/workspaces/session", headers={"X-Forwarded-For": "203.0.113.2"})
        assert s1.status_code == 201
        assert s2.status_code == 429
        assert s2.get_json()["error"]["code"] == "RATE_LIMIT_EXCEEDED"

        token = s1.get_json()["token"]
        created = c.post(
            "/api/resumes/builder",
            headers={"X-Workspace-Token": token},
            json={
                "title": "Rate Limit Resume",
                "template_slug": "swiss-technical",
                "contact": {"full_name": "Kiran Rao"},
                "sections": [{"section_type": "skills", "raw_heading": "SKILLS", "content_text": "Python"}],
            },
        ).get_json()
        rid = created["id"]
        vid = created["version"]["version_id"]

        # Export endpoint is rate limited
        e1 = c.get(f"/api/resumes/{rid}/versions/{vid}/export?format=pdf", headers={"X-Workspace-Token": token})
        e2 = c.get(f"/api/resumes/{rid}/versions/{vid}/export?format=pdf", headers={"X-Workspace-Token": token})
        assert e1.status_code == 200
        assert e2.status_code == 429

        # Delete endpoint is rate limited
        d1 = c.delete(f"/api/resumes/{rid}", headers={"X-Workspace-Token": token})
        d2 = c.delete(f"/api/resumes/{rid}", headers={"X-Workspace-Token": token})
        assert d1.status_code == 204
        assert d2.status_code == 429
    finally:
        limited_app.config["DB_ENGINE"].dispose()


def test_input_validation_malformed_json_unsafe_urls_and_error_reflection(client):
    _, token = _issue_token(client)

    # 1. Dangerous URL schemes rejected on builder contact fields
    bad_url = client.post(
        "/api/resumes/builder",
        headers={"X-Workspace-Token": token},
        json={
            "title": "Bad URL Resume",
            "template_slug": "swiss-technical",
            "contact": {
                "full_name": "Alice Test",
                "portfolio": "javascript:alert(1)",
            },
            "sections": [{"section_type": "skills", "raw_heading": "SKILLS", "content_text": "Python"}],
        },
    )
    assert bad_url.status_code == 400
    assert bad_url.get_json()["error"]["code"] == "VALIDATION_ERROR"

    # Create valid resume to test /analyze & PDF sanitization
    ok_res = client.post(
        "/api/resumes/builder",
        headers={"X-Workspace-Token": token},
        json={
            "title": "Control\x00Char\r\nResume\x07",
            "template_slug": "swiss-technical",
            "contact": {"full_name": "Alice\x00Test"},
            "sections": [
                {
                    "section_type": "skills",
                    "raw_heading": "SKILLS",
                    "content_text": "Python\x00, SQL, Docker",
                }
            ],
        },
    )
    assert ok_res.status_code == 201
    res_data = ok_res.get_json()
    rid = res_data["id"]
    vid = res_data["version"]["version_id"]
    assert "\x00" not in res_data["title"]
    assert "\r" not in res_data["title"]

    # 2. Malformed JSON on /analyze must return 400 INVALID_JSON instead of silently defaulting to {}
    bad_json = client.post(
        f"/api/resumes/{rid}/versions/{vid}/analyze",
        headers={"X-Workspace-Token": token, "Content-Type": "application/json"},
        data="{malformed-json",
    )
    assert bad_json.status_code == 400
    assert bad_json.get_json()["error"]["code"] == "INVALID_JSON"

    # 3. Analysis PDF export must succeed even when inputs previously contained control chars
    an_resp = client.post(
        f"/api/resumes/{rid}/versions/{vid}/analyze",
        headers={"X-Workspace-Token": token},
        json={"job_description_text": "Need Python\x00 and SQL\x07 experience."},
    )
    assert an_resp.status_code == 201
    aid = an_resp.get_json()["analysis_id"]
    pdf_resp = client.get(f"/api/analyses/{aid}/export?format=pdf", headers={"X-Workspace-Token": token})
    assert pdf_resp.status_code == 200
    assert pdf_resp.data[:5] == b"%PDF-"
    assert "no-store" in (pdf_resp.headers.get("Cache-Control") or "")

    # 4. Path slug reflection blocked on /api/job-roles/<slug>
    probe = "<script>alert(1)</script>"
    role_404 = client.get(f"/api/job-roles/{probe}")
    assert role_404.status_code == 404
    assert "<script>" not in role_404.get_json()["error"]["message"]


def test_upload_hardening_pdf_page_limit_symlinks_utf16_xxe_and_filename_sanitization(client):
    _, token = _issue_token(client)

    # 1. PDF exceeding 50-page limit rejected cleanly
    big_doc = fitz.open()
    for _ in range(55):
        page = big_doc.new_page()
        page.insert_text((50, 50), "Page content Python SQL", fontsize=10)
    big_pdf = big_doc.tobytes()
    big_doc.close()

    page_limit_resp = client.post(
        "/api/resumes/upload",
        headers={"X-Workspace-Token": token},
        data={"file": (io.BytesIO(big_pdf), "many_pages.pdf")},
        content_type="multipart/form-data",
    )
    assert page_limit_resp.status_code == 422
    assert page_limit_resp.get_json()["error"]["code"] == "PDF_PAGE_LIMIT_EXCEEDED"

    # 2. DOCX containing UTF-16 encoded <!ENTITY / <!DOCTYPE XXE bomb rejected
    base_docx = _make_sample_docx()
    xxe_buf = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(base_docx), "r") as src, zipfile.ZipFile(xxe_buf, "w") as dst:
        for item in src.infolist():
            content = src.read(item.filename)
            if item.filename == "word/document.xml":
                utf16_bomb = '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><w:document/>'.encode(
                    "utf-16-le"
                )
                dst.writestr(item.filename, utf16_bomb)
            else:
                dst.writestr(item.filename, content)

    xxe_resp = client.post(
        "/api/resumes/upload",
        headers={"X-Workspace-Token": token},
        data={"file": (io.BytesIO(xxe_buf.getvalue()), "utf16_xxe.docx")},
        content_type="multipart/form-data",
    )
    assert xxe_resp.status_code == 422
    assert xxe_resp.get_json()["error"]["code"] == "CORRUPTED_OR_UNSAFE_DOCUMENT"

    # 3. DOCX containing a ZIP symbolic link entry rejected
    sym_buf = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(base_docx), "r") as src, zipfile.ZipFile(sym_buf, "w") as dst:
        for item in src.infolist():
            dst.writestr(item.filename, src.read(item.filename))
        sym_info = zipfile.ZipInfo("word/symlink_target.txt")
        sym_info.create_system = 3  # Unix
        sym_info.external_attr = (stat.S_IFLNK | 0o777) << 16
        dst.writestr(sym_info, b"/etc/passwd")

    sym_resp = client.post(
        "/api/resumes/upload",
        headers={"X-Workspace-Token": token},
        data={"file": (io.BytesIO(sym_buf.getvalue()), "symlink.docx")},
        content_type="multipart/form-data",
    )
    assert sym_resp.status_code == 422
    assert sym_resp.get_json()["error"]["code"] == "CORRUPTED_OR_UNSAFE_DOCUMENT"

    # 4. Path traversal & CRLF filename safely neutralized in metadata and Content-Disposition export
    from app.parsers.detector import sanitize_display_filename

    assert "\r" not in sanitize_display_filename("../../etc/passwd\r\nX-Injected: bad.pdf")
    assert "\n" not in sanitize_display_filename("../../etc/passwd\r\nX-Injected: bad.pdf")

    valid_pdf = _make_sample_pdf()
    trav_resp = client.post(
        "/api/resumes/upload",
        headers={"X-Workspace-Token": token},
        data={
            "file": (io.BytesIO(valid_pdf), "../../etc/bad_resume.pdf"),
            "title": "Safe\r\nHeader: Inject\x00Resume",
        },
        content_type="multipart/form-data",
    )
    assert trav_resp.status_code == 201
    trav_data = trav_resp.get_json()
    assert "/" not in trav_data["version"]["file_name"]
    assert "\\" not in trav_data["version"]["file_name"]
    assert "\r" not in trav_data["title"] and "\n" not in trav_data["title"]

    export_resp = client.get(
        f"/api/resumes/{trav_data['id']}/versions/{trav_data['version']['version_id']}/export?format=pdf",
        headers={"X-Workspace-Token": token},
    )
    assert export_resp.status_code == 200
    disposition = export_resp.headers.get("Content-Disposition") or ""
    assert "\r" not in disposition and "\n" not in disposition and ".." not in disposition


def test_logs_never_contain_workspace_token_or_resume_pii(client, caplog):
    caplog.set_level(logging.INFO)
    _, token = _issue_token(client)
    secret_email = "topsecret.candidate@private-domain.edu"
    secret_phone = "+91-9988776655"

    res = client.post(
        "/api/resumes/builder",
        headers={"X-Workspace-Token": token},
        json={
            "title": "Privacy Log Test",
            "template_slug": "swiss-technical",
            "contact": {
                "full_name": "Secret Candidate",
                "email": secret_email,
                "phone": secret_phone,
            },
            "sections": [{"section_type": "skills", "raw_heading": "SKILLS", "content_text": "Python"}],
        },
    )
    assert res.status_code == 201

    combined_logs = "\n".join(rec.getMessage() for rec in caplog.records)
    assert token not in combined_logs
    assert secret_email not in combined_logs
    assert secret_phone not in combined_logs
