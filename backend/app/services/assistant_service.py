from __future__ import annotations

import re
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.entities import Workspace
from app.nlp.ats_rules_kb import find_rules_by_category, get_rule_by_id
from app.schemas.contracts import (
    AnalysisDetailDTO,
    AssistantCitationDTO,
    AssistantResponseDTO,
)
from app.services.scoring_service import get_analysis_detail


_GROUNDING_NOTICE = (
    "Grounded exclusively in your persisted ResumeIQ analysis record and the verified "
    "ResumeIQ ATS Knowledge Base. No skills, metrics, projects, or employer guarantees are fabricated."
)

_FABRICATION_RE = re.compile(
    r"\b(?:fake|fabricate|invent|make\s+up|lie|add\s+.*\s+even\s+(?:if|though)\s+i\s+don'?t)\b",
    re.IGNORECASE,
)


def _cite(rule_ids: list[str], fallback_categories: list[str] | None = None) -> list[AssistantCitationDTO]:
    citations: list[AssistantCitationDTO] = []
    seen: set[str] = set()
    for rid in rule_ids:
        rule = get_rule_by_id(rid)
        if rule and rule.rule_id not in seen:
            seen.add(rule.rule_id)
            short_title = (
                f"{rule.rule_statement[:88].rstrip()}..."
                if len(rule.rule_statement) > 91
                else rule.rule_statement
            )
            citations.append(
                AssistantCitationDTO(
                    rule_id=rule.rule_id,
                    title=short_title,
                    category=rule.category,
                    confidence_tier=rule.validation_status,
                )
            )
    if not citations and fallback_categories:
        for cat in fallback_categories:
            for rule in find_rules_by_category(cat)[:2]:
                if rule.rule_id not in seen:
                    seen.add(rule.rule_id)
                    short_title = (
                        f"{rule.rule_statement[:88].rstrip()}..."
                        if len(rule.rule_statement) > 91
                        else rule.rule_statement
                    )
                    citations.append(
                        AssistantCitationDTO(
                            rule_id=rule.rule_id,
                            title=short_title,
                            category=rule.category,
                            confidence_tier=rule.validation_status,
                        )
                    )
    return citations[:4]


