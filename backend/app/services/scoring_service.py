from __future__ import annotations

from typing import Any
from uuid import UUID, uuid4

from flask import current_app, has_app_context
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.auth_workspace import ApiError, assert_workspace_ownership
from app.models.entities import (
    Analysis,
    AnalysisSkillMatch,
    JobDescription,
    JobRole,
    Recommendation,
    Resume,
    ResumeVersion,
    Workspace,
)
from app.nlp.ats_rules_kb import get_rule_set_version
from app.nlp.hybrid_semantic import evaluate_hybrid_semantic_context
from app.nlp.jd_analyzer import compute_job_match_breakdown, parse_job_description_requirements
from app.nlp.resume_auditor import ResumeAuditReport, audit_resume_consistency_and_writing
from app.nlp.skill_matcher import (
    evaluate_role_skills,
    extract_skills_from_sections,
    resolve_skill_requirement,
)
from app.parsers.detector import sanitize_display_filename
from app.parsers.entities import classify_confidence_status
from app.reports.analysis_pdf_exporter import render_analysis_pdf
from app.schemas.contracts import (
    AnalysisDetailDTO,
    AnalysisSummaryDTO,
    AtsBreakdownDTO,
    CategoryScoreDTO,
    HybridIntelligenceMetadataDTO,
    IndependentScoresDTO,
    JobMatchBreakdownDTO,
    QualityBreakdownDTO,
    RecommendationDTO,
    SkillEvidenceSummaryDTO,
    SkillMatchEvaluationDTO,
    StructureBreakdownDTO,
    ValidationFindingDTO,
)


def _snippet(text: str, max_len: int = 160) -> str:
    cleaned = " ".join((text or "").split())
    if len(cleaned) <= max_len:
        return cleaned
    return cleaned[: max_len - 3].rstrip() + "..."


def _evaluate_structure_score(
    sections: list[Any],
    experience_track: str = "student_fresher",
) -> CategoryScoreDTO:
    max_score = 20
    score = 0
    deductions: list[str] = []
    strengths: list[str] = []

    section_types = {s.section_type.lower() for s in sections}

    if any(st in section_types for st in {"summary", "objective"}):
        score += 4
        strengths.append("Professional summary or objective section is present.")
    else:
        deductions.append("Missing professional summary or objective section (-4 pts).")

    has_formal_exp = any(st in section_types for st in {"experience", "internships", "research"})
    project_text_len = sum(
        len((s.content_text or "").strip())
        for s in sections
        if s.section_type.lower() == "projects"
    )
    has_student_project_reallocation = (
        experience_track in {"student_fresher", "internship", "career_change"}
        and project_text_len >= 120
        and any(st in section_types for st in {"achievements", "certifications"})
    )

    if has_formal_exp:
        score += 5
        strengths.append("Experience, internship, or research section is included.")
    elif has_student_project_reallocation:
        score += 5
        if experience_track == "student_fresher":
            strengths.append(
                "Student fairness applied: practical project depth and hackathons/certifications reallocated in place of formal corporate experience."
            )
        else:
            strengths.append(
                "Track fairness applied: practical project depth and certifications/achievements reallocated fairly for your track."
            )
    else:
        deductions.append("Missing experience, internship, or research section (-5 pts).")

    if "education" in section_types:
        score += 4
        strengths.append("Education background section is clearly structured.")
    else:
        deductions.append("Missing education section (-4 pts).")

    if "skills" in section_types:
        score += 4
        strengths.append("Dedicated technical skills section is present.")
    else:
        deductions.append("Missing dedicated skills section (-4 pts).")

    if "projects" in section_types:
        score += 3
        strengths.append("Projects section highlights practical technical work.")
    else:
        deductions.append("Consider adding a Projects section to showcase student or fresher work (-3 pts).")

    score = max(0, min(max_score, score))
    return CategoryScoreDTO(score=score, max_score=max_score, deductions=deductions, strengths=strengths)


def _compute_resume_structure_score(
    version: ResumeVersion,
    sections: list[Any],
    experience_track: str,
    audit_findings: list[Any],
) -> tuple[int, StructureBreakdownDTO]:
    """
    Independent 0-100 Resume Structure Score adapting fairly for student/fresher/
    internship/research/career-change tracks while reflecting objective formatting
    and date/syntax defects.
    """
    sec_types = {str(s.section_type).lower() for s in sections}
    recognized = sorted(st for st in sec_types if st not in {"header_contact", "other"})

    core_expected = ["summary", "education", "skills", "projects"]
    if experience_track in {"junior", "mid"}:
        core_expected.append("experience")

    missing_core = [c for c in core_expected if c not in sec_types]
    if experience_track in {"student_fresher", "internship", "career_change"} and not sec_types.intersection({"internships", "experience", "research"}):
        missing_core.append("internships/experience")
    elif experience_track == "research" and "research" not in sec_types:
        missing_core.append("research")

    # 1. Heading clarity (0-35)
    word_count = max(1, int(version.word_count or 0))
    other_words = sum(len((s.content_text or "").split()) for s in sections if str(s.section_type).lower() == "other")
    other_ratio = other_words / word_count
    warning_codes = {str(w.get("code") or "") for w in (version.parse_warnings_json or []) if isinstance(w, dict)}
    heading_score = 35
    if other_ratio > 0.15:
        heading_score -= min(18, int(round(other_ratio * 40)))
    if warning_codes.intersection({"MULTI_COLUMN_LAYOUT", "TWO_COLUMN_LAYOUT"}):
        heading_score -= 8
    elif "TABLE_LAYOUT_DETECTED" in warning_codes:
        heading_score -= 4
    heading_score = max(5, min(35, heading_score))

    # 2. Section completeness (0-40)
    sec_points = 0
    if any(st in sec_types for st in {"summary", "objective"}):
        sec_points += 8
    if "education" in sec_types:
        sec_points += 9
    if "skills" in sec_types:
        sec_points += 9
    if "projects" in sec_types:
        sec_points += 8
    if sec_types.intersection({"experience", "internships", "research"}):
        sec_points += 6
    sec_points = max(0, min(40, sec_points))

    # 3. Chronology, consistency & length (0-25)
    chrono_score = 25
    if version.word_count < 140:
        chrono_score -= 8
    elif version.word_count > 1050:
        chrono_score -= 5
    finding_ids = {getattr(f, "issue_id", "") for f in audit_findings}
    if "INVERTED_DATE_RANGE" in finding_ids:
        chrono_score -= 6
    if "CONFLICTING_GPA_VALUES" in finding_ids:
        chrono_score -= 5
    if "BRACKETED_DATE_FORMAT" in finding_ids or "INCONSISTENT_DATE_FORMATTING" in finding_ids:
        chrono_score -= 3
    if "UNMATCHED_BRACKET_SYNTAX" in finding_ids or "ORPHAN_PUNCTUATION_LINE" in finding_ids:
        chrono_score -= 3
    chrono_score = max(0, min(25, chrono_score))

    total = max(0, min(100, heading_score + sec_points + chrono_score))
    notes = [
        f"Recognized sections ({len(recognized)}): {', '.join(recognized) or 'none'}.",
        f"Experience track calibration: {experience_track.replace('_', ' ')} (projects and research credited fairly).",
    ]
    if missing_core:
        notes.append(f"Recommended sections not present: {', '.join(missing_core)}.")
    return total, StructureBreakdownDTO(
        recognized_sections=recognized,
        missing_core_sections=missing_core,
        heading_clarity_score=heading_score,
        section_completeness_score=sec_points,
        chronology_and_length_score=chrono_score,
        notes=notes,
    )


