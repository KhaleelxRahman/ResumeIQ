from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Iterable
from urllib.parse import urlparse

from app.nlp.skill_matcher import extract_skills_from_sections
from app.parsers.pdf_parser import ParseWarning
from app.parsers.sectioner import SegmentedSection


_EMAIL_RE = re.compile(r"\b([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b")
_PHONE_RE = re.compile(
    r"(?<!\d)(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{5}[\s.-]?\d{5}|\d{10})(?!\d)"
)
_LINKEDIN_RE = re.compile(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[A-Za-z0-9_-]+/?", re.I)
_GITHUB_RE = re.compile(r"(?:https?://)?(?:www\.)?github\.com/[A-Za-z0-9_.-]+/?", re.I)
_URL_RE = re.compile(r"https?://[A-Za-z0-9.-]+\.[A-Za-z]{2,}[^\s|,;]*", re.I)

_NON_NAME_HEADINGS = {
    "resume",
    "curriculum vitae",
    "cv",
    "profile",
    "bio",
    "contact",
    "summary",
}


def _mask_email(email: str) -> str:
    local, domain = email.split("@", 1)
    prefix = local[0] if local else "*"
    return f"{prefix}***@{domain}"


def _mask_phone(phone: str) -> str:
    digits = [ch for ch in phone if ch.isdigit()]
    if len(digits) < 6:
        return "***"
    return f"***-***-{''.join(digits[-4:])}"


def _mask_handle(value: str) -> str:
    clean = value.strip()
    if len(clean) <= 1:
        return "***"
    return f"{clean[0]}***"


def _mask_linkedin(url: str) -> str:
    match = re.search(r"linkedin\.com/in/([^/?#\s]+)", url, re.I)
    slug = match.group(1) if match else ""
    return f"linkedin.com/in/{_mask_handle(slug)}"


def _mask_github(url: str) -> str:
    match = re.search(r"github\.com/([^/?#\s]+)", url, re.I)
    username = match.group(1) if match else ""
    return f"github.com/{_mask_handle(username)}"


def _mask_portfolio(url: str) -> str:
    parsed = urlparse(url if "://" in url else f"https://{url}")
    host = (parsed.hostname or "").lower().removeprefix("www.")
    if not host:
        return "[portfolio redacted]"
    labels = host.split(".")
    if len(labels) >= 2:
        masked_host = ".".join([_mask_handle(lbl) for lbl in labels[:-1]] + [labels[-1]])
    else:
        masked_host = _mask_handle(host)
    has_subpath = bool((parsed.path and parsed.path != "/") or parsed.query)
    return f"{masked_host}/***" if has_subpath else masked_host


def compose_sections_text(sections: Iterable[SegmentedSection]) -> str:
    """Reconstruct normalized linear text from ordered resume sections."""
    blocks: list[str] = []
    for sec in sections:
        heading = sec.raw_heading.strip()
        body = sec.content_text.strip()
        if sec.section_type != "header_contact" and heading and heading.upper() != "HEADER":
            blocks.append(f"{heading}\n{body}" if body else heading)
        elif body:
            blocks.append(body)
    return "\n\n".join(blocks)


def _infer_candidate_label(sections: list[SegmentedSection], raw_text: str) -> str | None:
    header_text = next((s.content_text for s in sections if s.section_type == "header_contact"), raw_text)
    for raw_line in header_text.split("\n")[:6]:
        line = raw_line.split("|")[0].strip()
        if not line or len(line) < 3 or len(line) > 55:
            continue
        lower = line.lower()
        if lower in _NON_NAME_HEADINGS:
            continue
        if _EMAIL_RE.search(line) or _PHONE_RE.search(line) or "http" in lower or "github.com" in lower or "linkedin.com" in lower:
            continue
        if any(ch.isdigit() for ch in line):
            continue
        words = line.split()
        if 1 <= len(words) <= 4 and all(any(c.isalpha() for c in w) for w in words):
            return line
    return None


_LOCATION_PAIR_RE = re.compile(
    r"\b([A-Z][a-zA-Z.-]{2,22}(?:\s+[A-Z][a-zA-Z.-]{2,18})?),\s*([A-Z]{2}|India|USA|UK|Canada|Germany|Singapore|Australia|Telangana|Karnataka|Maharashtra|Delhi|Tamil\s+Nadu|Kerala|Gujarat|California|Texas|New\s+York|Washington)\b"
)
_KNOWN_CITIES_RE = re.compile(
    r"\b(Hyderabad|Bengaluru|Bangalore|Mumbai|Pune|Chennai|Delhi|Noida|Gurugram|Kolkata|Austin|Seattle|San\s+Francisco|New\s+York|Boston|Chicago|London|Toronto|Singapore)\b",
    re.I,
)
_CGPA_KEYWORD_RE = re.compile(
    r"\b(cgpa|gpa|sgpa)\b\s*[:=\-]?\s*(\d{1,2}(?:\.\d{1,2})?)\s*(?:/\s*(\d{1,2}(?:\.\d+)?))?",
    re.I,
)
_GPA_SLASH_RE = re.compile(r"\b(\d\.\d{1,2})\s*/\s*(10(?:\.0+)?|4(?:\.0+)?)\b")
_MONTH_MAP = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}
_DATE_RANGE_RE = re.compile(
    r"(?:(?P<sm>[A-Za-z]{3,9})\s+)?(?P<sy>(?:19|20)\d{2})\s*(?:[-–—]+|to)\s*"
    r"(?:(?P<ongoing>present|current|ongoing|till\s+date|now)|"
    r"(?:(?P<em>[A-Za-z]{3,9})\s+)?\[?(?P<ey>(?:19|20)\d{2})\]?)",
    re.I,
)


