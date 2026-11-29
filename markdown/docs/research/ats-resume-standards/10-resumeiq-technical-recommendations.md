# 10 — ResumeIQ Technical Architecture & Implementation Plan

**Access Date:** 2026-11-29  
**Goal:** Translate verified ATS research into concrete upgrades across ResumeIQ's existing Flask + SQLAlchemy + Alembic + React + TypeScript + ReportLab codebase without breaking existing contracts.

---

## 1. Forensic Diagnosis Summary (Pre-Upgrade Baseline)

1. **100% Extraction Confidence Defect (`backend/app/parsers/entities.py`):** Previously initialized `confidence = 1.0 - layout_penalty`, returning `1.0` (`100%`) for any single-column file with `>=2` sections, `>=1` contact method, and `>=80` words—ignoring missing candidate names, unsegmented `"other"` text ratio, `\ufffd` encoding corruption, missing hyperlinks, or conflicting parsed values.
2. **Missing PDF Hyperlinks & Span Diagnostics (`backend/app/parsers/pdf_parser.py`):** Did not inspect `page.get_links()` for clickable GitHub/LinkedIn/portfolio URLs or `page.get_text("dict")` font sizes/colors for tiny/hidden text or Unicode corruption ratios.
3. **Missing Section Patterns (`backend/app/parsers/sectioner.py`):** Lacked explicit `research` / `publications` and `hackathons` / `competitions` heading recognition.
4. **Missing Contradiction, Date & Objective Writing Audits:** No cross-section CGPA conflict detector, no date ordering/format consistency checker, no unmatched bracket / orphan line / truncated bullet / common technical typo detector, and no skill-evidence distinction (*Demonstrated in Project/Experience* vs. *Listed-Only in Skills*).
5. **Single-Track Scoring & Basic JD Parsing:** Missing separate `Resume Structure Score`, explicit `Extraction Confidence Status`, `rule_set_version` lineage, mandatory vs. preferred JD parsing, and grounded explanation assistant endpoint.

---

## 2. Target Upgrade Map

- **Knowledge Base Runtime Loader:** `backend/app/nlp/ats_rules_kb.py` loading `resumeiq_ats_rules.json`.
- **Parser & Ingestion Upgrades:** `detector.py` (keep strict PDF/DOCX magic-byte/XXE/ZIP-bomb safety + `.txt` feasibility documented cleanly), `pdf_parser.py` (hyperlinks, font/color span inspection, `\ufffd` / PUA telemetry, block provenance), `sectioner.py` (research/publications & hackathons recognition + unsegmented ratio), `entities.py` (evidence-based non-100% calibrated confidence + status band + multi-link extraction + CGPA/date metadata).
- **New Deterministic Intelligence Engines:**
  - `backend/app/nlp/jd_analyzer.py`: Mandatory/preferred skill classification, experience years, education, responsibilities.
  - `backend/app/nlp/resume_auditor.py`: Structured `ValidationFinding` taxonomy (contradictory CGPA, date anomalies, unmatched brackets, typos, duplicate/truncated bullets, hidden text, keyword stuffing, skill-evidence cross-checks, positive validations).
  - `backend/app/services/assistant_service.py`: Grounded Q&A assistant backed by persisted analysis + ATS KB citations.
- **Database & API:** Backward-compatible Alembic migration adding `structure_score`, `extraction_confidence_status`, `rule_set_version`, `findings_json`, and `job_match_breakdown_json` to `analyses`, plus `POST /api/analyses/<id>/assistant`.
- **UI & ReportLab PDF:** Updated `ResultsPage.tsx`, `EditableParsePreview.tsx`, `AnalyzePage.tsx`, and `analysis_pdf_exporter.py`.