def _evaluate_skills_score(sections: list[Any]) -> tuple[CategoryScoreDTO, list[str]]:
    max_score = 20
    score = 0
    deductions: list[str] = []
    strengths: list[str] = []

    sec_tuples = [(s.section_type, s.content_text) for s in sections]
    detected = extract_skills_from_sections(sec_tuples)
    skill_names = [hit.display_name for hit in detected.values()]
    skill_count = len(detected)

    if skill_count >= 10:
        score = 20
        strengths.append(f"Comprehensive skill set detected ({skill_count} recognized canonical skills).")
    elif skill_count >= 6:
        score = 15
        strengths.append(f"Good skill coverage detected ({skill_count} recognized skills).")
    elif skill_count >= 3:
        score = 10
        deductions.append(
            f"Moderate recognized skill count ({skill_count}); listing more relevant tools and frameworks improves matching (-10 pts)."
        )
    elif skill_count > 0:
        score = 5
        deductions.append(
            f"Few recognized skills detected ({skill_count}); list core languages, frameworks, and tools explicitly (-15 pts)."
        )
    else:
        score = 0
        deductions.append("No recognized skills found in resume sections (-20 pts).")

    score = max(0, min(max_score, score))
    return CategoryScoreDTO(score=score, max_score=max_score, deductions=deductions, strengths=strengths), skill_names


def _evaluate_education_score(raw_text: str, sections: list[Any]) -> CategoryScoreDTO:
    max_score = 15
    score = 0
    deductions: list[str] = []
    strengths: list[str] = []

    edu_sections = [s for s in sections if s.section_type == "education"]
    edu_text = " ".join([s.content_text for s in edu_sections]).lower()
    if not edu_text:
        edu_text = raw_text.lower()

    has_degree = any(
        term in edu_text
        for term in {"bachelor", "master", "b.tech", "b.e", "m.tech", "bsc", "msc", "bca", "mca", "phd", "degree", "diploma", "b.s.", "m.s."}
    )
    has_institution = any(
        term in edu_text for term in {"university", "college", "institute", "school", "academy", "polytechnic"}
    )
    has_year = any(term in edu_text for term in {"202", "201", "200", "expected", "present"})

    if not edu_sections and not (has_degree or has_institution):
        score = 0
        deductions.append("No education details or academic section found (-15 pts).")
    elif has_degree and has_institution and has_year:
        score = 15
        strengths.append("Education section clearly specifies degree, academic institution, and graduation timeframe.")
    elif has_degree or has_institution:
        score = 10
        missing_parts = []
        if not has_degree:
            missing_parts.append("degree title")
        if not has_institution:
            missing_parts.append("institution name")
        if not has_year:
            missing_parts.append("graduation year")
        deductions.append(
            f"Education details are partially complete; clarify {', '.join(missing_parts) or 'academic timeline'} (-5 pts)."
        )
    else:
        score = 5
        deductions.append("Education section lacks recognizable degree, institution, or timeframe (-10 pts).")

    score = max(0, min(max_score, score))
    return CategoryScoreDTO(score=score, max_score=max_score, deductions=deductions, strengths=strengths)


def _evaluate_projects_score(sections: list[Any]) -> CategoryScoreDTO:
    max_score = 15
    score = 0
    deductions: list[str] = []
    strengths: list[str] = []

    proj_sections = [s for s in sections if s.section_type == "projects"]
    proj_text = " ".join([s.content_text for s in proj_sections]).strip()
    has_metrics = any(ch.isdigit() for ch in proj_text)

    if proj_sections and len(proj_text) > 120 and has_metrics:
        score = 15
        strengths.append("Robust projects section with detailed descriptions and measurable scope.")
    elif proj_sections and len(proj_text) > 120:
        score = 12
        deductions.append("Projects section describes work clearly; adding measurable scope or outcomes where available would strengthen impact (-3 pts).")
    elif proj_sections:
        score = 9
        deductions.append("Projects section is brief; expand with technologies used, your contribution, and observable outcomes (-6 pts).")
    else:
        score = 0
        deductions.append("No dedicated projects section found; student and fresher resumes benefit greatly from showcasing technical projects (-15 pts).")

    score = max(0, min(max_score, score))
    return CategoryScoreDTO(score=score, max_score=max_score, deductions=deductions, strengths=strengths)


def _evaluate_contact_score(version: ResumeVersion) -> CategoryScoreDTO:
    max_score = 10
    score = 0
    deductions: list[str] = []
    strengths: list[str] = []

    flags = version.contact_flags_json or {}
    payload = version.structured_payload_json or {}
    has_email = bool(flags.get("has_email", False))
    has_phone = bool(flags.get("has_phone", False))
    has_linkedin = bool(flags.get("has_linkedin", False))
    has_github = bool(flags.get("has_github", False))
    has_location = bool(flags.get("has_location", False) or payload.get("has_location", False))

    if has_email:
        score += 4
        strengths.append("Valid email address detected.")
    else:
        deductions.append("Missing or unparseable email address (-4 pts).")

    if has_phone:
        score += 2
        strengths.append("Contact phone number detected.")
    else:
        deductions.append("Missing contact phone number (-2 pts).")

    if has_linkedin or has_github:
        score += 2
        strengths.append("Professional profile link (LinkedIn or GitHub) detected.")
    else:
        deductions.append("Missing LinkedIn or GitHub profile link (-2 pts).")

    if has_location:
        score += 2
        strengths.append("Candidate location detected.")
    else:
        deductions.append("Missing city/location indicator (-2 pts).")

    score = max(0, min(max_score, score))
    return CategoryScoreDTO(score=score, max_score=max_score, deductions=deductions, strengths=strengths)


