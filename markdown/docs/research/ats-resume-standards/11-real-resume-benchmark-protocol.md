# 11 — Synthetic & Consent-Based Resume Benchmark Protocol

**Access Date:** 2026-11-29  
**Objective:** Measure extraction, sectioning, skill-matching, date parsing, and confidence calibration empirically without relying on unverified anecdotes.

---

## 1. Synthetic Labeled Benchmark Coverage

ResumeIQ's automated benchmark suite (`backend/tests/test_benchmark_accuracy.py`) evaluates deterministic outputs against manually labeled ground-truth fixtures across:
1. Student/fresher single-column PDF resume
2. Experienced multi-role technical resume
3. Academic/research CV with Publications & Research headings
4. Multi-column layout PDF (testing reading-order warnings and confidence reduction)
5. DOCX resume using structured tables and header-only contact info
6. Unconventional headings (`Core Technical Stack`, `Built Systems`, `Academic Record`)
7. Sparse/missing-section resume (verifying missing fields are never hallucinated)
8. Contradictory CGPA & inconsistent/inverted date ranges
9. Punctuation-sensitive & similar non-equivalent skills (`C`, `C++`, `C#`, `.NET`, `Node.js`, `PostgreSQL` vs. `MySQL`)
10. Scanned image-only & vector-outlined PDFs (`422 SCANNED_PDF_DETECTED`)
11. Hidden tiny/white-text keyword stuffing PDF
12. Unicode/hyphenation/replacement-character degradation fixture

---

## 2. Measured Evaluation Metrics

- **Precision / Recall / F1 Score:** Computed across extracted skills, detected sections, and contact fields against ground truth.
- **Exact-Match Accuracy:** Email, phone, candidate header, and canonical skill-set match ratios.
- **Section Classification Accuracy:** Correct canonical mapping rate across all test sections.
- **Date Anomaly Detection Rate:** Recall/precision on conflicting CGPA values and malformed/inverted dates.
- **False-Positive / False-Negative Rates:** Explicitly tracked on contradiction and error detectors.
- **Confidence Calibration Check:** Verifies degraded documents (multi-column, `\ufffd` corruption, header-only contact, sparse sections) always score strictly lower `extraction_confidence` than clean single-column documents, and clean documents never default blindly to `1.00` without verified completeness signals.
- **Reproducibility:** Repeated runs on identical inputs with the same `rule_set_version` produce bitwise-identical scores and findings.

---

## 3. Consent-Based Real-World Benchmark Protocol (10–30 Resumes)

When evaluating real candidate documents (authorized reference files or consented student opt-in cohorts):
1. Strip or mask direct PII before generating aggregate metrics tables.
2. Never upload private resumes to external third-party commercial checkers or unapproved SaaS APIs.
3. Compare external scores (when provided by the candidate) strictly as reference observations—never tune or inflate ResumeIQ weights to mimic a competitor score.
