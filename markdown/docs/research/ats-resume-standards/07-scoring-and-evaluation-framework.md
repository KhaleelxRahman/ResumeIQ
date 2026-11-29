# 07 — Independent Scoring & Evaluation Framework

**Access Date:** 2026-11-29  
**Design Principle:** ResumeIQ **never** collapses parsing reliability, document structure, writing quality, ATS extractability, and job relevance into one opaque score. Every metric is versioned, reproducible, and independently computed.

---

## 1. Five Independent Primary Metrics

### A. Extraction Confidence (`extraction_confidence` + `extraction_confidence_status`)
- **What it measures:** Reliability of text, section, and field extraction—**not** candidate quality or job fit.
- **No automatic 100%:** Opening a PDF/DOCX cleanly never awards `1.00` by default. Computed from six measurable evidence signals:
  1. Text extraction coverage & density (`0.20`)
  2. Character encoding health — absence of `\ufffd`, control chars, or PUA glyphs (`0.20`)
  3. Layout reading-order certainty — single-column/clean flow vs. multi-column/table/header-only contact (`0.20`)
  4. Section-boundary clarity — ratio of recognized standard sections vs. unsegmented/orphan `"other"` text (`0.20`)
  5. Contact & hyperlink syntactic integrity (`0.10`)
  6. Cross-field internal consistency — absence of conflicting parsed GPA/date extraction anomalies (`0.10`)
- **Status Bands:**
  - `HIGH CONFIDENCE` (`>= 0.85`, capped `< 0.99` for heuristic extraction without external ground-truth verification; `1.0` reserved strictly for human-verified builder drafts if explicitly verified, or capped honestly)
  - `MODERATE CONFIDENCE` (`0.65 – 0.84`)
  - `LOW CONFIDENCE` (`0.40 – 0.64`)
  - `INSUFFICIENT EVIDENCE` (`< 0.40`)
  - `UNAVAILABLE` (when parsing failed or no extracted text exists)

### B. Resume Structure Score (`structure_score`, `0–100`)
- Measures section recognition, logical section ordering (adapted to `student_fresher`, `junior`, `mid`), heading clarity, field completeness, reading order, and absence of structural anomalies (duplicate headings, orphan content).
- Optional sections (`Publications`, `Research`, `Hackathons`, `Achievements`, `Languages`) **never** trigger deductions when omitted.
- Students/freshers are **never** penalized for missing formal corporate work history when Projects/Internships/Education are present.

### C. Resume Quality Score (`quality_score`, `0–100`)
Transparent ResumeIQ product rubric (adapted across 6 persisted SQLAlchemy breakdown categories plus granular writing/consistency sub-metrics so backward compatibility with existing API contracts and tests is preserved):
- `Structure & Organization` (`20 pts`)
- `Skills Evidence & Depth` (`20 pts`)
- `Education & Academic Credentials` (`15 pts`)
- `Projects & Practical Implementation` (`15 pts`)
- `Contact & Professional Presence` (`10 pts`)
- `Completeness, Writing Clarity & Consistency` (`20 pts` — combines experience/achievements, writing clarity, action verbs, error-free spelling/punctuation, and factual consistency)
- **Rule:** Same root-cause defect is never deducted twice across categories without explicit attribution; deductions and strengths are listed verbatim.

### D. ATS Parsing Compatibility Estimate (`ats_estimate`, `0–100`)
ResumeIQ technical simulation (explicitly labeled an estimate, never an employer ATS guarantee):
- `Parseability & Text Layer` (`30 pts`)
- `Standard Section Headings` (`20 pts`)
- `Machine-Readable Skill & Entity Extraction` (`35 pts`)
- `Readability & Structural Hygiene` (`15 pts`)

### E. Job Description Match (`skill_match_pct` + `job_match_breakdown`, optional)
Computed **only** when a target role, custom skill list, or job description exists:
- Weighted breakdown: Mandatory technical skills (`25%` normalized / `weight=2`), Preferred skills (`15%` / `weight=1`), Experience/Responsibility relevance (`20%`), Project/Practical evidence (`15%`), Education/Certifications (`10%`), Domain/Contextual fit (`10%`), Other explicit requirements (`5%`).
- **Mandatory Eligibility Gate:** Reported separately (`mandatory_gaps_count`, `eligibility_status`) so high preferred overlap never hides a missing required qualification.
- When no JD/role is provided: displays *"Job description not provided."*