def _evaluate_completeness_score(
    version: ResumeVersion,
    sections: list[Any],
    audit_report: ResumeAuditReport | None = None,
) -> CategoryScoreDTO:
    max_score = 20
    score = 20
    deductions: list[str] = []
    strengths: list[str] = []

    word_count = version.word_count
    if word_count < 150:
        score -= 8
        deductions.append(f"Resume is brief ({word_count} words); aim for 250–650 words for thorough coverage (-8 pts).")
    elif word_count > 1000:
        score -= 5
        deductions.append(f"Resume is lengthy ({word_count} words); consider tightening to 1–2 pages (-5 pts).")
    else:
        strengths.append(f"Balanced word count length ({word_count} words).")

    all_text = " ".join([s.content_text for s in sections]).lower()
    action_verbs = {
        "built",
        "developed",
        "engineered",
        "designed",
        "implemented",
        "optimized",
        "led",
        "created",
        "analyzed",
        "deployed",
        "tested",
        "collaborated",
        "automated",
        "configured",
        "researched",
        "architected",
    }
    found_verbs = sorted(v for v in action_verbs if v in all_text)
    if len(found_verbs) >= 4:
        strengths.append(f"Strong action verbs used ({len(found_verbs)} detected).")
    else:
        score -= 6
        deductions.append(
            f"Limited action verbs detected ({len(found_verbs)}); begin project and experience bullets with clear verbs like Built, Engineered, Analyzed, or Deployed (-6 pts)."
        )

    has_experience_or_cert = any(
        s.section_type.lower() in {"experience", "internships", "certifications", "achievements", "research"}
        for s in sections
    )
    if has_experience_or_cert:
        strengths.append("Includes practical experience, internships, research, certifications, or achievements.")
    else:
        score -= 4
        deductions.append("No experience, internship, research, certification, or achievement section detected (-4 pts).")

    if audit_report is not None:
        critical_or_high = [f for f in audit_report.findings if f.issue_id in {"CONFLICTING_GPA_VALUES", "HIDDEN_TEXT_DETECTED", "OBJECTIVE_SPELLING_ERROR"}]
        for f in critical_or_high[:2]:
            penalty = 3 if f.severity == "critical" else 2
            score -= penalty
            deductions.append(f"{f.finding_label} (-{penalty} pts).")

    score = max(0, min(max_score, score))
    return CategoryScoreDTO(score=score, max_score=max_score, deductions=deductions, strengths=strengths)


def _calculate_ats_breakdown(version: ResumeVersion, sections: list[Any]) -> AtsBreakdownDTO:
    confidence = float(version.extraction_confidence)
    warnings = version.parse_warnings_json or []
    warning_codes = {w.get("code") for w in warnings if isinstance(w, dict)}
    is_multi_col = bool(warning_codes.intersection({"MULTI_COLUMN_LAYOUT", "TWO_COLUMN_LAYOUT"}))
    is_table_layout = "TABLE_LAYOUT_DETECTED" in warning_codes

    parseability = int(round(confidence * 30))
    if is_multi_col:
        parseability = max(8, parseability - 8)
    elif is_table_layout:
        parseability = max(8, parseability - 3)

    sec_types = {s.section_type.lower() for s in sections}
    standard_count = len(sec_types.intersection({"summary", "education", "skills", "projects", "experience", "internships"}))
    headings_score = int(round((min(5, standard_count) / 5.0) * 20))

    sec_tuples = [(s.section_type, s.content_text) for s in sections]
    detected_skills = extract_skills_from_sections(sec_tuples)
    skill_density_score = int(round(min(35, (len(detected_skills) / 12.0) * 35)))

    readability_score = 15
    if version.word_count < 120 or version.word_count > 1100:
        readability_score = 10

    notes = [
        f"Parseability index: {int(round(confidence * 100))}% clean text extraction.",
        f"Standard section headings recognized: {standard_count}/5.",
        f"Recognized canonical skill density: {len(detected_skills)} skills.",
        "Note: ATS Compatibility is a deterministic simulation estimate, not an employer ATS guarantee.",
    ]
    if is_multi_col:
        notes.append("Layout notice: Multi-column layout detected; single-column templates improve ATS reading order.")
    if is_table_layout:
        notes.append("Layout notice: Word table layout detected; plain paragraph sections improve legacy ATS compatibility.")

    return AtsBreakdownDTO(
        parseability_score=parseability,
        headings_score=headings_score,
        skill_density_score=skill_density_score,
        readability_score=readability_score,
        notes=notes,
    )