def classify_confidence_status(score: float) -> str:
    if score >= 0.85:
        return "HIGH CONFIDENCE"
    if score >= 0.65:
        return "MODERATE CONFIDENCE"
    if score >= 0.40:
        return "LOW CONFIDENCE"
    return "INSUFFICIENT EVIDENCE"


def _split_entries(text: str) -> list[str]:
    if not text.strip():
        return []
    blocks = [b.strip() for b in re.split(r"\n{2,}", text.strip()) if b.strip()]
    if len(blocks) > 1:
        return blocks
    lines = [ln.strip() for ln in text.split("\n") if ln.strip()]
    return lines


def _extract_location(sections: list[SegmentedSection], raw_text: str) -> str | None:
    header_text = next((s.content_text for s in sections if s.section_type == "header_contact"), "")
    search_text = header_text or "\n".join(raw_text.split("\n")[:8])
    pair_hit = _LOCATION_PAIR_RE.search(search_text)
    if pair_hit:
        return pair_hit.group(0).strip()
    city_hit = _KNOWN_CITIES_RE.search(search_text)
    if city_hit:
        return city_hit.group(0).strip()
    return None


def _extract_cgpa_mentions(sections: list[SegmentedSection]) -> list[dict[str, object]]:
    mentions: list[dict[str, object]] = []
    seen_spans: set[tuple[str, int, int]] = set()
    for sec in sections:
        text = sec.content_text or ""
        for m in _CGPA_KEYWORD_RE.finditer(text):
            val = float(m.group(2))
            scale = float(m.group(3)) if m.group(3) else (10.0 if val > 4.2 else 4.0)
            if val <= scale and val > 0:
                key = (sec.section_type, m.start(), m.end())
                seen_spans.add(key)
                mentions.append(
                    {
                        "section": sec.section_type,
                        "label": m.group(1).upper(),
                        "value": round(val, 2),
                        "scale": round(scale, 1),
                        "raw_text": m.group(0).strip(),
                    }
                )
        for m in _GPA_SLASH_RE.finditer(text):
            if any(sec.section_type == st and not (m.end() <= s or m.start() >= e) for st, s, e in seen_spans):
                continue
            val = float(m.group(1))
            scale = float(m.group(2))
            if 0 < val <= scale:
                mentions.append(
                    {
                        "section": sec.section_type,
                        "label": "CGPA" if scale >= 9.0 else "GPA",
                        "value": round(val, 2),
                        "scale": round(scale, 1),
                        "raw_text": m.group(0).strip(),
                    }
                )
    return mentions


def _extract_date_mentions(sections: list[SegmentedSection]) -> list[dict[str, object]]:
    mentions: list[dict[str, object]] = []
    for sec in sections:
        for m in _DATE_RANGE_RE.finditer(sec.content_text or ""):
            sm_raw = (m.group("sm") or "").strip()
            em_raw = (m.group("em") or "").strip()
            sy = int(m.group("sy"))
            ey = int(m.group("ey")) if m.group("ey") else None
            ongoing = bool(m.group("ongoing"))
            sm = _MONTH_MAP.get(sm_raw.lower()) if sm_raw else None
            em = _MONTH_MAP.get(em_raw.lower()) if em_raw else None
            mentions.append(
                {
                    "section": sec.section_type,
                    "raw_text": m.group(0).strip(),
                    "start_year": sy,
                    "start_month": sm,
                    "start_month_raw": sm_raw or None,
                    "end_year": ey,
                    "end_month": em,
                    "end_month_raw": em_raw or None,
                    "is_ongoing": ongoing,
                    "ongoing_raw": (m.group("ongoing") or "").strip() or None,
                }
            )
    return mentions


