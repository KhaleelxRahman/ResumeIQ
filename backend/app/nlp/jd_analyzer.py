from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any, Iterable

from app.nlp.skill_matcher import extract_skills_from_sections


_PREFERRED_HEADING_RE = re.compile(
    r"^(?:preferred|nice[\s-]+to[\s-]+have|bonus|desired|optional|good\s+to\s+have|plus)\b",
    re.IGNORECASE,
)
_MANDATORY_HEADING_RE = re.compile(
    r"^(?:required|requirements|must[\s-]+have|minimum\s+qualifications?|core\s+skills|qualifications?|what\s+you\s+bring)\b",
    re.IGNORECASE,
)
_PREFERRED_INLINE_RE = re.compile(
    r"\b(?:preferred|nice\s+to\s+have|bonus|optional|good\s+to\s+have|is\s+a\s+plus|would\s+be\s+a\s+plus)\b",
    re.IGNORECASE,
)
_YEARS_EXPERIENCE_RE = re.compile(
    r"(\d+)\s*(?:\+|-\s*(\d+))?\s+years?(?:\s+of)?(?:\s+[A-Za-z/-]+){0,4}\s+experience",
    re.IGNORECASE,
)
_EDU_REQ_RE = re.compile(
    r"\b(?:bachelor(?:'s)?|master(?:'s)?|b\.?tech|m\.?tech|b\.?s\.?|m\.?s\.?|computer\s+science|engineering\s+degree|currently\s+pursuing)\b",
    re.IGNORECASE,
)


@dataclass(frozen=True, slots=True)
class ParsedJobDescription:
    requirements: list[dict[str, Any]]
    required_experience_years: int | None
    education_requirements: list[str]


def parse_job_description_requirements(raw_text: str) -> ParsedJobDescription:
    """
    Deterministically parse a Job Description into mandatory vs. preferred skill
    requirements, experience year expectations, and academic criteria.

    Ambiguous inline skill lists default to mandatory (equal weight) so generic
    short JD prompts evaluate consistently without arbitrary down-weighting.
    """
    lines = [ln.strip() for ln in (raw_text or "").splitlines() if ln.strip()]
    current_mode = "mandatory"

    skill_level_map: dict[str, str] = {}
    skill_meta: dict[str, tuple[str, str]] = {}

    for line in lines:
        if len(line) <= 60:
            if _PREFERRED_HEADING_RE.match(line.rstrip(":")):
                current_mode = "preferred"
                continue
            if _MANDATORY_HEADING_RE.match(line.rstrip(":")):
                current_mode = "mandatory"
                continue

        line_mode = "preferred" if (current_mode == "preferred" or _PREFERRED_INLINE_RE.search(line)) else "mandatory"
        hits = extract_skills_from_sections([("job_description", line)])
        for key, hit in hits.items():
            skill_meta[key] = (hit.display_name, hit.category)
            if key not in skill_level_map:
                skill_level_map[key] = line_mode
            elif line_mode == "mandatory":
                skill_level_map[key] = "mandatory"

    # Fallback full-text extraction in case skills wrapped across lines
    full_hits = extract_skills_from_sections([("job_description", raw_text or "")])
    for key, hit in full_hits.items():
        if key not in skill_meta:
            skill_meta[key] = (hit.display_name, hit.category)
            skill_level_map[key] = "mandatory"

    requirements: list[dict[str, Any]] = []
    for key, (display_name, category) in skill_meta.items():
        req_level = skill_level_map.get(key, "mandatory")
        requirements.append(
            {
                "canonical_key": key,
                "skill_name": display_name,
                "category": category,
                "requirement_level": req_level,
                "learning_priority": 1 if req_level == "mandatory" else 2,
            }
        )

    years_matches = [int(m.group(1)) for m in _YEARS_EXPERIENCE_RE.finditer(raw_text or "")]
    req_years = min(years_matches) if years_matches else None

    edu_reqs: list[str] = []
    seen_edu: set[str] = set()
    for m in _EDU_REQ_RE.finditer(raw_text or ""):
        token = " ".join(m.group(0).split())
        low = token.lower()
        if low not in seen_edu:
            seen_edu.add(low)
            edu_reqs.append(token)

    return ParsedJobDescription(
        requirements=requirements,
        required_experience_years=req_years,
        education_requirements=edu_reqs[:6],
    )


def compute_job_match_breakdown(
    skill_evals: Iterable[Any],
    *,
    experience_track: str,
    sections: Iterable[Any],
    required_experience_years: int | None = None,
    education_requirements: list[str] | None = None,
) -> dict[str, Any]:
    """
    Build separate Mandatory Eligibility Check + Weighted Job Match breakdown so
    critical prerequisite gaps are surfaced clearly alongside the weighted score.
    """
    evals = list(skill_evals)
    mandatory = [e for e in evals if e.requirement_level == "mandatory"]
    preferred = [e for e in evals if e.requirement_level != "mandatory"]

    mand_matched = [e for e in mandatory if e.match_status in {"matched", "synonym_matched"}]
    mand_missing = [e for e in mandatory if e.match_status == "missing"]
    pref_matched = [e for e in preferred if e.match_status in {"matched", "synonym_matched"}]
    syn_count = sum(1 for e in evals if e.match_status == "synonym_matched")

    total_weight = sum(2.0 if e.requirement_level == "mandatory" else 1.0 for e in evals)
    matched_weight = 0.0
    for e in evals:
        w = 2.0 if e.requirement_level == "mandatory" else 1.0
        if e.match_status == "matched":
            matched_weight += w
        elif e.match_status == "synonym_matched":
            matched_weight += w * 0.75
        elif e.match_status == "uncertain":
            matched_weight += w * 0.25

    weighted_pct = round((matched_weight / total_weight) * 100.0, 1) if total_weight > 0 else None

    if len(mand_missing) == 0:
        eligibility_status = "ELIGIBLE"
    elif len(mand_missing) <= 2:
        eligibility_status = "PARTIAL_GAPS"
    else:
        eligibility_status = "GAPS_DETECTED"

    sec_types = {str(getattr(s, "section_type", "")).lower() for s in sections}
    has_exp = bool(sec_types.intersection({"experience", "internships", "research"}))
    exp_note: str | None = None
    if required_experience_years is not None and required_experience_years >= 2 and experience_track in {"student_fresher", "internship"}:
        exp_note = (
            f"Target specification mentions {required_experience_years}+ years of experience while resume track is {experience_track.replace('_', ' ')}; "
            "highlight internships, capstone systems, and research depth carefully."
        )
    elif required_experience_years is not None and required_experience_years >= 1 and not has_exp:
        exp_note = (
            f"Target asks for {required_experience_years}+ year(s) of experience, and no dedicated Experience/Internships section was found."
        )

    return {
        "weighted_match_pct": weighted_pct,
        "mandatory_matched_count": len(mand_matched),
        "mandatory_total_count": len(mandatory),
        "mandatory_gaps_count": len(mand_missing),
        "mandatory_skill_gaps": [m.skill_name for m in mand_missing],
        "preferred_matched_count": len(pref_matched),
        "preferred_total_count": len(preferred),
        "synonym_matched_count": syn_count,
        "mandatory_eligibility_status": eligibility_status,
        "required_experience_years": required_experience_years,
        "education_requirements": list(education_requirements or []),
        "experience_gap_note": exp_note,
    }