def _generate_recommendations(
    quality: QualityBreakdownDTO,
    ats_breakdown: AtsBreakdownDTO,
    skill_evals: list[Any],
    detected_skill_names: list[str],
    version: ResumeVersion,
    sections: list[Any],
    audit_report: ResumeAuditReport | None = None,
) -> list[RecommendationDTO]:
    """
    Generate deterministic, evidence-backed recommendations strictly grounded in
    supplied resume sections, deductions, ATS notes, and Phase 8 skill evaluations.
    Never invents candidate metrics, degrees, projects, or employers.
    """
    recs: list[RecommendationDTO] = []
    sec_by_type: dict[str, list[Any]] = {}
    for s in sections:
        sec_by_type.setdefault(s.section_type.lower(), []).append(s)

    skills_preview = ", ".join(detected_skill_names[:5]) if detected_skill_names else "[Your Core Technical Skills]"

    # 1. Missing keywords & skill gaps (Phase 8 traceability)
    missing_mandatory = [s for s in skill_evals if s.requirement_level == "mandatory" and s.match_status == "missing"]
    missing_preferred = [s for s in skill_evals if s.requirement_level != "mandatory" and s.match_status == "missing"]
    synonym_matches = [s for s in skill_evals if s.match_status == "synonym_matched"]

    if missing_mandatory:
        names = ", ".join(m.skill_name for m in missing_mandatory[:6])
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="high",
                category="Missing Keywords & Skill Gaps",
                issue=f"Required keywords not found in resume text: {names}.",
                evidence=f"Evaluated {len(skill_evals)} target requirements against {len(sections)} resume sections; {len(missing_mandatory)} mandatory keyword(s) were absent from extracted text.",
                why_it_matters="Keyword filters scan for exact requirement terms. Absence in resume text does not prove lack of skill, but unlisted skills cannot be matched.",
                suggested_improvement=f"If you have hands-on experience with {names}, add them explicitly in your Technical Skills section and in the project or experience bullets where you used them.",
                example_rewrite=f"Technical Skills: {', '.join(detected_skill_names[:3] + [m.skill_name for m in missing_mandatory[:3]])} (list only skills you actually used).",
            )
        )

    if synonym_matches:
        syn_names = ", ".join(s.skill_name for s in synonym_matches[:4])
        first_ev = synonym_matches[0]
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="medium",
                category="Keyword Alignment",
                issue=f"Related technologies found, but exact keywords ({syn_names}) were not explicit.",
                evidence=f"{first_ev.status_note} Source snippet ({first_ev.evidence_section}): \"{first_ev.evidence_snippet or ''}\"",
                why_it_matters="Some ATS parsers check literal terms without inferring parent concepts (for example, PostgreSQL without SQL).",
                suggested_improvement=f"Where accurate to your actual work, mention {syn_names} explicitly alongside the related tool.",
                example_rewrite=f"Example alignment: \"{first_ev.evidence_snippet or first_ev.skill_name}\" — explicitly name {first_ev.skill_name} if used directly.",
            )
        )

    if missing_preferred and not missing_mandatory:
        pref_names = ", ".join(m.skill_name for m in missing_preferred[:5])
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="low",
                category="Preferred Skill Gaps",
                issue=f"Preferred keywords not found in resume text: {pref_names}.",
                evidence=f"All mandatory criteria matched; {len(missing_preferred)} preferred keyword(s) were not found in extracted resume text.",
                why_it_matters="Including genuine experience with preferred tools can differentiate student applications during technical screening.",
                suggested_improvement=f"If you have coursework or project experience with {pref_names}, surface those keywords clearly. Absence in text does not mean you lack these skills.",
                example_rewrite=None,
            )
        )

    # 2. Professional Summary
    summary_secs = sec_by_type.get("summary", []) + sec_by_type.get("objective", [])
    if not summary_secs:
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="high",
                category="Professional Summary",
                issue="Professional summary or objective section is missing.",
                evidence=f"Parsed sections ({', '.join(sorted(sec_by_type.keys())) or 'none'}) do not contain a summary or objective heading.",
                why_it_matters="A concise summary at the top gives recruiters and ATS scanners immediate context on your academic track and technical focus.",
                suggested_improvement="Add a 2–3 sentence Professional Summary stating your actual degree program, core skills, and target role.",
                example_rewrite=f"[Degree & Year] student with practical experience in {skills_preview}, seeking [Target Role/Internship].",
            )
        )
    elif len(" ".join(s.content_text for s in summary_secs).split()) < 18:
        cur_sum = _snippet(summary_secs[0].content_text, 120)
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="low",
                category="Professional Summary",
                issue="Professional summary is very brief and can clarify your technical focus.",
                evidence=f"Current summary text: \"{cur_sum}\"",
                why_it_matters="Summaries under ~20 words often omit key skills and academic timeline details.",
                suggested_improvement="Expand your summary to 2–3 concise sentences naming your degree, key technologies from your skills list, and the type of role you are targeting.",
                example_rewrite=f"{cur_sum} Focused on {skills_preview} across academic and personal projects.",
            )
        )

    # 3. Contact Information
    if quality.contact.deductions:
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="high" if quality.contact.score <= 6 else "medium",
                category="Contact Information",
                issue="Contact details are missing recommended recruiter links or fields.",
                evidence="; ".join(quality.contact.deductions),
                why_it_matters="Recruiters and automated parsers need reliable email, phone, location, and GitHub/LinkedIn links to contact you and verify technical work.",
                suggested_improvement="Place your email, phone number, city/region, and clickable GitHub or LinkedIn URLs in a clean single-line header.",
                example_rewrite="[Your Full Name] · [City, State] · [your.email@domain.edu] · [github.com/yourhandle] · [linkedin.com/in/yourprofile]",
            )
        )

    # 4. Technical Skills section
    if "skills" not in sec_by_type or quality.skills.score < 15:
        ev = (
            f"Skills score {quality.skills.score}/{quality.skills.max_score} ({len(detected_skill_names)} canonical skills detected)."
            if "skills" in sec_by_type
            else "No dedicated Skills section heading was found in the parsed resume."
        )
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="high",
                category="Technical Skills",
                issue="Technical skills section is missing or has low recognized keyword coverage.",
                evidence=ev,
                why_it_matters="ATS indexers rely on clearly grouped skill lists rather than inferring tools buried inside long paragraphs.",
                suggested_improvement="Create a dedicated Technical Skills section organized by category (Languages, Frameworks, Databases, Tools) containing only skills you have used.",
                example_rewrite=f"Technical Skills\n- Core Tools Detected: {skills_preview}\n- [Add additional verified languages, frameworks, or databases]",
            )
        )

    # 5. Education
    if "education" not in sec_by_type:
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="high",
                category="Education",
                issue="Education section is missing.",
                evidence="No education section was found in the parsed resume structure.",
                why_it_matters="Student and entry-level evaluations rely on your degree program, institution, and expected graduation date.",
                suggested_improvement="Add an Education section with your actual degree, university/college name, and expected graduation month/year.",
                example_rewrite="[Degree Title, e.g., B.S. in Computer Science] · [University Name] · [Expected Graduation Year]",
            )
        )
    elif quality.education.deductions:
        edu_snippet = _snippet(sec_by_type["education"][0].content_text, 120)
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="medium",
                category="Education",
                issue="Education details are partially complete.",
                evidence=f"{'; '.join(quality.education.deductions)} Current text: \"{edu_snippet}\"",
                why_it_matters="Explicit degree titles, institution names, and graduation years prevent automated eligibility misreads.",
                suggested_improvement="Ensure your degree name, institution, and graduation timeframe are each written out clearly without ambiguous abbreviations.",
                example_rewrite=f"{edu_snippet} · [Add missing degree / institution / graduation year]",
            )
        )

    # 6. Projects
    proj_secs = sec_by_type.get("projects", [])
    if not proj_secs:
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="high",
                category="Projects",
                issue="Dedicated projects section is missing.",
                evidence="No projects section was detected in the parsed resume structure.",
                why_it_matters="For students and freshers, projects demonstrate practical engineering execution beyond coursework.",
                suggested_improvement="Add 2–3 real academic, hackathon, or personal projects listing the exact tech stack and what you built.",
                example_rewrite=f"[Project Name] · [{skills_preview}]\n- Built [feature or system component] to solve [problem] using [technologies actually used].",
            )
        )
    elif quality.projects.deductions:
        proj_snippet = _snippet(proj_secs[0].content_text, 130)
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="medium",
                category="Projects",
                issue="Projects section can highlight technical architecture and measurable scope more clearly.",
                evidence=f"{'; '.join(quality.projects.deductions)} Current excerpt: \"{proj_snippet}\"",
                why_it_matters="Reviewers look for what you personally implemented, which technologies were involved, and any verified scale or outcome.",
                suggested_improvement="Structure each project bullet with: Action verb + what you built + tools used + verifiable outcome (only include metrics you measured).",
                example_rewrite=f"Rewrite pattern: Built [component] in [{skills_preview}] to accomplish [task]; [add verified metric or test result if available].",
            )
        )

    # 7. Experience / Internships & Certifications
    has_exp = "experience" in sec_by_type or "internships" in sec_by_type
    if not has_exp:
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="medium",
                category="Experience & Internships",
                issue="Work experience or internship section is not present.",
                evidence="No experience or internships section was found in parsed sections.",
                why_it_matters="Internships, teaching assistantships, lab research, or part-time technical roles validate workplace readiness.",
                suggested_improvement="If you have internships, research assistantships, open-source contributions, or campus tech roles, add an Experience or Internships section.",
                example_rewrite="[Role Title] · [Organization] · [Dates]\n- [Action verb] [what you built or supported] using [verified technologies].",
            )
        )

    if "certifications" not in sec_by_type:
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="low",
                category="Certifications",
                issue="No certifications or verified coursework section detected.",
                evidence="Sections list does not include a Certifications heading.",
                why_it_matters="Relevant technical certifications or verified specializations reinforce readiness when formal work history is limited.",
                suggested_improvement="If you hold completed certifications (e.g., cloud, data, or language credentials), list the credential name, issuer, and completion year.",
                example_rewrite=None,
            )
        )

    # 8. Formatting, Action Verbs & ATS Parseability
    warning_codes = {w.get("code") for w in (version.parse_warnings_json or []) if isinstance(w, dict)}
    has_layout_warning = bool(
        warning_codes.intersection({"MULTI_COLUMN_LAYOUT", "TWO_COLUMN_LAYOUT", "TABLE_LAYOUT_DETECTED"})
    )
    if quality.completeness.deductions or has_layout_warning:
        ev_parts = list(quality.completeness.deductions)
        for note in ats_breakdown.notes:
            if "Layout notice:" in note or "Multi-column" in note:
                ev_parts.append(note)
        recs.append(
            RecommendationDTO(
                id=uuid4(),
                priority="medium",
                category="Formatting & Action Verbs",
                issue="Improve bullet phrasing and single-column ATS readability.",
                evidence="; ".join(ev_parts),
                why_it_matters="Strong action verbs clarify ownership, while single-column layouts keep text reading order intact across ATS parsers.",
                suggested_improvement="Start experience and project bullets with active verbs (Built, Implemented, Analyzed, Tested, Deployed) and keep layout single-column.",
                example_rewrite="Pattern: [Action Verb] [feature/module] using [technology from your stack], resulting in [real observed outcome].",
            )
        )

    # 9. Audit Findings Escalations (Contradictions, Demonstrated-Not-Listed Skills, Writing Defects)
    if audit_report is not None:
        for finding in audit_report.findings:
            if finding.issue_id in {
                "CONFLICTING_GPA_VALUES",
                "HIDDEN_TEXT_DETECTED",
                "DEMONSTRATED_SKILLS_OMITTED_FROM_SKILLS_SECTION",
                "OBJECTIVE_SPELLING_ERROR",
                "UNMATCHED_BRACKET_SYNTAX",
                "INVERTED_DATE_RANGE",
                "BRACKETED_DATE_FORMAT",
                "INCONSISTENT_DATE_FORMATTING",
            }:
                rec_priority = "high" if finding.severity in {"critical", "high"} else "medium"
                recs.append(
                    RecommendationDTO(
                        id=uuid4(),
                        priority=rec_priority,
                        category=finding.category.replace("_", " ").title(),
                        issue=finding.finding_label,
                        evidence=f"Section ({finding.affected_section}): {finding.evidence_text}",
                        why_it_matters=finding.explanation,
                        suggested_improvement=finding.suggested_improvement,
                        example_rewrite=None,
                    )
                )

    priority_rank = {"high": 0, "medium": 1, "low": 2}
    recs.sort(key=lambda r: priority_rank.get(r.priority, 3))
    return recs


