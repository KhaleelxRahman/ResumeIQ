from __future__ import annotations

import re
from collections import Counter
from dataclasses import dataclass, field
from typing import Any

from app.nlp.skill_matcher import extract_skill_occurrences, summarize_skill_evidence


_CURATED_TYPOS: dict[str, str] = {
    "techinal": "technical",
    "experiance": "experience",
    "langauges": "languages",
    "framewroks": "frameworks",
    "enviroment": "environment",
    "managment": "management",
    "developement": "development",
    "recieve": "receive",
    "seperate": "separate",
    "occured": "occurred",
    "acheive": "achieve",
    "acheived": "achieved",
    "certficate": "certificate",
    "certficates": "certificates",
    "programing": "programming",
    "databses": "databases",
    "sucessful": "successful",
    "reponsible": "responsible",
    "collabration": "collaboration",
    "anayltics": "analytics",
    "architechture": "architecture",
    "implemeted": "implemented",
    "algoritms": "algorithms",
    "performence": "performance",
    "authentification": "authentication",
    "javasript": "javascript",
    "pyhton": "python",
    "postgress": "postgres",
    "enginnering": "engineering",
    "univeristy": "university",
    "responsibilties": "responsibilities",
}

_WEAK_VERB_RE = re.compile(
    r"^(?:-\s*)?(?:worked\s+on|helped\s+with|responsible\s+for|assisted\s+in|tasked\s+with|involved\s+in|did\s+)\b",
    re.IGNORECASE,
)
_DANGLING_BULLET_RE = re.compile(r"^-\s+.{15,}(?:,|\b(?:and|or|with|using|for|in|on|to))$", re.IGNORECASE)
_ORPHAN_PUNCT_RE = re.compile(r"^[.\-,;:•|]+$")
_FIRST_PERSON_BULLET_RE = re.compile(r"^(?:[-*•]\s*)?(?:I|My|Me|Our\s+team\s+and\s+I)\b")
_VAGUE_FILLER_RE = re.compile(r"\b(?:various\s+tasks|multiple\s+things|worked\s+on\s+stuff|many\s+more|and\s+etc\.?)\b", re.IGNORECASE)
_TRIPLE_SPACE_RE = re.compile(r"\S\s{4,}\S")


@dataclass(frozen=True, slots=True)
class ValidationFinding:
    issue_id: str
    category: str
    severity: str  # critical | high | medium | low | suggestion | positive
    finding_label: str
    affected_section: str
    evidence_text: str
    detection_method: str
    explanation: str
    suggested_improvement: str
    expected_benefit: str
    confidence: float
    false_positive_risk: str  # low | moderate | high
    safe_auto_fix: bool
    location_detail: str | None = None
    improved_example: str | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "issue_id": self.issue_id,
            "category": self.category,
            "severity": self.severity,
            "finding_label": self.finding_label,
            "affected_section": self.affected_section,
            "evidence_text": self.evidence_text,
            "detection_method": self.detection_method,
            "explanation": self.explanation,
            "suggested_improvement": self.suggested_improvement,
            "expected_benefit": self.expected_benefit,
            "confidence": self.confidence,
            "false_positive_risk": self.false_positive_risk,
            "safe_auto_fix": self.safe_auto_fix,
            "location_detail": self.location_detail,
            "improved_example": self.improved_example,
        }


@dataclass(slots=True)
class ResumeAuditReport:
    findings: list[ValidationFinding] = field(default_factory=list)
    positive_validations: list[str] = field(default_factory=list)
    skill_evidence_summary: dict[str, Any] = field(default_factory=dict)


def _has_unmatched_brackets(line: str) -> str | None:
    """Return offending snippet if a line has unbalanced [] or nested unbalanced ()."""
    # Ignore numbered list markers like "1) Item"
    check_line = re.sub(r"^\s*\d{1,2}\)\s*", "", line)
    if not check_line:
        return None
    if check_line.count("[") != check_line.count("]"):
        return check_line[:140]
    # Check parentheses balance conservatively (skip standalone smileys or URLs)
    if "http" not in check_line.lower() and check_line.count("(") != check_line.count(")"):
        return check_line[:140]
    return None


def _is_date_inverted(entry: dict[str, Any]) -> bool:
    if entry.get("is_ongoing"):
        return False
    sy = entry.get("start_year")
    ey = entry.get("end_year")
    sm = entry.get("start_month")
    em = entry.get("end_month")
    if not isinstance(sy, int) or not isinstance(ey, int):
        return False
    if ey < sy:
        return True
    if ey == sy and isinstance(sm, int) and isinstance(em, int) and em < sm:
        return True
    return False


