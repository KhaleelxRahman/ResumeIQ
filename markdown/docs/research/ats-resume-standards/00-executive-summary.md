# ResumeIQ Research Executive Summary — ATS Standards, Parsing Reality & Knowledge Foundation

**Document Version:** 1.0  
**Research Access Date:** 2026-11-29  
**Scope:** Independent public-source investigation of 10 commercial Applicant Tracking Systems (ATS), 10 resume-checking competitors, academic career standards, regulatory compliance (India DPDP Act 2023 / US EEOC / EU GDPR), and evidence-based resume evaluation methodology.

---

## 1. Core Conclusions

1. **ATS platforms are structured workflow and parsing systems—not a single automated rejection algorithm.**  
   Officially documented behavior across Greenhouse, Lever, Workday, iCIMS, SmartRecruiters, Oracle Recruiting Cloud, SAP SuccessFactors, Ashby, Oracle Taleo, and Jobvite demonstrates wide variation in file limits, parser engines (e.g., native vs. Textkernel/Sovren or RChilli), and auto-fill scope. For instance, Workday explicitly skips auto-filling `Skills` and `Languages` during candidate profile pre-fill, whereas Greenhouse enforces a `2.5 MB` parsing threshold despite allowing `100 MB` file attachments.

2. **A single universal "ATS Score" does not exist in recruitment software.**  
   No major ATS platform publishes a universal 0–100 pass/fail threshold. Commercial resume checkers (Jobscan, Resume Worded, Teal, Rezi, Enhancv, SkillSyncer, Zety, Novorésumé) compute proprietary product-specific heuristics—ranging from JD token overlap to rubric-based writing audits. ResumeIQ must therefore keep **Extraction Confidence**, **Resume Structure Score**, **Resume Quality Score**, **ATS Parsing Compatibility Estimate**, and **Job Description Match** strictly separated and transparently documented.

3. **Extraction success is distinct from candidate quality and from extraction confidence.**  
   A machine-readable PDF or DOCX that opens cleanly in PyMuPDF or `python-docx` can still exhibit reading-order ambiguity (multi-column layouts), table flattening issues, missing contact hyperlinks, replacement glyphs (`\ufffd`), contradictory academic metrics (e.g., conflicting CGPA values in different sections), or weak achievement evidence. Reporting an automatic `100%` confidence on extraction success misleads users and masks genuine parsing uncertainty.

4. **Skill keywords require contextual evidence, not raw repetition.**  
   Recruiter searches inside an ATS operate on indexed text and parsed fields, but hiring reviewers evaluate whether a skill is demonstrated in projects/experience or merely listed in a Skills block. Anti-gaming tactics (invisible white text, tiny hidden fonts, ungrounded JD copy-pasting) break trust and risk parser corruption.

5. **Fairness, privacy, and regional context are non-negotiable engineering constraints.**  
   Under US EEOC Title VII/ADA/ADEA guidance, EU GDPR Article 22, and India's Digital Personal Data Protection Act, 2023 (with DPDP Rules notified November 13, 2025), resume tools must minimize PII retention, avoid scoring on protected demographics (photos, DOB, marital status, caste, religion), distinguish missing text from lack of ability, and provide human-understandable explanations without claiming legal certification or guaranteed hiring outcomes.

---

## 2. Deliverable Index

| File | Coverage |
|---|---|
| `00-executive-summary.md` | High-level findings and architectural implications |
| `01-ats-platform-research.md` | Evidence matrix across 10 enterprise & modern ATS platforms |
| `02-resume-checker-competitor-analysis.md` | Analysis of 10 commercial resume checkers, pricing, free tiers, and UX patterns |
| `03-resume-writing-standards.md` | Academic/NACE/Harvard/MIT writing standards, action verbs, bullets, and length norms |
| `04-ats-formatting-and-parsing-rules.md` | Verified file formats, layout/column/table behavior, headers/footers, and font rules |
| `05-keyword-and-job-matching-rules.md` | Exact vs. acronym vs. synonym matching, JD segmentation, and anti-stuffing rules |
| `06-resume-error-detection-taxonomy.md` | Deterministic validation taxonomy across extraction, dates, grammar, and contradictions |
| `07-scoring-and-evaluation-framework.md` | Independent 5-metric ResumeIQ scoring specification and justification |
| `08-country-and-industry-differences.md` | Regional CV/Resume expectations (India, US, UK, EU/Europass) & privacy laws |
| `09-resume-assistant-chatbot-system-policy.md` | Grounded AI assistant behavior, zero-fabrication policy, and deterministic-first design |
| `10-resumeiq-technical-recommendations.md` | Concrete implementation roadmap mapped to ResumeIQ's Flask + React architecture |
| `11-real-resume-benchmark-protocol.md` | Synthetic ground-truth + consent-based evaluation methodology and metrics |
| `12-source-register-and-citations.md` | Complete register of cited organizations, documentation URLs, and verification dates |
| `13-research-gaps-and-unverified-claims.md` | Explicit catalog of proprietary internals, unverified marketing claims, and ATS myths |
| `resumeiq_ats_rules.json` | Machine-readable, versioned knowledge base covering all 21 ATS rule categories |
