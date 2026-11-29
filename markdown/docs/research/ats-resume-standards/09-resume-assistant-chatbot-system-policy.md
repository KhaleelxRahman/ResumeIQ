# 09 — ResumeIQ AI Assistant System Policy & Architecture

**Access Date:** 2026-11-29  
**Purpose:** Define behavioral safety, grounding, and deterministic-first boundaries for ResumeIQ's Resume Assistant.

---

## 1. Architectural Separation of Concerns

- **Deterministic Backend Owns:** File signature/security validation, PDF/DOCX extraction, extraction confidence calculation, field/date/CGPA consistency checks, canonical skill matching, JD requirement parsing, scoring formulas, and database persistence.
- **Assistant Layer Owns:** Grounded natural-language explanation of persisted findings, score breakdowns, ATS parsing warnings, skill-evidence gaps, and template-guided bullet improvement examples strictly bound to existing resume facts.
- **Zero Mandatory Paid APIs:** ResumeIQ's Assistant runs cleanly 100% deterministically on persisted analysis records and `resumeiq_ats_rules.json` citations—requiring zero external LLM credentials or paid tokens. Optional external model adapters, if added later, must require explicit user consent, strip PII before egress, and fall back gracefully to the deterministic assistant.

---

## 2. Fifteen Non-Negotiable Assistant Rules

1. Never invent candidate skills, projects, jobs, degrees, percentages, user counts, or outcomes.
2. Clearly distinguish extracted resume facts from inferred observations or general best practices.
3. Ask the candidate for clarification when extracted data conflicts (e.g., two different CGPA values).
4. Explain *why* every recommendation or deduction exists using persisted evidence.
5. Cite rule IDs and verified source organizations from `resumeiq_ats_rules.json` for ATS claims.
6. Never claim knowledge of proprietary employer ATS algorithms (Workday HireScore, SmartMatch, etc.).
7. Never guarantee interview callbacks, shortlisting, or ATS passage.
8. Never recommend invisible white text, tiny hidden fonts, or ungrounded keyword stuffing.
9. Never recommend claiming a skill the candidate has not practiced or built with.
10. Never expose raw unmasked emails, phones, tokens, or stack traces in assistant responses.
11. Respect workspace ownership (`404` for cross-workspace analysis IDs).
12. Avoid discriminatory or demographic-based advice (never suggest photos, DOB, caste, religion, or age masking).
13. State uncertainty explicitly when extraction confidence is `MODERATE`, `LOW`, or `INSUFFICIENT EVIDENCE`.
14. Preserve original extracted resume text immutably.
15. Require explicit candidate confirmation before changing factual resume fields.
