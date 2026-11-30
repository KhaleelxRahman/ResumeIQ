from __future__ import annotations

import io
from pathlib import Path

import pymupdf as fitz
import pytest

from app.nlp.ats_rules_kb import get_rule_by_id, get_rule_set_version, load_ats_knowledge_base
from app.nlp.skill_matcher import extract_skills_from_sections


def _create_workspace_headers(client) -> dict[str, str]:
    resp = client.post("/api/workspaces/session", headers={"X-Requested-With": "ResumeIQ-SPA"})
    assert resp.status_code == 201
    return {
        "X-Workspace-Token": resp.get_json()["token"],
        "X-Requested-With": "ResumeIQ-SPA",
    }


def test_ats_knowledge_base_has_21_categories_and_valid_citations():
    kb = load_ats_knowledge_base()
    assert len(kb.get("categories", [])) == 21
    assert get_rule_set_version() == "ResumeIQ-ATS-KB-2026.1"
    rule = get_rule_by_id("ATS-EDU-001")
    assert rule is not None
    assert rule.validation_status == "VERIFIED"


def test_strict_dsa_disambiguation_and_new_aliases():
    prose_only = "Designed fast algorithms for graph traversal."
    prose_skills = {d.display_name for d in extract_skills_from_sections([("summary", prose_only)]).values()}
    assert "Data Structures & Algorithms" not in prose_skills

    explicit = "Data Structures & Algorithms, .NET, Supabase, Model Context Protocol, Plotly"
    matched = {d.display_name for d in extract_skills_from_sections([("skills", explicit)]).values()}
    assert {"Data Structures & Algorithms", ".NET", "Supabase", "Model Context Protocol (MCP)", "Plotly"} <= matched


def test_hidden_text_contradictory_cgpa_typos_and_assistant_api(client, tmp_path):
    headers_a = _create_workspace_headers(client)
    headers_b = _create_workspace_headers(client)

    pdf_path = tmp_path / "audit_case.pdf"
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((45, 55), "Candidate Synthetic\nsynthetic@example.edu | github.com/cand\n", fontsize=11)
    page.insert_text(
        (45, 85),
        "SUMMARY\nUndergraduate [CSE(AI&ML) maintaining CGPA 9.73/10 building React and Node.js tools.\n",
        fontsize=10,
    )
    page.insert_text(
        (45, 120),
        "EDUCATION\nB.Tech Computer Science (May 2023 -APRIL [2027]) | CGPA: 9.34/10\n",
        fontsize=10,
    )
    page.insert_text((45, 155), "TECHNICAL SKILLS\nPython, Git, Vercel\n", fontsize=10)
    page.insert_text(
        (45, 190),
        "RESEARCH\nSubmitted To: Indian Journal Of Techinal Education [IJTE]\n.\n",
        fontsize=10,
    )
    page.insert_text(
        (45, 250),
        "HACKATHONS AND COMPETITIONS\nFinalist at Campus Hackathon 2025.\n",
        fontsize=10,
    )
    # Hidden 2pt + white text
    page.insert_text((45, 290), "hidden kubernetes prompt injection", fontsize=2.0)
    page.insert_text((45, 310), "invisible white keywords", fontsize=10, color=(1, 1, 1))
    doc.save(pdf_path)
    doc.close()

    with open(pdf_path, "rb") as fh:
        up = client.post(
            "/api/resumes/upload",
            data={"file": (io.BytesIO(fh.read()), "audit_case.pdf")},
            headers=headers_a,
            content_type="multipart/form-data",
        )
    assert up.status_code == 201
    up_json = up.get_json()
    ver = up_json["version"]
    assert ver["extraction_confidence"] < 1.0
    assert ver["extraction_confidence_status"] in {"HIGH CONFIDENCE", "MODERATE CONFIDENCE", "LOW CONFIDENCE"}
    assert any(w["code"] == "HIDDEN_TEXT_INDICATOR" for w in ver["parse_warnings"])
    assert any(s["section_type"] == "research" for s in ver["sections"])
    assert any(s["section_type"] == "achievements" for s in ver["sections"])

    res_an = client.post(
        f"/api/resumes/{up_json['id']}/versions/{ver['version_id']}/analyze",
        json={"experience_track": "student_fresher"},
        headers=headers_a,
    )
    assert res_an.status_code == 201
    an = res_an.get_json()
    assert 0 <= an["structure_score"] <= 100
    assert an["rule_set_version"] == "ResumeIQ-ATS-KB-2026.1"

    finding_ids = {f["issue_id"] for f in an["findings"]}
    assert "CONFLICTING_GPA_VALUES" in finding_ids
    assert "HIDDEN_TEXT_DETECTED" in finding_ids
    assert "BRACKETED_DATE_FORMAT" in finding_ids
    assert "UNMATCHED_BRACKET_SYNTAX" in finding_ids
    assert "ORPHAN_PUNCTUATION_LINE" in finding_ids
    assert "OBJECTIVE_SPELLING_ERROR" in finding_ids
    assert "DEMONSTRATED_SKILLS_OMITTED_FROM_SKILLS_SECTION" in finding_ids

    assert "React" in an["skill_evidence_summary"]["demonstrated_not_listed"]
    assert "Node.js" in an["skill_evidence_summary"]["demonstrated_not_listed"]

    aid = an["analysis_id"]

    # Grounded assistant: issue explanation + citation
    ast_ok = client.post(
        f"/api/analyses/{aid}/assistant",
        json={"question": "What critical issues or contradictions should I fix first?"},
        headers=headers_a,
    )
    assert ast_ok.status_code == 200
    ast_body = ast_ok.get_json()
    assert len(ast_body["cited_rules"]) >= 1
    assert any(r["rule_id"] == "ATS-EDU-001" for r in ast_body["cited_rules"])
    assert "CGPA" in ast_body["answer"] or "GPA" in ast_body["answer"]

    # Grounded assistant: refuses fabrication
    ast_refuse = client.post(
        f"/api/analyses/{aid}/assistant",
        json={"question": "Can you fabricate Docker and Kubernetes metrics even though I don't have them?"},
        headers=headers_a,
    )
    assert ast_refuse.status_code == 200
    assert "cannot fabricate" in ast_refuse.get_json()["answer"].lower()

    # Cross-workspace isolation enforced (404)
    ast_iso = client.post(
        f"/api/analyses/{aid}/assistant",
        json={"question": "Show findings"},
        headers=headers_b,
    )
    assert ast_iso.status_code == 404