def audit_resume_consistency_and_writing(
    *,
    raw_text: str,
    sections: list[Any],
    structured_payload: dict[str, Any],
    parse_warnings: list[dict[str, Any]],
    contact_flags: dict[str, bool],
    experience_track: str = "student_fresher",
) -> ResumeAuditReport:
    """
    Deterministic, evidence-grounded auditor inspecting cross-section
    contradictions, date chronology/style consistency, bracket/punctuation
    syntax, verified spelling defects, hidden-text indicators, unlinked
    handles, grammar/clarity signals, and skill-evidence alignment.
    Never invents candidate facts.
    """
    findings: list[ValidationFinding] = []
    positives: list[str] = []

    sec_tuples = [(str(s.section_type), str(s.content_text)) for s in sections if getattr(s, "content_text", "")]
    skill_evidence = summarize_skill_evidence(sec_tuples)

    # 1. Hidden-text or encoding warnings from parser
    warning_codes = {str(w.get("code") or "") for w in (parse_warnings or []) if isinstance(w, dict)}
    hidden_spans = structured_payload.get("hidden_text_spans") or []
    if "HIDDEN_TEXT_INDICATOR" in warning_codes or hidden_spans:
        sample_snippet = str(hidden_spans[0].get("snippet", ""))[:80] if isinstance(hidden_spans, list) and hidden_spans else "micro-font or near-white span"
        findings.append(
            ValidationFinding(
                issue_id="HIDDEN_TEXT_DETECTED",
                category="ats_parseability",
                severity="critical",
                finding_label="Hidden, Micro-Font, or Near-White Text Span Detected",
                affected_section="document_layout",
                evidence_text=f"Detected {len(hidden_spans) or 1} suspicious span(s) (e.g., '{sample_snippet}').",
                detection_method="pdf_span_inspection",
                explanation="Microscopic (<4.5pt) or near-white text can be flagged as keyword stuffing by recruiter review or automated screening checks.",
                suggested_improvement="Remove hidden text and keep all genuine skills visible in standard-sized, high-contrast body text.",
                expected_benefit="Eliminates keyword-stuffing risk and ensures clean recruiter review.",
                confidence=0.92,
                false_positive_risk="moderate",
                safe_auto_fix=False,
            )
        )

    if "ENCODING_REPLACEMENT_CHARS" in warning_codes:
        findings.append(
            ValidationFinding(
                issue_id="ENCODING_GLYPH_ANOMALIES",
                category="ats_parseability",
                severity="high",
                finding_label="Font Glyph Encoding Anomalies Detected",
                affected_section="document_layout",
                evidence_text="Replacement characters (U+FFFD) or excessive private-use glyphs appeared during extraction.",
                detection_method="pdf_span_inspection",
                explanation="Custom symbol fonts or broken ToUnicode maps corrupt extracted keywords before ATS matching runs.",
                suggested_improvement="Re-export the PDF using standard UTF-8 embedded fonts (Calibri, Arial, Inter, or Helvetica) and replace icon glyphs with plain text.",
                expected_benefit="Prevents silent keyword loss during ATS text extraction.",
                confidence=0.95,
                false_positive_risk="low",
                safe_auto_fix=False,
            )
        )
    else:
        positives.append("Clean UTF-8 text extraction with zero replacement-character glyph corruption.")

    # 2. Cross-section GPA / CGPA consistency check
    cgpa_mentions = structured_payload.get("cgpa_mentions") or []
    if isinstance(cgpa_mentions, list) and cgpa_mentions:
        distinct_gpas: dict[tuple[float, float], list[dict[str, Any]]] = {}
        for m in cgpa_mentions:
            if not isinstance(m, dict):
                continue
            val = float(m.get("value", 0))
            scale = float(m.get("scale", 10))
            distinct_gpas.setdefault((round(val, 2), round(scale, 1)), []).append(m)
        if len(distinct_gpas) > 1:
            evidence_parts = [
                f"{m['raw_text']} (in {m['section']})"
                for m in cgpa_mentions[:4]
                if isinstance(m, dict)
            ]
            findings.append(
                ValidationFinding(
                    issue_id="CONFLICTING_GPA_VALUES",
                    category="factual_consistency",
                    severity="critical",
                    finding_label="Conflicting GPA / CGPA Values Across Sections",
                    affected_section="summary & education",
                    evidence_text=" vs. ".join(evidence_parts),
                    detection_method="cross_section_comparison",
                    explanation="Different numeric CGPA/GPA figures appear in separate resume sections. Automated screeners and interviewers view conflicting academic figures as a verification red flag.",
                    suggested_improvement="Verify your official transcript and update all sections to report the exact same current CGPA/GPA value consistently.",
                    expected_benefit="Resolves cross-section factual contradiction prior to technical screening.",
                    confidence=0.96,
                    false_positive_risk="low",
                    safe_auto_fix=False,
                )
            )
        else:
            only_m = cgpa_mentions[0]
            if isinstance(only_m, dict):
                positives.append(f"Consistent academic GPA/CGPA figure reported ({only_m.get('raw_text')}).")

    # 3. Date chronology & formatting consistency
    date_mentions = structured_payload.get("date_mentions") or []
    if isinstance(date_mentions, list) and date_mentions:
        inverted = [d for d in date_mentions if isinstance(d, dict) and _is_date_inverted(d)]
        if inverted:
            first_inv = inverted[0]
            findings.append(
                ValidationFinding(
                    issue_id="INVERTED_DATE_RANGE",
                    category="date_chronology",
                    severity="high",
                    finding_label="Reversed or Invalid Date Range",
                    affected_section=str(first_inv.get("section") or "experience"),
                    evidence_text=str(first_inv.get("raw_text") or ""),
                    detection_method="deterministic_regex",
                    explanation="The end date appears earlier than the start date, which breaks timeline parsers and raises chronological errors.",
                    suggested_improvement="Correct the start and end month/year so every entry follows chronological Start - End order.",
                    expected_benefit="Ensures accurate automated tenure and graduation calculation.",
                    confidence=0.97,
                    false_positive_risk="low",
                    safe_auto_fix=False,
                )
            )

        bracketed_dates = [
            d for d in date_mentions if isinstance(d, dict) and "[" in str(d.get("raw_text") or "")
        ]
        if bracketed_dates:
            findings.append(
                ValidationFinding(
                    issue_id="BRACKETED_DATE_FORMAT",
                    category="date_chronology",
                    severity="medium",
                    finding_label="Square-Bracketed Date Tokens",
                    affected_section=str(bracketed_dates[0].get("section") or "education"),
                    evidence_text=", ".join(str(b.get("raw_text")) for b in bracketed_dates[:3]),
                    detection_method="deterministic_regex",
                    explanation="Wrapping years or months in square brackets (e.g., [2025]) looks like an unedited template placeholder and can disrupt ATS date extractors.",
                    suggested_improvement="Remove square brackets around dates and format uniformly as 'MMM YYYY - MMM YYYY' (e.g., 'May 2023 - Apr 2025').",
                    expected_benefit="Improves date-range parsing reliability across ATS platforms.",
                    confidence=0.95,
                    false_positive_risk="low",
                    safe_auto_fix=True,
                )
            )

        # Detect mixed casing or spacing styles across date ranges (e.g., ALL CAPS vs Title Case, -APRIL)
        raw_dates = [str(d.get("raw_text") or "") for d in date_mentions if isinstance(d, dict)]
        has_all_caps_month_or_status = any(
            re.search(r"\b(?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER|ONGOING|PRESENT|CURRENT)\b", rd)
            and rd != rd.title()
            for rd in raw_dates
        )
        has_title_month_or_status = any(
            re.search(r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|Present|Ongoing|Current)\b", rd)
            for rd in raw_dates
        )
        has_missing_hyphen_space = any(re.search(r"-[A-Za-z0-9]", rd) for rd in raw_dates)
        if (has_all_caps_month_or_status and has_title_month_or_status) or has_missing_hyphen_space:
            findings.append(
                ValidationFinding(
                    issue_id="INCONSISTENT_DATE_FORMATTING",
                    category="date_chronology",
                    severity="medium",
                    finding_label="Inconsistent Date Casing or Spacing",
                    affected_section="timeline_entries",
                    evidence_text=" | ".join(raw_dates[:4]),
                    detection_method="deterministic_regex",
                    explanation="Date ranges mix casing styles (e.g., ALL-CAPS months/status vs. abbreviated Title Case) or omit spacing around hyphens.",
                    suggested_improvement="Standardize all dates to one format throughout the resume (e.g., 'Sep 2025 - Present', 'May 2023 - Apr 2025').",
                    expected_benefit="Creates clean visual polish and reliable timeline extraction.",
                    confidence=0.90,
                    false_positive_risk="low",
                    safe_auto_fix=True,
                )
            )

    # 4. Line-level syntax, unmatched brackets, orphan punctuation, duplicates, weak verbs, style clarity
    bracket_hits: list[tuple[str, str, int]] = []
    orphan_hits: list[tuple[str, str, int]] = []
    typo_hits: list[tuple[str, str, str, int, str]] = []
    duplicate_lines: list[tuple[str, str, int]] = []
    dangling_hits: list[tuple[str, str, int]] = []
    weak_verb_hits: list[tuple[str, str, int]] = []
    first_person_hits: list[tuple[str, str, int]] = []
    vague_filler_hits: list[tuple[str, str, int]] = []
    whitespace_hits: list[tuple[str, str, int]] = []
    seen_norm_lines: dict[str, str] = {}
    work_bullet_count = 0
    quantified_work_bullets = 0

    for sec in sections:
        sec_type = str(getattr(sec, "section_type", "other"))
        content = str(getattr(sec, "content_text", "") or "")
        for line_idx, raw_line in enumerate(content.splitlines(), start=1):
            line = raw_line.strip()
            if not line:
                continue

            if _ORPHAN_PUNCT_RE.match(line):
                orphan_hits.append((sec_type, line, line_idx))
                continue

            bad_bracket = _has_unmatched_brackets(line)
            if bad_bracket:
                bracket_hits.append((sec_type, bad_bracket, line_idx))

            for token_match in re.finditer(r"\b([A-Za-z]{5,})\b", line):
                word = token_match.group(1)
                low = word.lower()
                if low in _CURATED_TYPOS:
                    typo_hits.append((sec_type, word, _CURATED_TYPOS[low], line_idx, line[:120]))

            if sec_type not in {"header_contact", "other"} and "|" not in line and _TRIPLE_SPACE_RE.search(line):
                whitespace_hits.append((sec_type, line[:120], line_idx))

            if _VAGUE_FILLER_RE.search(line):
                vague_filler_hits.append((sec_type, line[:120], line_idx))

            norm_key = re.sub(r"[^a-z0-9]+", " ", line.lower()).strip()
            if len(norm_key) >= 40:
                if norm_key in seen_norm_lines:
                    duplicate_lines.append((sec_type, line[:120], line_idx))
                else:
                    seen_norm_lines[norm_key] = sec_type

            if sec_type in {"projects", "experience", "internships", "research"}:
                if len(line.split()) >= 5:
                    work_bullet_count += 1
                    if re.search(r"\b\d+(?:\.\d+)?%|\b\d{2,}\b|\b\d+x\b|\b\d+\s*(?:ms|s|sec|users|requests|tests)\b", line, re.IGNORECASE):
                        quantified_work_bullets += 1
                if _WEAK_VERB_RE.match(line):
                    weak_verb_hits.append((sec_type, line[:120], line_idx))
                if _DANGLING_BULLET_RE.match(line):
                    dangling_hits.append((sec_type, line[:120], line_idx))
                if _FIRST_PERSON_BULLET_RE.match(line):
                    first_person_hits.append((sec_type, line[:120], line_idx))

    if bracket_hits:
        sec_name, snippet, line_idx = bracket_hits[0]
        findings.append(
            ValidationFinding(
                issue_id="UNMATCHED_BRACKET_SYNTAX",
                category="writing_formatting",
                severity="medium",
                finding_label="Unmatched Bracket or Parenthesis Syntax",
                affected_section=sec_name,
                evidence_text=snippet,
                detection_method="deterministic_regex",
                explanation="Unclosed '[' or '(' delimiters look unproofread and can mis-split degree/project labels during parsing.",
                suggested_improvement="Balance or remove unmatched brackets/parentheses (for example, 'B.Tech in CSE (AI & ML)' instead of '[CSE(AI&ML)').",
                expected_benefit="Improves readability and prevents parser delimiter errors.",
                confidence=0.94,
                false_positive_risk="low",
                safe_auto_fix=True,
                location_detail=f"Section '{sec_name}', line {line_idx}",
                improved_example=snippet.replace("[", "").replace("]", "") + (")" if snippet.count("(") > snippet.count(")") else ""),
            )
        )

    if orphan_hits:
        sec_name, tok, line_idx = orphan_hits[0]
        findings.append(
            ValidationFinding(
                issue_id="ORPHAN_PUNCTUATION_LINE",
                category="writing_formatting",
                severity="medium",
                finding_label="Stray Punctuation Artifact Line",
                affected_section=sec_name,
                evidence_text=f"Standalone punctuation line '{tok}' ({len(orphan_hits)} occurrence(s))",
                detection_method="deterministic_regex",
                explanation="Isolated dots or punctuation lines typically result from stray PDF layout artifacts or extra line breaks.",
                suggested_improvement="Remove standalone punctuation-only lines before exporting your final PDF.",
                expected_benefit="Keeps resume formatting crisp and distraction-free.",
                confidence=0.96,
                false_positive_risk="low",
                safe_auto_fix=True,
                location_detail=f"Section '{sec_name}', line {line_idx}",
            )
        )

    if typo_hits:
        sec_name, found_w, corr_w, line_idx, snippet = typo_hits[0]
        findings.append(
            ValidationFinding(
                issue_id="OBJECTIVE_SPELLING_ERROR",
                category="writing_formatting",
                severity="medium",
                finding_label="Verified Spelling Error Detected",
                affected_section=sec_name,
                evidence_text=f"Found '{found_w}' -> should be '{corr_w}' ({len(typo_hits)} spelling issue(s))",
                detection_method="deterministic_regex",
                explanation="Mechanical spelling typos in headings, publications, or bullets signal low attention to detail during technical screening.",
                suggested_improvement=f"Replace '{found_w}' with '{corr_w}' (and proofread remaining headings and bullets).",
                expected_benefit="Eliminates preventable spelling deductions in recruiter review.",
                confidence=0.98,
                false_positive_risk="low",
                safe_auto_fix=True,
                location_detail=f"Section '{sec_name}', line {line_idx}",
                improved_example=re.sub(rf"\b{re.escape(found_w)}\b", corr_w, snippet),
            )
        )
    else:
        positives.append("Zero common technical spelling typos detected across parsed sections.")

    if duplicate_lines:
        sec_name, snippet, line_idx = duplicate_lines[0]
        findings.append(
            ValidationFinding(
                issue_id="DUPLICATE_BULLET_LINE",
                category="writing_formatting",
                severity="medium",
                finding_label="Duplicate Line or Bullet Content",
                affected_section=sec_name,
                evidence_text=snippet,
                detection_method="cross_section_comparison",
                explanation="Repeating identical sentences or bullets wastes limited single-page real estate without adding new signal.",
                suggested_improvement="Remove the duplicated line or replace it with a distinct engineering responsibility or verified outcome.",
                expected_benefit="Increases information density without inflating word count.",
                confidence=0.93,
                false_positive_risk="low",
                safe_auto_fix=False,
                location_detail=f"Section '{sec_name}', line {line_idx}",
            )
        )

    if weak_verb_hits:
        sec_name, snippet, line_idx = weak_verb_hits[0]
        findings.append(
            ValidationFinding(
                issue_id="WEAK_ACTION_VERBS",
                category="writing_formatting",
                severity="low",
                finding_label="Passive or Weak Bullet Openings",
                affected_section=sec_name,
                evidence_text=snippet,
                detection_method="deterministic_regex",
                explanation="Phrases like 'Worked on' or 'Responsible for' understate individual engineering ownership compared with active technical verbs.",
                suggested_improvement="Start bullets with specific verbs describing what you actually did (e.g., Built, Implemented, Engineered, Analyzed, Automated).",
                expected_benefit="Communicates clearer technical ownership to hiring managers.",
                confidence=0.88,
                false_positive_risk="low",
                safe_auto_fix=False,
                location_detail=f"Section '{sec_name}', line {line_idx}",
                improved_example="- Engineered and tested [module/feature] using [your verified stack] to deliver [verified outcome].",
            )
        )

    if first_person_hits:
        sec_name, snippet, line_idx = first_person_hits[0]
        findings.append(
            ValidationFinding(
                issue_id="FIRST_PERSON_PRONOUNS_IN_BULLETS",
                category="writing_formatting",
                severity="low",
                finding_label="First-Person Pronouns in Resume Bullets",
                affected_section=sec_name,
                evidence_text=snippet,
                detection_method="deterministic_regex",
                explanation="Standard technical resumes omit 'I', 'My', and 'Me' in bullets, starting directly with an action verb for tighter scannability.",
                suggested_improvement="Remove leading first-person pronouns and begin directly with a past-tense engineering verb.",
                expected_benefit="Aligns bullet phrasing with standard ATS and recruiter conventions.",
                confidence=0.90,
                false_positive_risk="low",
                safe_auto_fix=False,
                location_detail=f"Section '{sec_name}', line {line_idx}",
                improved_example="- Built [system/component] instead of 'I built [system/component]'.",
            )
        )

    if vague_filler_hits:
        sec_name, snippet, line_idx = vague_filler_hits[0]
        findings.append(
            ValidationFinding(
                issue_id="VAGUE_PHRASING_DETECTED",
                category="writing_formatting",
                severity="low",
                finding_label="Vague or Non-Specific Phrasing Detected",
                affected_section=sec_name,
                evidence_text=snippet,
                detection_method="deterministic_regex",
                explanation="Phrases such as 'various tasks', 'many more', or 'and etc.' hide concrete technologies and make ATS keyword matching harder.",
                suggested_improvement="Replace vague catch-alls with the exact verified tools, endpoints, or deliverables you worked on.",
                expected_benefit="Replaces filler words with searchable engineering signal.",
                confidence=0.87,
                false_positive_risk="low",
                safe_auto_fix=False,
                location_detail=f"Section '{sec_name}', line {line_idx}",
            )
        )

    if whitespace_hits:
        sec_name, snippet, line_idx = whitespace_hits[0]
        findings.append(
            ValidationFinding(
                issue_id="INCONSISTENT_WHITESPACE_TOKENS",
                category="writing_formatting",
                severity="low",
                finding_label="Irregular Multi-Space Gaps in Extracted Prose",
                affected_section=sec_name,
                evidence_text=snippet,
                detection_method="deterministic_regex",
                explanation="Large internal space runs inside lines often come from manual space-bar alignment or multi-column tab stops that shift across ATS parsers.",
                suggested_improvement="Use single spaces between words and structural line alignment rather than manual spacing.",
                expected_benefit="Prevents broken token concatenation across ATS parsers.",
                confidence=0.82,
                false_positive_risk="moderate",
                safe_auto_fix=True,
                location_detail=f"Section '{sec_name}', line {line_idx}",
            )
        )

    if dangling_hits:
        sec_name, snippet, line_idx = dangling_hits[0]
        findings.append(
            ValidationFinding(
                issue_id="TRUNCATED_BULLET_PHRASE",
                category="writing_formatting",
                severity="low",
                finding_label="Potentially Truncated Bullet Ending",
                affected_section=sec_name,
                evidence_text=snippet,
                detection_method="deterministic_regex",
                explanation="A bullet line ends on a conjunction or trailing preposition/comma, suggesting text cut off across page/line breaks.",
                suggested_improvement="Verify the complete sentence in your source document and close the bullet cleanly.",
                expected_benefit="Prevents incomplete project descriptions.",
                confidence=0.80,
                false_positive_risk="moderate",
                safe_auto_fix=False,
                location_detail=f"Section '{sec_name}', line {line_idx}",
            )
        )

    if work_bullet_count >= 3 and quantified_work_bullets == 0:
        findings.append(
            ValidationFinding(
                issue_id="UNQUANTIFIED_PROJECT_IMPACT",
                category="achievement_quality",
                severity="suggestion",
                finding_label="Add Measurable Scope Where Available",
                affected_section="projects_or_experience",
                evidence_text=f"Evaluated {work_bullet_count} project/experience lines without explicit numeric scale or benchmark figures.",
                detection_method="deterministic_regex",
                explanation="Even modest verified figures (dataset size, endpoint count, test pass rate, or latency measured) help reviewers gauge project complexity.",
                suggested_improvement="Where genuinely measured in your work, add factual counts or test metrics (never invent numbers).",
                expected_benefit="Strengthens recruiter comprehension of technical scope.",
                confidence=0.84,
                false_positive_risk="low",
                safe_auto_fix=False,
                improved_example="- Built REST API across 14 endpoints with 92% automated pytest coverage.",
            )
        )

    # 5. Unlinked social handles / contact completeness
    unlinked_handles = structured_payload.get("unlinked_handles") or []
    clickable_count = int(structured_payload.get("clickable_links_count") or 0)
    if unlinked_handles:
        handles_str = ", ".join(str(h) for h in unlinked_handles)
        findings.append(
            ValidationFinding(
                issue_id="UNLINKED_SOCIAL_HANDLE",
                category="contact_links",
                severity="medium",
                finding_label="Profile Label Without Extractable URL / Hyperlink",
                affected_section="header_contact",
                evidence_text=f"Text mentions '{handles_str}', but no full URL or clickable PDF hyperlink annotation was extracted.",
                detection_method="deterministic_regex",
                explanation="Writing 'LinkedIn' or 'GitHub' as plain text without an embedded link or full URL prevents plain-text ATS extractors and printed reviews from resolving your profile.",
                suggested_improvement="Include the full clickable URL (e.g., linkedin.com/in/yourhandle, github.com/yourhandle) in your header.",
                expected_benefit="Makes technical profiles verifiable in both PDF viewers and plain-text ATS parsers.",
                confidence=0.89,
                false_positive_risk="low",
                safe_auto_fix=False,
                location_detail="Header contact block",
                improved_example="github.com/yourhandle · linkedin.com/in/yourhandle",
            )
        )
    elif contact_flags.get("has_linkedin") or contact_flags.get("has_github"):
        link_note = f" ({clickable_count} clickable hyperlink annotation(s) preserved)" if clickable_count > 0 else ""
        positives.append(f"Verified recruiter-accessible profile URLs{link_note}.")

    # 6. Skill evidence cross-check (demonstrated vs listed-only)
    not_listed = list(skill_evidence.get("demonstrated_not_listed") or [])
    if not_listed and skill_evidence.get("has_skills_section"):
        preview = ", ".join(not_listed[:8])
        findings.append(
            ValidationFinding(
                issue_id="DEMONSTRATED_SKILLS_OMITTED_FROM_SKILLS_SECTION",
                category="skill_evidence",
                severity="high",
                finding_label="Demonstrated Skills Missing From Dedicated Skills Section",
                affected_section="skills",
                evidence_text=f"{len(not_listed)} skill(s) evidenced in Summary/Projects/Experience are absent from Technical Skills: {preview}.",
                detection_method="skill_taxonomy_xref",
                explanation="Some ATS indexers weight or scan only the Technical Skills section for keyword filtering; tools proven in your projects can be missed if omitted there.",
                suggested_improvement=f"Add verified skills you already demonstrated ({preview}) into your categorized Technical Skills section.",
                expected_benefit="Aligns project proof with ATS skill-section indexing immediately.",
                confidence=0.92,
                false_positive_risk="low",
                safe_auto_fix=True,
                location_detail="Section 'skills'",
            )
        )

    listed_only = list(skill_evidence.get("listed_only_skills") or [])
    if len(listed_only) >= 5:
        preview_lo = ", ".join(listed_only[:8])
        findings.append(
            ValidationFinding(
                issue_id="UNSUBSTANTIATED_LISTED_SKILLS",
                category="skill_evidence",
                severity="low",
                finding_label="Skills Listed Without Project or Experience Proof",
                affected_section="skills",
                evidence_text=f"{len(listed_only)} listed skill(s) have no mention in Projects/Experience/Research: {preview_lo}.",
                detection_method="skill_taxonomy_xref",
                explanation="Recruiters discount long skill lists that lack backing evidence in project, internship, or research descriptions.",
                suggested_improvement="For your strongest skills in this list, briefly name how you applied them inside a project or internship bullet (only for real work completed).",
                expected_benefit="Increases skill credibility during technical interviews.",
                confidence=0.85,
                false_positive_risk="low",
                safe_auto_fix=False,
                location_detail="Section 'skills'",
            )
        )

    # 7. Track-aware core section completeness & heading clarity
    sec_types = {str(getattr(s, "section_type", "")).lower() for s in sections}
    if experience_track in {"junior", "mid"} and not sec_types.intersection({"experience", "internships"}):
        findings.append(
            ValidationFinding(
                issue_id="MISSING_CORE_SECTIONS_FOR_TRACK",
                category="section_structure",
                severity="high",
                finding_label="Missing Experience History for Selected Track",
                affected_section="experience",
                evidence_text=f"Track '{experience_track}' expects an Experience or Internships section, but parsed sections were: {', '.join(sorted(sec_types)) or 'none'}.",
                detection_method="track_rule_validation",
                explanation="Junior and mid-level screenings expect chronological work experience headings; if applying as a current student, switch track to Student / Fresher or Internship.",
                suggested_improvement="Add a dedicated Experience section or select the Student / Fresher / Internship evaluation track for accurate calibration.",
                expected_benefit="Aligns scoring rubric with your genuine career stage.",
                confidence=0.94,
                false_positive_risk="low",
                safe_auto_fix=False,
            )
        )

    total_words = max(1, len((raw_text or "").split()))
    other_words = sum(
        len((getattr(s, "content_text", "") or "").split())
        for s in sections
        if str(getattr(s, "section_type", "")).lower() == "other"
    )
    if other_words > 30 and (other_words / total_words) > 0.25:
        findings.append(
            ValidationFinding(
                issue_id="NON_STANDARD_HEADINGS_OVERLOAD",
                category="section_structure",
                severity="medium",
                finding_label="Large Portion of Content Under Non-Standard Headings",
                affected_section="other",
                evidence_text=f"{other_words} of {total_words} words ({round((other_words / total_words) * 100)}%) fell outside standard ATS section headings.",
                detection_method="section_classifier",
                explanation="Creative or unconventional section titles cause ATS parsers to group experience or skills into unindexed 'Other' blocks.",
                suggested_improvement="Rename headings to standard labels: Summary, Education, Technical Skills, Projects, Experience, Certifications.",
                expected_benefit="Significantly raises section classification accuracy across Workday, Greenhouse, and Lever.",
                confidence=0.89,
                false_positive_risk="low",
                safe_auto_fix=False,
            )
        )

    # 8. Keyword repetition check (across narrative/skills sections with URLs stripped)
    non_header_cleaned = [
        (
            st,
            re.sub(r"https?://\S+|(?:github|linkedin)\.com/\S+", " ", t, flags=re.IGNORECASE),
        )
        for st, t in sec_tuples
        if st != "header_contact"
    ]
    skill_occs_raw: Counter[str] = Counter()
    for _key, hits in extract_skill_occurrences(non_header_cleaned).items():
        counted_sections: set[str] = set()
        for h in hits:
            if h.section in counted_sections:
                continue
            counted_sections.add(h.section)
            sec_body = next((t for st, t in non_header_cleaned if st == h.section), "")
            if h.matched_alias.isalnum():
                count_in_sec = len(re.findall(rf"\b{re.escape(h.matched_alias)}\b", sec_body, re.I))
            else:
                count_in_sec = 1
            skill_occs_raw[h.display_name] += max(1, count_in_sec)
    overused = [(sk, cnt) for sk, cnt in skill_occs_raw.most_common(3) if cnt >= 8]
    if overused:
        overused_str = ", ".join(f"{sk} ({cnt}x)" for sk, cnt in overused)
        findings.append(
            ValidationFinding(
                issue_id="EXCESSIVE_KEYWORD_REPETITION",
                category="keyword_density",
                severity="medium",
                finding_label="High Repetition of Specific Keywords",
                affected_section="multiple",
                evidence_text=f"Repeated keyword frequency detected: {overused_str}.",
                detection_method="skill_taxonomy_xref",
                explanation="Repeating identical keywords excessively across every bullet reads repetitively to human reviewers and can resemble keyword stuffing.",
                suggested_improvement="Mention core technologies cleanly in Technical Skills and focus project bullets on distinct engineering outcomes.",
                expected_benefit="Improves human readability while maintaining ATS skill match.",
                confidence=0.84,
                false_positive_risk="moderate",
                safe_auto_fix=False,
            )
        )

    # Positive structural/content highlights
    if "research" in sec_types:
        positives.append("Includes dedicated Research / Publications section.")
    if "projects" in sec_types:
        positives.append("Includes Projects section demonstrating hands-on engineering work.")
    if "education" in sec_types:
        positives.append("Includes dedicated Education section.")

    core_standard_found = sorted(
        sec_types.intersection({"summary", "education", "skills", "projects", "experience", "internships", "research"})
    )
    if len(core_standard_found) >= 3 and "ENCODING_REPLACEMENT_CHARS" not in warning_codes:
        findings.append(
            ValidationFinding(
                issue_id="VERIFIED_STANDARD_ATS_STRUCTURE",
                category="section_structure",
                severity="positive",
                finding_label="Clean ATS-Compatible Section Taxonomy Verified",
                affected_section=", ".join(core_standard_found),
                evidence_text=f"Recognized {len(core_standard_found)} standard ATS sections cleanly ({', '.join(core_standard_found)}).",
                detection_method="section_classifier",
                explanation="Standardized headings allow automated ATS parsers to map education, technical skills, and work history reliably.",
                suggested_improvement="Preserve these exact heading labels when updating future versions.",
                expected_benefit="Maintains high parseability across major ATS platforms.",
                confidence=0.95,
                false_positive_risk="low",
                safe_auto_fix=False,
            )
        )

    severity_rank = {"critical": 0, "high": 1, "medium": 2, "low": 3, "suggestion": 4, "positive": 5, "info": 6}
    findings.sort(key=lambda f: severity_rank.get(f.severity, 7))

    return ResumeAuditReport(
        findings=findings,
        positive_validations=positives,
        skill_evidence_summary=skill_evidence,
    )
