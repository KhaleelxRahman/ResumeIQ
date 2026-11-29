from __future__ import annotations

from dataclasses import dataclass
from types import SimpleNamespace

import pymupdf as fitz

from app.nlp.jd_analyzer import compute_job_match_breakdown, parse_job_description_requirements
from app.nlp.resume_auditor import audit_resume_consistency_and_writing
from app.nlp.skill_matcher import extract_skills_from_sections
from app.parsers.entities import extract_structured_resume_entities
from app.parsers.pdf_parser import parse_pdf_document
from app.parsers.sectioner import segment_resume_sections


@dataclass(frozen=True)
class SyntheticBenchmarkCase:
    case_id: str
    raw_text: str
    expected_skills: frozenset[str]
    forbidden_skills: frozenset[str]
    expected_sections: frozenset[str]
    expect_gpa_conflict: bool
    expect_date_anomaly: bool


BENCHMARK_CASES: list[SyntheticBenchmarkCase] = [
    SyntheticBenchmarkCase(
        case_id="cs_fresher_clean",
        raw_text=(
            "Aarav Sharma\nBengaluru | aarav@example.edu | github.com/aarav\n"
            "SUMMARY\nComputer science student building web and ML systems with Python and React.\n"
            "EDUCATION\nB.Tech in Computer Science, NIT Bengaluru (Aug 2023 - May 2027) | CGPA: 8.9/10\n"
            "TECHNICAL SKILLS\nPython, React, PostgreSQL, Docker, Git\n"
            "PROJECTS\nStudy Planner | React, Python, PostgreSQL\n- Built REST API and automated unit tests.\n"
        ),
        expected_skills=frozenset({"Python", "React", "PostgreSQL", "Docker", "Git", "REST API"}),
        forbidden_skills=frozenset({"C#", "Rust", "Kubernetes", "Golang"}),
        expected_sections=frozenset({"summary", "education", "skills", "projects"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="ai_research_student",
        raw_text=(
            "Meera Iyer\nChennai | meera@example.edu | linkedin.com/in/meera\n"
            "RESEARCH\nPublished workshop paper on RAG pipelines with PyTorch and NLP embeddings.\n"
            "EDUCATION\nB.E. CSE (AI & ML) (Sep 2022 - May 2026) | CGPA: 9.2/10\n"
            "TECHNICAL SKILLS\nPython, PyTorch, NLP, FastAPI, Vector Databases\n"
            "PROJECTS\nDocSearch | FastAPI, PyTorch\n- Implemented semantic search over 12k abstracts.\n"
        ),
        expected_skills=frozenset({"Python", "PyTorch", "NLP", "RAG", "FastAPI", "Vector Databases"}),
        forbidden_skills=frozenset({"Power BI", "Tableau", "Terraform"}),
        expected_sections=frozenset({"research", "education", "skills", "projects"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="dual_cgpa_and_bracket_date",
        raw_text=(
            "Rohan Verma\nrohan@example.edu | Hyderabad\n"
            "SUMMARY\nUndergraduate maintaining CGPA 9.40/10 across core algorithms.\n"
            "EDUCATION\nB.Tech Computer Science | IIIT (May 2023 -APRIL [2027]) | CGPA: 8.85/10\n"
            "TECHNICAL SKILLS\nC++, Python, Data Structures & Algorithms\n"
            "PROJECTS\nGraph Engine | C++\n- Implemented shortest-path heuristics.\n"
        ),
        expected_skills=frozenset({"C++", "Python", "Data Structures & Algorithms"}),
        forbidden_skills=frozenset({"C", "C#", "Java"}),
        expected_sections=frozenset({"summary", "education", "skills", "projects"}),
        expect_gpa_conflict=True,
        expect_date_anomaly=True,
    ),
    SyntheticBenchmarkCase(
        case_id="dotnet_csharp_backend",
        raw_text=(
            "Karthik Nair\nkarthik@example.edu | Kochi\n"
            "EXPERIENCE\nBackend Intern | FinStack (Jun 2025 - Aug 2025)\n- Built C# and .NET microservices backed by SQL Server.\n"
            "EDUCATION\nB.Tech IT (2022 - 2026)\n"
            "SKILLS\nC#, .NET, SQL, Git, Docker\n"
        ),
        expected_skills=frozenset({"C#", ".NET", "SQL", "Git", "Docker"}),
        forbidden_skills=frozenset({"C", "C++", "PyTorch"}),
        expected_sections=frozenset({"experience", "education", "skills"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="data_analyst_intern",
        raw_text=(
            "Neha Kulkarni\nneha@example.edu | Pune\n"
            "INTERNSHIPS\nData Analyst Intern | RetailPulse (Jan 2026 - Apr 2026)\n- Built Power BI dashboards and SQL ETL pipelines.\n"
            "TECHNICAL SKILLS\nPython, Pandas, NumPy, SQL, Power BI, Excel, Statistics\n"
            "EDUCATION\nB.Sc Data Science (2023 - 2026)\n"
        ),
        expected_skills=frozenset({"Python", "Pandas", "NumPy", "SQL", "Power BI", "Excel", "Statistics", "ETL", "Data Visualization"}),
        forbidden_skills=frozenset({"React", "Kubernetes", "C++"}),
        expected_sections=frozenset({"internships", "skills", "education"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="inverted_date_range_case",
        raw_text=(
            "Vikram Das\nvikram@example.edu\n"
            "WORK EXPERIENCE\nJunior Engineer | CloudCore (Sep 2026 - Jan 2025)\n- Automated AWS deployments with Terraform and Linux.\n"
            "SKILLS\nAWS, Terraform, Linux, Docker, CI/CD\n"
            "EDUCATION\nB.Tech ECE (2020 - 2024)\n"
        ),
        expected_skills=frozenset({"AWS", "Terraform", "Linux", "Docker", "CI/CD"}),
        forbidden_skills=frozenset({"Java", "R"}),
        expected_sections=frozenset({"experience", "skills", "education"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=True,
    ),
    SyntheticBenchmarkCase(
        case_id="go_strict_boundary_case",
        raw_text=(
            "Ananya Roy\nananya@example.edu\n"
            "SUMMARY\nFocused on helping teams go faster with reliable APIs; proficient in Golang and PostgreSQL.\n"
            "SKILLS\nGolang, PostgreSQL, Docker, Kubernetes\n"
            "EDUCATION\nB.Tech CS (2022 - 2026)\n"
        ),
        expected_skills=frozenset({"Go", "PostgreSQL", "Docker", "Kubernetes"}),
        forbidden_skills=frozenset({"R", "C"}),
        expected_sections=frozenset({"summary", "skills", "education"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="strict_dsa_prose_guard",
        raw_text=(
            "Siddharth Rao\nsiddharth@example.edu\n"
            "SUMMARY\nInterested in cloud infrastructure and algorithms behind high-throughput storage.\n"
            "TECHNICAL SKILLS\nPython, Linux, AWS, Git\n"
            "PROJECTS\nLog Collector | Python, Linux\n- Designed concurrent log rotation.\n"
        ),
        expected_skills=frozenset({"Python", "Linux", "AWS", "Git"}),
        forbidden_skills=frozenset({"Data Structures & Algorithms", "C", "R"}),
        expected_sections=frozenset({"summary", "skills", "projects"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="fullstack_supabase_mcp",
        raw_text=(
            "Devika Menon\ndevika@example.edu\n"
            "PROJECTS\nAgent Studio | TypeScript, React, Node.js, Supabase, Model Context Protocol\n"
            "- Built MCP tool router and Vercel deployment workflow.\n"
            "TECHNICAL SKILLS\nTypeScript, React, Node.js, PostgreSQL\n"
            "HACKATHONS AND COMPETITIONS\nFirst place at Campus Hack 2026.\n"
        ),
        expected_skills=frozenset({"TypeScript", "React", "Node.js", "Supabase", "Model Context Protocol (MCP)", "PostgreSQL", "Vercel"}),
        forbidden_skills=frozenset({"Java", "Tableau"}),
        expected_sections=frozenset({"projects", "skills", "achievements"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="cloud_security_case",
        raw_text=(
            "Farhan Ali\nfarhan@example.edu\n"
            "CERTIFICATIONS\nAWS Solutions Architect Associate\n"
            "SKILLS\nAWS, IAM, Cybersecurity, Linux, Monitoring, Python\n"
            "EDUCATION\nB.Tech Cybersecurity (2021 - 2025)\n"
        ),
        expected_skills=frozenset({"AWS", "IAM", "Cybersecurity", "Linux", "Monitoring", "Python"}),
        forbidden_skills=frozenset({"React", "Plotly"}),
        expected_sections=frozenset({"certifications", "skills", "education"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="django_graphql_case",
        raw_text=(
            "Priya Nair\npriya@example.edu\n"
            "EXPERIENCE\nSoftware Intern | WebForge (May 2025 - Jul 2025)\n- Built GraphQL resolvers in Django with Redis caching.\n"
            "SKILLS\nPython, Django, GraphQL, Redis, MySQL\n"
            "LANGUAGES\nEnglish, Hindi\n"
        ),
        expected_skills=frozenset({"Python", "Django", "GraphQL", "Redis", "MySQL"}),
        forbidden_skills=frozenset({"C#", "Power BI"}),
        expected_sections=frozenset({"experience", "skills", "languages"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
    SyntheticBenchmarkCase(
        case_id="r_and_plotly_analytics",
        raw_text=(
            "Ishaan Gupta\nishaan@example.edu\n"
            "PROJECTS\nA/B Conversion Explorer | Python, Plotly, Jupyter, A/B Testing, RStudio\n"
            "- Evaluated hypothesis tests over experiment cohorts.\n"
            "SKILLS\nPython, R, Plotly, Jupyter, A/B Testing, Statistics\n"
        ),
        expected_skills=frozenset({"Python", "R", "Plotly", "Jupyter", "A/B Testing", "Statistics"}),
        forbidden_skills=frozenset({"Docker", "Terraform"}),
        expected_sections=frozenset({"projects", "skills"}),
        expect_gpa_conflict=False,
        expect_date_anomaly=False,
    ),
]


def test_benchmark_precision_recall_f1_section_and_anomaly_accuracy():
    tp = 0
    fp = 0
    fn = 0
    section_hits = 0
    section_total = 0
    gpa_tp = 0
    gpa_fp = 0
    gpa_expected_total = 0
    date_tp = 0
    date_fp = 0
    date_expected_total = 0

    for case in BENCHMARK_CASES:
        sections = segment_resume_sections(case.raw_text)
        bundle = extract_structured_resume_entities(
            raw_text=case.raw_text,
            sections=sections,
            base_warnings=[],
        )
        sec_tuples = [(s.section_type, s.content_text) for s in sections]
        ev = extract_skills_from_sections(sec_tuples)
        predicted_skills = {det.display_name for det in ev.values()}

        tp += len(predicted_skills & case.expected_skills)
        fp += len(predicted_skills & case.forbidden_skills)
        fn += len(case.expected_skills - predicted_skills)

        predicted_sections = {s.section_type for s in sections}
        section_hits += len(predicted_sections & case.expected_sections)
        section_total += len(case.expected_sections)

        audit = audit_resume_consistency_and_writing(
            raw_text=case.raw_text,
            sections=sections,
            structured_payload=dict(bundle.structured_payload),
            parse_warnings=[],
            contact_flags=bundle.contact_flags,
        )
        finding_ids = {f.issue_id for f in audit.findings}

        has_gpa = "CONFLICTING_GPA_VALUES" in finding_ids
        if case.expect_gpa_conflict:
            gpa_expected_total += 1
            if has_gpa:
                gpa_tp += 1
        elif has_gpa:
            gpa_fp += 1

        has_date = bool(finding_ids & {"INVERTED_DATE_RANGE", "BRACKETED_DATE_FORMAT", "INCONSISTENT_DATE_FORMATTING"})
        if case.expect_date_anomaly:
            date_expected_total += 1
            if has_date:
                date_tp += 1
        elif has_date:
            date_fp += 1

    precision = tp / max(1, tp + fp)
    recall = tp / max(1, tp + fn)
    f1 = (2 * precision * recall) / max(1e-9, precision + recall)
    section_accuracy = section_hits / max(1, section_total)

    assert precision >= 0.95
    assert recall >= 0.95
    assert f1 >= 0.95
    assert section_accuracy >= 0.95
    assert gpa_tp == gpa_expected_total and gpa_fp == 0
    assert date_tp == date_expected_total and date_fp == 0


def test_confidence_calibration_monotonicity_and_reproducibility(tmp_path):
    # 1. Clean single-column PDF
    clean_pdf = tmp_path / "clean.pdf"
    doc = fitz.open()
    p = doc.new_page()
    p.insert_text((50, 60), "Rohan Synthetic\nrohan@example.edu | +91 9876543210 | Bengaluru\n", fontsize=11)
    p.insert_text((50, 95), "SUMMARY\nComputer science graduate student building backend APIs with Python.\n", fontsize=10)
    p.insert_text((50, 140), "EDUCATION\nB.Tech Computer Science, NIT Bengaluru (2022 - 2026) | CGPA: 8.8/10\n", fontsize=10)
    p.insert_text((50, 185), "TECHNICAL SKILLS\nPython, Flask, PostgreSQL, Docker, Git\n", fontsize=10)
    p.insert_text((50, 230), "PROJECTS\nAPI Monitor | Python, Flask, PostgreSQL\n- Built deterministic health tracker with automated test coverage across twenty endpoints and clean reports.\n", fontsize=10)
    doc.save(clean_pdf)
    doc.close()

    # 2. Multi-column PDF
    multi_pdf = tmp_path / "multi.pdf"
    doc = fitz.open()
    p = doc.new_page()
    p.insert_text((45, 70), "SKILLS\nPython\nSQL\nDocker\nGit\nFlask", fontsize=10)
    p.insert_text((320, 70), "EXPERIENCE\nBackend Intern at Acme\nBuilt REST services and dashboards.", fontsize=10)
    doc.save(multi_pdf)
    doc.close()

    # 3. Corrupted / hidden-text PDF (1pt text + white text)
    corrupt_pdf = tmp_path / "corrupt.pdf"
    doc = fitz.open()
    p = doc.new_page()
    p.insert_text((50, 70), "Student Name\nSKILLS\nPython\ufffd\ufffd", fontsize=10)
    p.insert_text((50, 110), "hidden stuffing kubernetes docker aws", fontsize=2.0)
    p.insert_text((50, 130), "white text stuffing", fontsize=10, color=(1, 1, 1))
    doc.save(corrupt_pdf)
    doc.close()

    def _run_pdf(path):
        parsed = parse_pdf_document(path)
        secs = segment_resume_sections(parsed.raw_text)
        ent = extract_structured_resume_entities(
            raw_text=parsed.raw_text,
            sections=secs,
            base_warnings=parsed.warnings,
            layout_penalty=parsed.layout_penalty,
            extracted_links=parsed.extracted_links,
            replacement_char_count=parsed.replacement_char_count,
            pua_char_count=parsed.pua_char_count,
            hidden_text_spans=parsed.hidden_text_spans,
        )
        return parsed, ent

    _, clean_ent_1 = _run_pdf(clean_pdf)
    _, clean_ent_2 = _run_pdf(clean_pdf)
    _, multi_ent = _run_pdf(multi_pdf)
    corrupt_parsed, corrupt_ent = _run_pdf(corrupt_pdf)

    # Reproducibility
    assert clean_ent_1.extraction_confidence == clean_ent_2.extraction_confidence
    assert clean_ent_1.confidence_signals == clean_ent_2.confidence_signals

    # Never auto-1.0, monotonic ordering
    assert 0.85 <= clean_ent_1.extraction_confidence < 1.0
    assert clean_ent_1.extraction_confidence > multi_ent.extraction_confidence
    assert clean_ent_1.extraction_confidence > corrupt_ent.extraction_confidence
    assert len(corrupt_parsed.hidden_text_spans) >= 2

    # Direct encoding-corruption calibration check
    clean_parsed, _ = _run_pdf(clean_pdf)
    clean_secs = segment_resume_sections(clean_parsed.raw_text)
    encoded_corrupt_ent = extract_structured_resume_entities(
        raw_text=clean_parsed.raw_text,
        sections=clean_secs,
        base_warnings=[],
        layout_penalty=0.0,
        extracted_links=clean_parsed.extracted_links,
        replacement_char_count=3,
        pua_char_count=12,
        hidden_text_spans=[],
    )
    assert encoded_corrupt_ent.extraction_confidence < clean_ent_1.extraction_confidence
    assert encoded_corrupt_ent.confidence_signals["encoding_health"] < clean_ent_1.confidence_signals["encoding_health"]
    assert clean_ent_1.confidence_signals["field_consistency"] > corrupt_ent.confidence_signals["field_consistency"]


def test_jd_mandatory_vs_preferred_benchmark_accuracy():
    jd = (
        "Required Qualifications:\n"
        "- 2+ years of backend software development experience\n"
        "- Mandatory: Python, PostgreSQL, Docker\n"
        "Preferred / Nice to Have:\n"
        "- Kubernetes, GraphQL\n"
    )
    parsed_jd = parse_job_description_requirements(jd)
    assert parsed_jd.required_experience_years == 2
    by_key = {r["canonical_key"]: r["requirement_level"] for r in parsed_jd.requirements}
    assert by_key["python"] == "mandatory"
    assert by_key["postgresql"] == "mandatory"
    assert by_key["docker"] == "mandatory"
    assert by_key["kubernetes"] == "preferred"
    assert by_key["graphql"] == "preferred"

    matches = [
        SimpleNamespace(skill_name="Python", requirement_level="mandatory", match_status="matched"),
        SimpleNamespace(skill_name="PostgreSQL", requirement_level="mandatory", match_status="matched"),
        SimpleNamespace(skill_name="Docker", requirement_level="mandatory", match_status="missing"),
        SimpleNamespace(skill_name="Kubernetes", requirement_level="preferred", match_status="missing"),
        SimpleNamespace(skill_name="GraphQL", requirement_level="preferred", match_status="matched"),
    ]
    bd = compute_job_match_breakdown(
        matches,
        experience_track="student_fresher",
        sections=[],
        required_experience_years=parsed_jd.required_experience_years,
        education_requirements=parsed_jd.education_requirements,
    )
    assert bd["mandatory_eligibility_status"] == "PARTIAL_GAPS"
    assert bd["mandatory_skill_gaps"] == ["Docker"]
    assert bd["experience_gap_note"] is not None
