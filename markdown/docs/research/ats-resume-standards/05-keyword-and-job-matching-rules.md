# 05 — Keyword & Job Matching Rules

**Access Date:** 2026-11-29  
**Purpose:** Establish transparent, context-aware matching rules that prevent keyword stuffing while accurately surfacing mandatory gaps and evidence depth.

---

## 1. How Recruiters Actually Use Keywords in an ATS

Verified industry documentation (Greenhouse, Lever, Taleo, Workday recruiter guides) shows two dominant retrieval modes:
1. **Boolean / Keyword Search by Recruiters:** Hiring teams filter candidate pools by exact tokens, acronyms, or synonyms (e.g., `"PostgreSQL" OR "Postgres"`, `"Natural Language Processing" OR "NLP"`).
2. **Structured Eligibility & Knockout Questions:** Mandatory minimums (work authorization, degree completion, years of experience, specific certifications) drive screening far more decisively than raw keyword density.

---

## 2. ResumeIQ Matching Hierarchy

To avoid misleading similarity scores, ResumeIQ classifies every target skill requirement into explicit match states and evidence tiers:

### Match States
- **Exact / Canonical Match (`1.0`):** Exact case-insensitive token or punctuation-preserving match (`C++`, `C#`, `.NET`, `Node.js`, `CI/CD`).
- **Acronym / Verified Synonym Match (`0.75`):** Versioned, domain-verified equivalence (`JS` ↔ `JavaScript`, `ML` ↔ `Machine Learning`, `NLP` ↔ `Natural Language Processing`, `Postgres` ↔ `PostgreSQL`, `K8s` ↔ `Kubernetes`, `MCP` ↔ `Model Context Protocol`).
- **Related Non-Equivalent / Uncertain (`0.25`):** Adjacent technologies surfaced transparently without granting full equivalence credit (e.g., `MySQL` when JD strictly requires `PostgreSQL`, or `AWS` when JD strictly specifies `GCP`).
- **Not Found in Extracted Text (`0.0`):** Neutral wording: *"Not found in extracted resume text (absence in text does not prove lack of skill)."*

### Evidence Tiers (Where & How a Skill Appears)
1. **Explicitly Demonstrated (Project / Experience / Internship / Research):** Skill appears inside project, internship, employment, or research descriptions with concrete technical action.
2. **Summary / Objective Mention:** Skill is claimed in a high-level summary without project/work backing in that section.
3. **Listed in Skills Section Only:** Skill appears only in a comma-separated Skills inventory without demonstrated usage in Projects/Experience/Research.
4. **Uncertain / Unverified Context:** Skill token appears in an ambiguous or non-technical context.

---

## 3. Job Description Requirement Classification

When a candidate supplies a free-text job description, deterministic parsing separates:
- **Mandatory Qualifications & Technical Skills:** Triggered by cues such as *required, must have, minimum, essential, mandatory, core, proficient in*.
- **Preferred / Plus Skills:** Triggered by cues such as *preferred, nice to have, bonus, plus, familiarity with, exposure to*.
- **Experience & Education Gates:** Explicit years of experience (e.g., `2+ years`, `0–1 years`) and degree expectations (`B.Tech / B.S. / Master's`). Missing a mandatory eligibility gate is flagged **separately** so an otherwise high keyword overlap never hides a disqualifying gap.

---

## 4. Anti-Gaming & Integrity Rules
- Repeated occurrences of the same keyword across bullets or sections count **once** toward requirement coverage (no double-counting).
- Unnaturally high keyword repetition or hidden/tiny-font text triggers an explicit `KEYWORD_STUFFING_RISK` / `HIDDEN_TEXT_INDICATOR` finding.
- ResumeIQ **never** suggests adding a keyword for a skill the candidate has not practiced or demonstrated.