def _resolve_target_label(analysis: Analysis) -> str | None:
    if analysis.job_role is not None:
        return analysis.job_role.title
    if analysis.target_label:
        return analysis.target_label
    if analysis.job_description is not None:
        return analysis.job_description.title
    return None


def _build_skill_match_dtos_from_db(skill_matches: list[AnalysisSkillMatch]) -> list[SkillMatchEvaluationDTO]:
    dtos: list[SkillMatchEvaluationDTO] = []
    for sm in skill_matches:
        c_key = sm.canonical_key or resolve_skill_requirement(sm.skill_name)[0]
        if sm.status_note:
            note = sm.status_note
        elif sm.match_status == "missing":
            note = "Not found in extracted resume text (absence in text does not prove lack of skill)."
        elif sm.match_status == "synonym_matched":
            note = f"Related skill detected in {sm.evidence_section or 'resume'}; verify explicit listing."
        else:
            note = f"Detected in {sm.evidence_section or 'resume'}."
        dtos.append(
            SkillMatchEvaluationDTO(
                skill_name=sm.skill_name,
                canonical_key=c_key,
                category=sm.category,
                requirement_level=sm.requirement_level,
                match_status=sm.match_status,
                evidence_section=sm.evidence_section,
                evidence_snippet=sm.evidence_snippet,
                learning_priority=sm.learning_priority,
                status_note=note,
            )
        )
    return dtos


