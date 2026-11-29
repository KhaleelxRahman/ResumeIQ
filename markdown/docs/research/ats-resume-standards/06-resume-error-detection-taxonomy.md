# 06 — Resume Error Detection Taxonomy

**Access Date:** 2026-11-29  
**Purpose:** Define deterministic, low-false-positive finding schemas separating objective anomalies from stylistic preferences.

---

## 1. Mandatory Finding Record Schema

Every finding emitted by ResumeIQ's audit engine carries:
- `issue_id`: Unique stable identifier (e.g., `CON-CGPA-CONFLICT-01`, `WRT-SPELLING-01`, `FMT-BRACKET-UNMATCHED-01`)
- `category`: `extraction | structure | contact | writing | formatting | skills | consistency | credibility`
- `severity`: `critical | high | medium | low | informational`
- `finding_label`: `Confirmed formatting issue | Detected inconsistency | Potential concern | Missing evidence | Unable to verify | Recommendation | Positive validation`
- `affected_section`: Exact section key or document location
- `evidence_text`: Redacted/safe snippet or exact quoted anomaly
- `detection_method`: Explicit rule/regex/PDF-span/date-parser mechanism
- `explanation`: Plain-language impact statement
- `suggested_improvement`: Actionable, non-fabricating remediation
- `expected_benefit`: Clarity, parseability, or credibility benefit
- `confidence`: `0.0–1.0` detector confidence
- `false_positive_risk`: `low | medium | high`
- `safe_auto_fix`: Boolean (true only for trivial whitespace/bracket warnings; factual contradictions NEVER auto-fixed)

---

## 2. Core Deterministic Detection Categories

1. **Extraction & Document Integrity:**
   - Unicode replacement characters (`\ufffd`) or Private Use Area (`\uE000-\uF8FF`) glyph artifacts (`critical/high`)
   - Scanned/image-only or vector-outlined PDFs with zero selectable text (`critical`)
   - Multi-column reading-order uncertainty (`medium`) and table flattening (`medium`)
   - Hidden/micro/white text indicators (`critical` credibility risk)

2. **Consistency & Contradiction Detection:**
   - **Conflicting CGPA/GPA Values:** When multiple GPA/CGPA values appear across sections (e.g., `Summary` vs. `Education`), ResumeIQ reports **both exact values and their locations**, flags a `Detected inconsistency`, and requests candidate confirmation without silently choosing one.
   - **Date Anomalies:** End date preceding start date (`high`), overlapping concurrent full-time intervals (reported neutrally as `Potential concern`), inconsistent date casing/formats (`Sep 2025 - ONGOING` vs. `May 2023 -APRIL [2025]`), or missing dates.
   - **Skill-Evidence Divergence:** Skills explicitly demonstrated in Projects/Summary/Research that are omitted from the Technical Skills inventory (missed recruiter Boolean search coverage), or Skills listed exclusively without project/experience proof.

3. **Objective Language & Punctuation Defects vs. Style Preferences:**
   - **Objective errors (`low` false-positive risk):** Unmatched delimiters (`[` without `]`, `(` without `)`), orphan punctuation-only lines (`.`), truncated/incomplete bullet fragments ending abruptly on a modifier/conjunction, exact repeated/duplicate bullets, and verified technical misspellings (`Techinal`, `Recieve`, `Langauge`, `Framewrok`, `Microsft`, `Postgresql` casing anomalies noted softly).
   - **Style recommendations (`low` severity):** Weak bullet openers (*"Worked on..."*, *"Helped with..."*), passive phrasing, dense paragraph blocks without bullets, missing measurable scope/outcome.