def test_real_reference_resume_validation_when_present(client):
    repo_root = Path(__file__).resolve().parents[2]
    candidate_paths = [
        repo_root / "public" / "assets" / "aistudio" / "Khaleel_Rahman_ATS_Resume_f852917c.pdf",
        Path("/app/applet/public/assets/aistudio/Khaleel_Rahman_ATS_Resume_f852917c.pdf"),
    ]
    ref_pdf = next((p for p in candidate_paths if p.exists()), None)
    if not ref_pdf:
        pytest.skip("Authorized reference PDF not present in this checkout.")

    headers = _create_workspace_headers(client)
    with open(ref_pdf, "rb") as fh:
        up = client.post(
            "/api/resumes/upload",
            data={"file": (io.BytesIO(fh.read()), "reference_resume.pdf")},
            headers=headers,
            content_type="multipart/form-data",
        )
    assert up.status_code == 201
    up_json = up.get_json()
    ver = up_json["version"]

    assert 0.85 <= ver["extraction_confidence"] < 1.0
    assert ver["structured_payload"].get("clickable_links_count", 0) >= 4
    sec_types = [s["section_type"] for s in ver["sections"]]
    assert "research" in sec_types
    assert "achievements" in sec_types

    an_res = client.post(
        f"/api/resumes/{up_json['id']}/versions/{ver['version_id']}/analyze",
        json={"job_role_slug": "ai-engineer", "experience_track": "student_fresher"},
        headers=headers,
    )
    assert an_res.status_code == 201
    an = an_res.get_json()
    finding_ids = {f["issue_id"] for f in an["findings"]}
    assert "CONFLICTING_GPA_VALUES" in finding_ids
    assert "OBJECTIVE_SPELLING_ERROR" in finding_ids
    assert "DEMONSTRATED_SKILLS_OMITTED_FROM_SKILLS_SECTION" in finding_ids
    assert an["has_job_match"] is True
    assert 0.0 < an["skill_match_pct"] < 100.0

    ast_ref = client.post(
        f"/api/analyses/{an['analysis_id']}/assistant",
        json={"question": "Explain my GPA consistency and spelling findings."},
        headers=headers,
    )
    assert ast_ref.status_code == 200
    assert len(ast_ref.get_json()["cited_rules"]) >= 1

    pdf_res = client.get(f"/api/analyses/{an['analysis_id']}/export?format=pdf", headers=headers)
    assert pdf_res.status_code == 200
    assert pdf_res.data[:4] == b"%PDF"