def run_resume_analysis(
    session: Session,
    workspace: Workspace,
    resume_id: UUID,
    version_id: UUID,
    job_role_slug: str | None = None,
    job_description_id: UUID | None = None,
    job_description_title: str | None = None,
    job_description_text: str | None = None,
    custom_skill_requirements: list[str] | None = None,
    experience_track: str = "student_fresher",
) -> AnalysisDetailDTO:
    resume = session.scalar(select(Resume).where(Resume.id == resume_id))
    if resume is None:
        raise ApiError(404, "RESUME_NOT_FOUND", "Resume was not found.")
    assert_workspace_ownership(
        resume.workspace_id,
        workspace,
        "Resume",
        allow_shared_sample=True,
        is_sample=resume.is_sample,
    )

    version = session.scalar(
        select(ResumeVersion).where(ResumeVersion.id == version_id, ResumeVersion.resume_id == resume_id)
    )
    if version is None:
        raise ApiError(404, "VERSION_NOT_FOUND", "Specified resume version was not found.")

    sections = sorted(version.sections, key=lambda s: s.order_index)
    sec_tuples = [(s.section_type, s.content_text) for s in sections]

    audit_report = audit_resume_consistency_and_writing(
        raw_text=version.raw_text,
        sections=sections,
        structured_payload=dict(version.structured_payload_json or {}),
        parse_warnings=list(version.parse_warnings_json or []),
        contact_flags={k: bool(v) for k, v in (version.contact_flags_json or {}).items()},
        experience_track=experience_track,
    )

    struct = _evaluate_structure_score(sections, experience_track=experience_track)
    skills_cat, detected_skill_names = _evaluate_skills_score(sections)
    edu = _evaluate_education_score(version.raw_text, sections)
    proj = _evaluate_projects_score(sections)
    contact = _evaluate_contact_score(version)
    comp = _evaluate_completeness_score(version, sections, audit_report=audit_report)

    quality_score = max(
        0,
        min(100, struct.score + skills_cat.score + edu.score + proj.score + contact.score + comp.score),
    )
    quality_breakdown = QualityBreakdownDTO(
        structure=struct,
        skills=skills_cat,
        education=edu,
        projects=proj,
        contact=contact,
        completeness=comp,
    )

    structure_score, structure_breakdown = _compute_resume_structure_score(
        version=version,
        sections=sections,
        experience_track=experience_track,
        audit_findings=audit_report.findings,
    )

    ats_breakdown = _calculate_ats_breakdown(version, sections)
    ats_estimate = max(
        0,
        min(
            100,
            ats_breakdown.parseability_score
            + ats_breakdown.headings_score
            + ats_breakdown.skill_density_score
            + ats_breakdown.readability_score,
        ),
    )

    target_role: JobRole | None = None
    persisted_jd_id: UUID | None = None
    target_label: str | None = None
    reqs: list[dict[str, Any]] = []
    req_exp_years: int | None = None
    req_edu_list: list[str] = []

    cleaned_role_slug = job_role_slug.strip() if isinstance(job_role_slug, str) else ""
    cleaned_jd_text = job_description_text.strip() if isinstance(job_description_text, str) else ""
    cleaned_custom_skills = [s.strip() for s in (custom_skill_requirements or []) if isinstance(s, str) and s.strip()]

    if cleaned_role_slug:
        target_role = session.scalar(select(JobRole).where(JobRole.slug == cleaned_role_slug))
        if target_role is None:
            raise ApiError(404, "JOB_ROLE_NOT_FOUND", "Target career role was not found.")
        target_label = target_role.title
        reqs = [
            {
                "canonical_key": rs.canonical_key,
                "skill_name": rs.skill_name,
                "category": rs.category,
                "requirement_level": rs.requirement_level,
                "learning_priority": rs.learning_priority,
            }
            for rs in target_role.skills
        ]
    elif cleaned_custom_skills:
        seen_custom: set[str] = set()
        for sk in cleaned_custom_skills:
            c_key, display_name, category = resolve_skill_requirement(sk)
            if c_key in seen_custom:
                continue
            seen_custom.add(c_key)
            reqs.append(
                {
                    "canonical_key": c_key,
                    "skill_name": display_name,
                    "category": category,
                    "requirement_level": "mandatory",
                    "learning_priority": 1,
                }
            )
        target_label = f"Custom Criteria ({len(reqs)} skills)"
    elif job_description_id is not None:
        jd_obj = session.scalar(select(JobDescription).where(JobDescription.id == job_description_id))
        if jd_obj is None:
            raise ApiError(404, "JOB_DESCRIPTION_NOT_FOUND", "Job description was not found.")
        assert_workspace_ownership(jd_obj.workspace_id, workspace, "Job description", allow_shared_sample=False)
        persisted_jd_id = jd_obj.id
        target_label = jd_obj.title
        parsed_jd = parse_job_description_requirements(jd_obj.raw_text)
        reqs = parsed_jd.requirements
        req_exp_years = parsed_jd.required_experience_years
        req_edu_list = parsed_jd.education_requirements
    elif cleaned_jd_text:
        parsed_jd = parse_job_description_requirements(cleaned_jd_text)
        jd_title = (job_description_title or "").strip() or "Custom Job Description"
        jd_obj = JobDescription(
            workspace_id=workspace.id,
            title=jd_title[:160],
            raw_text=cleaned_jd_text,
            extracted_requirements_json={
                "skills": [
                    {
                        "canonical_key": r["canonical_key"],
                        "skill_name": r["skill_name"],
                        "category": r["category"],
                        "requirement_level": r["requirement_level"],
                    }
                    for r in parsed_jd.requirements
                ],
                "required_experience_years": parsed_jd.required_experience_years,
                "education_requirements": parsed_jd.education_requirements,
            },
        )
        session.add(jd_obj)
        session.flush()
        persisted_jd_id = jd_obj.id
        target_label = jd_obj.title
        reqs = parsed_jd.requirements
        req_exp_years = parsed_jd.required_experience_years
        req_edu_list = parsed_jd.education_requirements

    role_skill_evals: list[Any] = []
    skill_match_pct: float | None = None
    job_match_breakdown: dict[str, Any] | None = None
    if reqs:
        role_skill_evals = evaluate_role_skills(sec_tuples, reqs)
        job_match_breakdown = compute_job_match_breakdown(
            role_skill_evals,
            experience_track=experience_track,
            sections=sections,
            required_experience_years=req_exp_years,
            education_requirements=req_edu_list,
        )
        skill_match_pct = job_match_breakdown.get("weighted_match_pct")

    recommendations = _generate_recommendations(
        quality=quality_breakdown,
        ats_breakdown=ats_breakdown,
        skill_evals=role_skill_evals,
        detected_skill_names=detected_skill_names,
        version=version,
        sections=sections,
        audit_report=audit_report,
    )

    target_text_for_semantic: str | None = None
    if cleaned_jd_text:
        target_text_for_semantic = cleaned_jd_text
    elif job_description_id is not None and persisted_jd_id is not None:
        jd_lookup = session.scalar(select(JobDescription).where(JobDescription.id == persisted_jd_id))
        if jd_lookup is not None:
            target_text_for_semantic = jd_lookup.raw_text
    elif target_role is not None:
        role_terms = " ".join(r["skill_name"] for r in reqs)
        target_text_for_semantic = f"{target_role.title}. {target_role.description}. {role_terms}"
    elif cleaned_custom_skills:
        target_text_for_semantic = ", ".join(cleaned_custom_skills)

    enable_hf = False
    if has_app_context():
        app_cfg = current_app.config.get("APP_CONFIG")
        enable_hf = bool(getattr(app_cfg, "ENABLE_HF_EMBEDDINGS", False))

    has_gpa_conflict = any(f.issue_id == "CONFLICTING_GPA_VALUES" for f in audit_report.findings)
    hybrid_report = evaluate_hybrid_semantic_context(
        raw_text=version.raw_text,
        sections=sections,
        experience_track=experience_track,
        target_text=target_text_for_semantic,
        enable_hf_embeddings=enable_hf,
        has_gpa_conflict=has_gpa_conflict,
    )

    ext_conf = float(version.extraction_confidence)
    payload = version.structured_payload_json or {}
    ext_status = str(payload.get("extraction_confidence_status") or classify_confidence_status(ext_conf))
    rule_set_ver = get_rule_set_version()

    independent_scores_payload = {
        "quality_score": quality_score,
        "ats_compatibility_score": ats_estimate,
        "job_match_score": float(skill_match_pct) if skill_match_pct is not None else None,
        "technical_skills_score": hybrid_report.technical_skills_score,
        "experience_relevance_score": hybrid_report.experience_relevance_score,
        "education_relevance_score": hybrid_report.education_relevance_score,
        "extraction_confidence_pct": round(ext_conf * 100.0, 1),
        "structure_validation_score": structure_score,
    }
    hybrid_metadata_payload = {
        "semantic_mode": hybrid_report.semantic_mode,
        "hf_requested": hybrid_report.hf_requested,
        "hf_available": hybrid_report.hf_available,
        "model_name": hybrid_report.model_name,
        "semantic_similarity_pct": hybrid_report.semantic_similarity_pct,
        "skill_evidence_ratio": hybrid_report.skill_evidence_ratio,
        "contextual_notes": list(hybrid_report.contextual_notes),
    }

    analysis = Analysis(
        workspace_id=workspace.id,
        resume_version_id=version.id,
        job_role_id=target_role.id if target_role else None,
        job_description_id=persisted_jd_id,
        target_label=target_label,
        experience_track=experience_track,
        quality_score=quality_score,
        ats_estimate=ats_estimate,
        structure_score=structure_score,
        extraction_confidence=ext_conf,
        extraction_confidence_status=ext_status,
        skill_match_pct=skill_match_pct,
        quality_breakdown_json=quality_breakdown.model_dump(mode="json"),
        ats_breakdown_json=ats_breakdown.model_dump(mode="json"),
        findings_json={
            "structure_breakdown": structure_breakdown.model_dump(mode="json"),
            "findings": [f.to_dict() for f in audit_report.findings],
            "positive_validations": audit_report.positive_validations,
            "independent_scores": independent_scores_payload,
            "hybrid_metadata": hybrid_metadata_payload,
        },
        skill_evidence_summary_json=audit_report.skill_evidence_summary,
        job_match_breakdown_json=job_match_breakdown,
        rule_set_version=rule_set_ver,
        engine_version="ResumeIQ-Hybrid-2.1",
    )
    session.add(analysis)
    session.flush()

    for se in role_skill_evals:
        session.add(
            AnalysisSkillMatch(
                analysis_id=analysis.id,
                skill_name=se.skill_name,
                canonical_key=se.canonical_key,
                category=se.category,
                requirement_level=se.requirement_level,
                match_status=se.match_status,
                evidence_section=se.evidence_section,
                evidence_snippet=se.evidence_snippet,
                learning_priority=se.learning_priority,
                status_note=se.status_note,
            )
        )

    persisted_recs: list[Recommendation] = []
    for rec in recommendations:
        rec_row = Recommendation(
            analysis_id=analysis.id,
            priority=rec.priority,
            category=rec.category,
            issue=rec.issue,
            evidence=rec.evidence,
            why_it_matters=rec.why_it_matters,
            suggested_improvement=rec.suggested_improvement,
            example_rewrite=rec.example_rewrite,
        )
        session.add(rec_row)
        persisted_recs.append(rec_row)

    session.commit()
    return get_analysis_detail(session, workspace, analysis.id)