@dataclass(slots=True)
class ExtractedResumeBundle:
    candidate_label: str | None
    contact_flags: dict[str, bool]
    masked_contact: dict[str, str | None]
    structured_payload: dict[str, object]
    extraction_confidence: float
    extraction_confidence_status: str
    confidence_signals: dict[str, float]
    warnings: list[ParseWarning] = field(default_factory=list)


def extract_structured_resume_entities(
    raw_text: str,
    sections: list[SegmentedSection],
    base_warnings: list[ParseWarning],
    layout_penalty: float = 0.0,
    extracted_links: list[str] | None = None,
    replacement_char_count: int = 0,
    pua_char_count: int = 0,
    hidden_text_spans: list[dict[str, object]] | None = None,
    is_builder_source: bool = False,
) -> ExtractedResumeBundle:
    """
    Extract conservative, evidence-grounded resume fields without inventing
    missing facts, skills, dates, or achievements. Computes multi-factor
    calibrated extraction confidence (never auto-100%).
    """
    warnings = list(base_warnings)
    links_list = [lnk.strip() for lnk in (extracted_links or []) if isinstance(lnk, str) and lnk.strip()]
    mailto_emails = [lnk[7:].strip() for lnk in links_list if lnk.lower().startswith("mailto:")]

    top_slice = "\n".join(raw_text.split("\n")[:15])
    links_slice = "\n".join(links_list)
    search_space = "\n".join(part for part in (top_slice, raw_text, links_slice, "\n".join(mailto_emails)) if part)

    email_match = _EMAIL_RE.search(search_space)
    phone_match = _PHONE_RE.search(top_slice + "\n" + raw_text)
    linkedin_match = _LINKEDIN_RE.search(search_space)
    github_match = _GITHUB_RE.search(search_space)

    portfolio_url: str | None = None
    for url_hit in _URL_RE.finditer(search_space):
        url_str = url_hit.group(0)
        if "linkedin.com" in url_str.lower() or "github.com" in url_str.lower():
            continue
        portfolio_url = url_str
        break

    contact_flags = {
        "has_email": email_match is not None,
        "has_phone": phone_match is not None,
        "has_linkedin": linkedin_match is not None,
        "has_github": github_match is not None,
        "has_portfolio": portfolio_url is not None,
    }
    masked_contact = {
        "email": _mask_email(email_match.group(0)) if email_match else None,
        "phone": _mask_phone(phone_match.group(0)) if phone_match else None,
        "linkedin": _mask_linkedin(linkedin_match.group(0)) if linkedin_match else None,
        "github": _mask_github(github_match.group(0)) if github_match else None,
        "portfolio": _mask_portfolio(portfolio_url) if portfolio_url else None,
    }

    candidate_label = _infer_candidate_label(sections, raw_text)
    location_value = _extract_location(sections, raw_text)

    # Detect social labels written in header without clickable link or full URL
    header_text = next((s.content_text for s in sections if s.section_type == "header_contact"), top_slice)
    unlinked_handles: list[str] = []
    if re.search(r"\blinkedin\b", header_text, re.I) and not contact_flags["has_linkedin"]:
        unlinked_handles.append("LinkedIn")
    if re.search(r"\bgithub\b", header_text, re.I) and not contact_flags["has_github"]:
        unlinked_handles.append("GitHub")

    by_type: dict[str, list[str]] = {}
    for sec in sections:
        by_type.setdefault(sec.section_type, []).append(sec.content_text)

    detected_skills = extract_skills_from_sections([(s.section_type, s.content_text) for s in sections])
    skill_list = sorted({hit.display_name for hit in detected_skills.values()})

    summary_text = "\n\n".join(by_type.get("summary", [])) or None
    education_entries = _split_entries("\n\n".join(by_type.get("education", [])))
    project_entries = _split_entries("\n\n".join(by_type.get("projects", [])))
    research_entries = _split_entries("\n\n".join(by_type.get("research", [])))
    experience_entries = _split_entries("\n\n".join(by_type.get("experience", [])))
    internship_entries = _split_entries("\n\n".join(by_type.get("internships", [])))
    certification_entries = _split_entries("\n\n".join(by_type.get("certifications", [])))
    achievement_entries = _split_entries("\n\n".join(by_type.get("achievements", [])))
    language_entries = _split_entries("\n\n".join(by_type.get("languages", [])))

    cgpa_mentions = _extract_cgpa_mentions(sections)
    date_mentions = _extract_date_mentions(sections)

    recognized_section_types = {
        s.section_type for s in sections if s.section_type not in {"header_contact", "other"}
    }
    word_count = len(raw_text.split())
    other_words = sum(len((s.content_text or "").split()) for s in sections if s.section_type == "other")
    other_ratio = (other_words / word_count) if word_count > 0 else 0.0

    if len(recognized_section_types) < 2:
        warnings.append(
            ParseWarning(
                code="MISSING_STANDARD_SECTIONS",
                severity="warning",
                message="Fewer than two standard resume headings were detected. Review and verify section blocks below.",
            )
        )
    if not contact_flags["has_email"] and not contact_flags["has_phone"]:
        warnings.append(
            ParseWarning(
                code="MISSING_CONTACT_INFO",
                severity="info",
                message="Neither email nor phone number was detected in the extracted text.",
            )
        )
    if word_count < 80:
        warnings.append(
            ParseWarning(
                code="LOW_WORD_COUNT",
                severity="warning",
                message=f"Only {word_count} words were extracted; verify whether any pages or blocks were missed.",
            )
        )

    # Multi-factor Extraction Confidence (6 weighted signals; never automatic 100%)
    if word_count >= 100:
        sig_text_cov = 0.96
    elif word_count >= 75:
        sig_text_cov = 0.92
    elif word_count >= 40:
        sig_text_cov = 0.62
    else:
        sig_text_cov = 0.25

    enc_penalty = min(0.70, replacement_char_count * 0.08 + max(0, pua_char_count - 2) * 0.02)
    sig_encoding = max(0.25, 0.98 - enc_penalty)

    sig_reading_order = max(0.35, (0.98 if is_builder_source else 0.97) - layout_penalty * 2.2)

    if len(recognized_section_types) >= 4:
        sig_sec_clarity = 0.97
    elif len(recognized_section_types) >= 2:
        sig_sec_clarity = 0.91
    elif len(recognized_section_types) == 1:
        sig_sec_clarity = 0.58
    else:
        sig_sec_clarity = 0.35
    if other_ratio > 0.30:
        sig_sec_clarity = max(0.30, sig_sec_clarity - min(0.35, (other_ratio - 0.30) * 0.65))

    if candidate_label and contact_flags["has_email"] and contact_flags["has_phone"]:
        sig_contact = 0.97
    elif contact_flags["has_email"] or contact_flags["has_phone"]:
        sig_contact = 0.84
    else:
        sig_contact = 0.42

    cgpa_values = {round(float(m["value"]), 2) for m in cgpa_mentions}
    has_cgpa_conflict = len(cgpa_values) > 1
    has_hidden = bool(hidden_text_spans)
    sig_consistency = 0.96
    if has_cgpa_conflict:
        sig_consistency -= 0.16
    if has_hidden:
        sig_consistency -= 0.18
    sig_consistency = max(0.35, sig_consistency)

    weighted = (
        0.20 * sig_text_cov
        + 0.15 * sig_encoding
        + 0.20 * sig_reading_order
        + 0.20 * sig_sec_clarity
        + 0.15 * sig_contact
        + 0.10 * sig_consistency
    )
    ceiling = 0.98 if is_builder_source else 0.97
    confidence = round(max(0.15, min(ceiling, weighted)), 2)
    confidence_status = classify_confidence_status(confidence)
    confidence_signals = {
        "text_coverage": round(sig_text_cov, 2),
        "encoding_health": round(sig_encoding, 2),
        "reading_order_certainty": round(sig_reading_order, 2),
        "section_boundary_clarity": round(sig_sec_clarity, 2),
        "contact_field_validity": round(sig_contact, 2),
        "field_consistency": round(sig_consistency, 2),
    }

    structured_payload: dict[str, object] = {
        "candidate_label": candidate_label,
        "has_location": location_value is not None,
        "location": location_value,
        "summary": summary_text,
        "education": education_entries,
        "skills": skill_list,
        "projects": project_entries,
        "research": research_entries,
        "experience": experience_entries,
        "internships": internship_entries,
        "certifications": certification_entries,
        "achievements": achievement_entries,
        "languages": language_entries,
        "cgpa_mentions": cgpa_mentions,
        "date_mentions": date_mentions,
        "clickable_links_count": len(links_list),
        "unlinked_handles": unlinked_handles,
        "hidden_text_count": len(hidden_text_spans or []),
        "hidden_text_spans": list(hidden_text_spans or [])[:5],
        "confidence_signals": confidence_signals,
        "extraction_confidence_status": confidence_status,
    }

    return ExtractedResumeBundle(
        candidate_label=candidate_label,
        contact_flags=contact_flags,
        masked_contact=masked_contact,
        structured_payload=structured_payload,
        extraction_confidence=confidence,
        extraction_confidence_status=confidence_status,
        confidence_signals=confidence_signals,
        warnings=warnings,
    )