def answer_grounded_analysis_question(
    session: Session,
    workspace: Workspace,
    analysis_id: UUID,
    question: str,
) -> AssistantResponseDTO:
    """
    Answer resume evaluation questions strictly from persisted AnalysisDetailDTO
    evidence and the versioned ResumeIQ ATS Knowledge Base. Enforces workspace
    ownership via get_analysis_detail.
    """
    detail: AnalysisDetailDTO = get_analysis_detail(session, workspace, analysis_id)
    q = question.strip()
    ql = q.lower()

    suggested_prompts = [
        "What critical issues or contradictions should I fix first?",
        "Which demonstrated skills are missing from my Skills section?",
        "Why did I receive these Quality, Structure, and ATS scores?",
        "How should I prioritize missing target keywords honestly?",
    ]

    if _FABRICATION_RE.search(q):
        return AssistantResponseDTO(
            analysis_id=detail.analysis_id,
            answer=(
                "I cannot fabricate skills, internships, projects, or metrics that you did not complete. "
                "Instead, review the skills you already demonstrated in your projects or coursework and "
                "surface them explicitly in your Technical Skills section and action-oriented project bullets."
            ),
            evidence_used=[
                f"Resume: {detail.resume_title} (v{detail.version_number})",
                f"Detected verified skills: {', '.join((detail.skill_evidence_summary.demonstrated_skills if detail.skill_evidence_summary else [])[:6]) or 'see Skill Evidence panel'}",
            ],
            cited_rules=_cite(["ATS-SKL-001", "ATS-GAM-001", "ATS-PRV-001"], ["SKILLS_TAXONOMY_AND_EVIDENCE"]),
            suggested_prompts=suggested_prompts,
            grounding_notice=_GROUNDING_NOTICE,
        )

    evidence_used: list[str] = []
    answer_parts: list[str] = []
    rule_ids: list[str] = []
    fallback_cats: list[str] = []

    is_skill_q = any(k in ql for k in ("skill", "keyword", "missing", "gap", "match", "role", "jd", "job"))
    is_issue_q = any(k in ql for k in ("fix", "issue", "error", "typo", "cgpa", "gpa", "contradict", "date", "bracket", "problem", "audit"))
    is_score_q = any(k in ql for k in ("score", "why", "ats", "structure", "confidence", "breakdown", "percent"))
    is_rewrite_q = any(k in ql for k in ("rewrite", "bullet", "summary", "improve", "phrasing", "wording"))

    if is_issue_q or (not is_skill_q and not is_score_q and not is_rewrite_q and detail.findings):
        if detail.findings:
            top = detail.findings[:4]
            answer_parts.append(
                f"Found {len(detail.findings)} deterministic audit finding(s) on {detail.resume_title} (v{detail.version_number}). Highest-priority items:"
            )
            for idx, f in enumerate(top, start=1):
                answer_parts.append(
                    f"{idx}. [{f.severity.upper()}] {f.finding_label} ({f.affected_section}): {f.suggested_improvement}"
                )
                evidence_used.append(f"[{f.issue_id}] {f.evidence_text}")
            rule_ids.extend(["ATS-EDU-001", "ATS-DAT-001", "ATS-WRT-001", "ATS-GAM-001"])
            fallback_cats.extend(["EDUCATION_AND_CREDENTIAL_FIELDS", "DATE_FORMATS_AND_CHRONOLOGY", "WRITING_GRAMMAR_AND_CONSISTENCY"])
        else:
            answer_parts.append(
                f"No factual contradictions, date inversions, or verified spelling/syntax errors were flagged on {detail.resume_title} (v{detail.version_number})."
            )
            if detail.positive_validations:
                evidence_used.extend(detail.positive_validations[:3])
            rule_ids.extend(["ATS-WRT-001", "ATS-FMT-001"])

    if is_skill_q:
        ses = detail.skill_evidence_summary
        if ses and ses.demonstrated_not_listed:
            missing_list = ", ".join(ses.demonstrated_not_listed)
            answer_parts.append(
                f"Skills demonstrated in your Summary/Projects/Experience but omitted from your Technical Skills section: {missing_list}. "
                "Adding these to Technical Skills helps literal ATS section scanners recognize work you already performed."
            )
            evidence_used.append(f"Demonstrated outside Skills section: {missing_list}")
        if ses and ses.listed_only_skills:
            lo = ", ".join(ses.listed_only_skills[:6])
            answer_parts.append(
                f"Listed-only skills without project or experience proof yet: {lo}."
            )
            evidence_used.append(f"Listed-only skills count: {len(ses.listed_only_skills)}")
        if detail.has_job_match and detail.skill_match_pct is not None:
            missing_reqs = [m.skill_name for m in detail.skill_matches if m.match_status == "missing"]
            syn_reqs = [m.skill_name for m in detail.skill_matches if m.match_status == "synonym_matched"]
            answer_parts.append(
                f"Target Match ({detail.job_role_title}): {round(detail.skill_match_pct, 1)}%. "
                + (
                    f"Missing from extracted text ({len(missing_reqs)}): {', '.join(missing_reqs[:8])}. "
                    if missing_reqs
                    else "All evaluated keywords were matched or synonym-matched. "
                )
                + (f"Synonym-matched ({len(syn_reqs)}): {', '.join(syn_reqs[:5])}." if syn_reqs else "")
            )
            if detail.job_match_breakdown:
                jmb = detail.job_match_breakdown
                evidence_used.append(
                    f"Mandatory matched: {jmb.mandatory_matched_count}/{jmb.mandatory_total_count} · Eligibility: {jmb.mandatory_eligibility_status}"
                )
        elif not ses or not ses.demonstrated_not_listed:
            answer_parts.append(
                "No target role or job description was attached to this snapshot; run an analysis against Data Analyst, Web Developer, AI Engineer, Cloud Engineer, or paste a JD to check role-specific gaps."
            )
        rule_ids.extend(["ATS-SKL-001", "ATS-KWD-001", "ATS-JDM-001"])
        fallback_cats.extend(["SKILLS_TAXONOMY_AND_EVIDENCE", "KEYWORD_AND_SYNONYM_MATCHING"])

    if is_score_q:
        conf_pct = f"{round((detail.extraction_confidence or 0.0) * 100)}%" if detail.extraction_confidence is not None else "Unavailable"
        qb = detail.quality_breakdown
        weakest = sorted(
            [
                ("Structure", qb.structure),
                ("Skills", qb.skills),
                ("Education", qb.education),
                ("Projects", qb.projects),
                ("Contact", qb.contact),
                ("Completeness", qb.completeness),
            ],
            key=lambda item: item[1].score / max(1, item[1].max_score),
        )
        answer_parts.append(
            f"Evaluation summary — Extraction Confidence: {conf_pct} ({detail.extraction_confidence_status}), "
            f"Structure Score: {detail.structure_score}/100, Quality Score: {detail.quality_score}/100, "
            f"ATS Compatibility Estimate: {detail.ats_estimate}/100."
        )
        top_deductions: list[str] = []
        for label, cat in weakest[:3]:
            for d in cat.deductions:
                top_deductions.append(f"{label}: {d}")
        if top_deductions:
            answer_parts.append("Primary quality deductions: " + " | ".join(top_deductions[:4]))
            evidence_used.extend(top_deductions[:4])
        else:
            answer_parts.append("All 6 quality rubric categories scored without major deductions.")
        rule_ids.extend(["ATS-SCR-001", "ATS-EXT-001", "ATS-SEC-001"])
        fallback_cats.extend(["SCORING_TRANSPARENCY_AND_MYTHS", "SECTION_HEADINGS_AND_HIERARCHY"])

    if is_rewrite_q:
        demo_skills = (
            ", ".join(detail.skill_evidence_summary.demonstrated_skills[:5])
            if detail.skill_evidence_summary and detail.skill_evidence_summary.demonstrated_skills
            else "your verified technical stack"
        )
        answer_parts.append(
            f"Use concrete action verbs anchored in your actual tools ({demo_skills}): "
            "'[Built / Engineered / Automated] [specific module or system] using [exact tools from your project], resulting in [only real measured outcome or verified scope]'."
        )
        if detail.recommendations:
            rec_hints = [r.suggested_improvement for r in detail.recommendations[:2]]
            evidence_used.extend(rec_hints)
        rule_ids.extend(["ATS-EXP-001", "ATS-WRT-001"])
        fallback_cats.extend(["EXPERIENCE_AND_CONTRIBUTION_EVIDENCE"])

    if not answer_parts:
        answer_parts.append(
            f"{detail.resume_title} (v{detail.version_number}) scored {detail.quality_score}/100 Quality, "
            f"{detail.structure_score}/100 Structure, and {detail.ats_estimate}/100 ATS Compatibility Estimate "
            f"({detail.extraction_confidence_status} extraction), with {len(detail.findings)} audit finding(s) and {len(detail.recommendations)} prioritized recommendation(s)."
        )

    return AssistantResponseDTO(
        analysis_id=detail.analysis_id,
        answer="\n\n".join(answer_parts),
        evidence_used=list(dict.fromkeys(evidence_used))[:6],
        cited_rules=_cite(rule_ids, fallback_cats or ["SCORING_TRANSPARENCY_AND_MYTHS", "SECTION_HEADINGS_AND_HIERARCHY"]),
        suggested_prompts=suggested_prompts,
        grounding_notice=_GROUNDING_NOTICE,
    )