def get_analysis_detail(session: Session, workspace: Workspace, analysis_id: UUID) -> AnalysisDetailDTO:
    stmt = (
        select(Analysis)
        .where(Analysis.id == analysis_id)
        .options(
            selectinload(Analysis.resume_version).selectinload(ResumeVersion.resume),
            selectinload(Analysis.job_role),
            selectinload(Analysis.job_description),
            selectinload(Analysis.skill_matches),
            selectinload(Analysis.recommendations),
        )
    )
    analysis = session.scalar(stmt)
    if analysis is None:
        raise ApiError(404, "ANALYSIS_NOT_FOUND", "Analysis snapshot was not found.")

    assert_workspace_ownership(
        analysis.workspace_id,
        workspace,
        "Analysis",
        allow_shared_sample=False,
    )

    version = analysis.resume_version
    resume = version.resume

    quality_bd = QualityBreakdownDTO.model_validate(analysis.quality_breakdown_json)
    ats_bd = AtsBreakdownDTO.model_validate(analysis.ats_breakdown_json)
    skill_match_dtos = _build_skill_match_dtos_from_db(list(analysis.skill_matches))
    priority_rank = {"high": 0, "medium": 1, "low": 2}
    ordered_recs = sorted(analysis.recommendations, key=lambda r: priority_rank.get(r.priority, 3))

    has_job_match = analysis.skill_match_pct is not None
    findings_payload = analysis.findings_json or {}
    raw_findings = findings_payload.get("findings") or []
    raw_positives = findings_payload.get("positive_validations") or []
    raw_struct_bd = findings_payload.get("structure_breakdown")
    raw_indep = findings_payload.get("independent_scores")
    raw_hybrid = findings_payload.get("hybrid_metadata")

    ver_payload = version.structured_payload_json or {}
    raw_signals = ver_payload.get("confidence_signals") or {}
    conf_signals = {str(k): float(v) for k, v in raw_signals.items()} if isinstance(raw_signals, dict) else {}

    ext_conf = (
        float(analysis.extraction_confidence)
        if analysis.extraction_confidence is not None
        else float(version.extraction_confidence)
    )
    ext_status = analysis.extraction_confidence_status or classify_confidence_status(ext_conf)

    resolved_struct_score = (
        int(analysis.structure_score)
        if analysis.structure_score is not None
        else int(round((quality_bd.structure.score / max(1, quality_bd.structure.max_score)) * 100))
    )
    if isinstance(raw_indep, dict):
        indep_dto = IndependentScoresDTO.model_validate(raw_indep)
    else:
        indep_dto = IndependentScoresDTO(
            quality_score=analysis.quality_score,
            ats_compatibility_score=analysis.ats_estimate,
            job_match_score=float(analysis.skill_match_pct) if analysis.skill_match_pct is not None else None,
            technical_skills_score=int(round((quality_bd.skills.score / max(1, quality_bd.skills.max_score)) * 100)),
            experience_relevance_score=int(round((quality_bd.projects.score / max(1, quality_bd.projects.max_score)) * 100)),
            education_relevance_score=int(round((quality_bd.education.score / max(1, quality_bd.education.max_score)) * 100)),
            extraction_confidence_pct=round(ext_conf * 100.0, 1),
            structure_validation_score=resolved_struct_score,
        )

    hybrid_dto = (
        HybridIntelligenceMetadataDTO.model_validate(raw_hybrid)
        if isinstance(raw_hybrid, dict)
        else None
    )

    return AnalysisDetailDTO(
        analysis_id=analysis.id,
        resume_id=resume.id,
        version_id=analysis.resume_version_id,
        resume_title=resume.title,
        version_number=version.version_number,
        job_role_title=_resolve_target_label(analysis),
        experience_track=analysis.experience_track,
        quality_score=analysis.quality_score,
        ats_estimate=analysis.ats_estimate,
        structure_score=resolved_struct_score,
        structure_breakdown=(
            StructureBreakdownDTO.model_validate(raw_struct_bd)
            if isinstance(raw_struct_bd, dict)
            else None
        ),
        extraction_confidence=ext_conf,
        extraction_confidence_status=ext_status,
        confidence_signals=conf_signals,
        has_job_match=has_job_match,
        skill_match_pct=float(analysis.skill_match_pct) if analysis.skill_match_pct is not None else None,
        quality_breakdown=quality_bd,
        ats_breakdown=ats_bd,
        skill_matches=skill_match_dtos,
        recommendations=[RecommendationDTO.model_validate(r) for r in ordered_recs],
        findings=[ValidationFindingDTO.model_validate(f) for f in raw_findings if isinstance(f, dict)],
        positive_validations=[str(p) for p in raw_positives],
        skill_evidence_summary=(
            SkillEvidenceSummaryDTO.model_validate(analysis.skill_evidence_summary_json)
            if isinstance(analysis.skill_evidence_summary_json, dict) and analysis.skill_evidence_summary_json
            else None
        ),
        job_match_breakdown=(
            JobMatchBreakdownDTO.model_validate(analysis.job_match_breakdown_json)
            if isinstance(analysis.job_match_breakdown_json, dict) and analysis.job_match_breakdown_json
            else None
        ),
        independent_scores=indep_dto,
        hybrid_metadata=hybrid_dto,
        rule_set_version=analysis.rule_set_version or get_rule_set_version(),
        engine_version=analysis.engine_version,
        created_at=analysis.created_at,
    )


