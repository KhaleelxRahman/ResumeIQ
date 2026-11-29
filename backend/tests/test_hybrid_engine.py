from __future__ import annotations

import io

import pymupdf as fitz

from app.nlp.hybrid_semantic import evaluate_hybrid_semantic_context


def _create_workspace_headers(client) -> dict[str, str]:
    resp = client.post("/api/workspaces/session", headers={"X-Requested-With": "ResumeIQ-SPA"})
    assert resp.status_code == 201
    return {
        "X-Workspace-Token": resp.get_json()["token"],
        "X-Requested-With": "ResumeIQ-SPA",
    }


def test_hybrid_semantic_fallback_without_hf_weights():
    report = evaluate_hybrid_semantic_context(
        raw_text="SUMMARY\nBuilt Python FastAPI microservices and PostgreSQL pipelines on Docker.",
        sections=[],
        experience_track="student_fresher",
        target_text="Backend Engineer requiring Python, FastAPI, PostgreSQL, and Docker.",
        enable_hf_embeddings=True,
    )
    assert report.hf_requested is True
    assert report.hf_available is False
    assert report.semantic_mode == "deterministic_tfidf_cosine_fallback"
    assert report.semantic_similarity_pct is not None and report.semantic_similarity_pct > 25.0


def test_six_tracks_eight_independent_scores_and_six_severities(client, tmp_path):
    headers = _create_workspace_headers(client)

    pdf_path = tmp_path / "hybrid_track_case.pdf"
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((45, 55), "Kavya Rao\nkavya@example.edu | github.com/kavyarao\n", fontsize=11)
    page.insert_text(
        (45, 85),
        "SUMMARY\nGraduate researcher maintaining CGPA 9.10/10 working on NLP and PyTorch.\n",
        fontsize=10,
    )
    page.insert_text(
        (45, 118),
        "RESEARCH\nPublished workshop paper on Transformers using PyTorch and Scikit-learn.\n",
        fontsize=10,
    )
    page.insert_text(
        (45, 152),
        "PROJECTS\nRAG Bench | Python, PyTorch\n- I built a parser tool.\n- Worked on various tasks.\n- Tested query output.\n",
        fontsize=10,
    )
    page.insert_text(
        (45, 210),
        "TECHNICAL SKILLS\nPython, PyTorch, NLP, Scikit-learn, Git\n",
        fontsize=10,
    )
    page.insert_text(
        (45, 244),
        "EDUCATION\nM.Tech CSE, IIIT (2024 - 2026) | CGPA: 8.60/10\n",
        fontsize=10,
    )
    doc.save(pdf_path)
    doc.close()

    with open(pdf_path, "rb") as fh:
        up = client.post(
            "/api/resumes/upload",
            data={"file": (io.BytesIO(fh.read()), "hybrid_track_case.pdf")},
            headers=headers,
            content_type="multipart/form-data",
        )
    assert up.status_code == 201
    up_json = up.get_json()
    rid = up_json["id"]
    vid = up_json["version"]["version_id"]

    for track in ["student_fresher", "internship", "research", "career_change", "junior", "mid"]:
        res = client.post(
            f"/api/resumes/{rid}/versions/{vid}/analyze",
            json={"job_role_slug": "ai-engineer", "experience_track": track},
            headers=headers,
        )
        assert res.status_code == 201
        an = res.get_json()
        assert an["experience_track"] == track
        assert an["engine_version"] == "ResumeIQ-Hybrid-2.1"

        ind = an["independent_scores"]
        assert ind is not None
        assert set(ind.keys()) == {
            "quality_score",
            "ats_compatibility_score",
            "job_match_score",
            "technical_skills_score",
            "experience_relevance_score",
            "education_relevance_score",
            "extraction_confidence_pct",
            "structure_validation_score",
        }
        hm = an["hybrid_metadata"]
        assert hm is not None
        assert hm["semantic_similarity_pct"] is not None

        if track == "research":
            severities = {f["severity"] for f in an["findings"]}
            # Conflicting GPA -> critical, first-person/weak verb -> low, unquantified -> suggestion, standard headings -> positive
            assert "critical" in severities
            assert "low" in severities
            assert "suggestion" in severities
            assert "positive" in severities
            # Verify location_detail and improved_example exist on findings
            assert any(f.get("location_detail") for f in an["findings"])
            assert any(f.get("improved_example") for f in an["findings"])
        if track == "mid":
            assert any(f["issue_id"] == "MISSING_CORE_SECTIONS_FOR_TRACK" for f in an["findings"])

    # Verify PDF export renders 8-dimension profile cleanly
    an_id = res.get_json()["analysis_id"]
    pdf_resp = client.get(f"/api/analyses/{an_id}/export?format=pdf", headers=headers)
    assert pdf_resp.status_code == 200
    assert pdf_resp.data[:4] == b"%PDF"