def list_workspace_analyses(session: Session, workspace: Workspace) -> list[AnalysisSummaryDTO]:
    stmt = (
        select(Analysis)
        .where(Analysis.workspace_id == workspace.id)
        .options(
            selectinload(Analysis.resume_version).selectinload(ResumeVersion.resume),
            selectinload(Analysis.job_role),
            selectinload(Analysis.job_description),
            selectinload(Analysis.recommendations),
        )
        .order_by(Analysis.created_at.desc())
    )
    analyses = session.scalars(stmt).all()
    summaries: list[AnalysisSummaryDTO] = []
    for a in analyses:
        resume = a.resume_version.resume if a.resume_version else None
        recs = list(a.recommendations)
        summaries.append(
            AnalysisSummaryDTO(
                analysis_id=a.id,
                resume_id=resume.id if resume else a.resume_version_id,
                resume_title=resume.title if resume else "Resume Evaluation",
                version_number=a.resume_version.version_number if a.resume_version else 1,
                job_role_title=_resolve_target_label(a),
                quality_score=a.quality_score,
                ats_estimate=a.ats_estimate,
                structure_score=a.structure_score,
                extraction_confidence_status=a.extraction_confidence_status,
                has_job_match=a.skill_match_pct is not None,
                skill_match_pct=float(a.skill_match_pct) if a.skill_match_pct is not None else None,
                recommendations_count=len(recs),
                high_priority_count=sum(1 for r in recs if r.priority == "high"),
                created_at=a.created_at,
            )
        )
    return summaries


def delete_workspace_analysis(session: Session, workspace: Workspace, analysis_id: UUID) -> None:
    analysis = session.scalar(select(Analysis).where(Analysis.id == analysis_id))
    if analysis is None:
        raise ApiError(404, "ANALYSIS_NOT_FOUND", "Analysis snapshot was not found.")
    assert_workspace_ownership(analysis.workspace_id, workspace, "Analysis", allow_shared_sample=False)
    session.delete(analysis)
    session.commit()


def export_analysis_pdf(session: Session, workspace: Workspace, analysis_id: UUID) -> tuple[bytes, str]:
    detail = get_analysis_detail(session, workspace, analysis_id)
    pdf_bytes = render_analysis_pdf(detail)
    stem = f"{detail.resume_title}_v{detail.version_number}_{detail.job_role_title or 'general_audit'}"
    safe_title = sanitize_display_filename(stem).rsplit(".", 1)[0].strip("._") or "analysis_report"
    return pdf_bytes, f"{safe_title}_report.pdf"
