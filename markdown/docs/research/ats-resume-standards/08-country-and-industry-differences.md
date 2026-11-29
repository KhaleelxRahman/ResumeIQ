# 08 — Country, Industry & Regulatory Differences

**Access Date:** 2026-11-29  
**Legal Disclaimer:** Informational engineering summary only—not legal advice or formal compliance certification.

---

## 1. Regional CV / Resume Expectations

| Region | Standard Document | Length Norm | Photo | DOB / Marital Status / Religion | Key Privacy & Anti-Bias Driver |
|---|---|---|---|---|---|
| **India** | Resume / CV (interchangeable) | 1–2 pages (campus/MNC); older biodata ran longer | Avoid for MNCs & tech; occasionally seen in traditional campus forms | Strip out for private tech/MNCs | DPDP Act 2023 & global MNC hiring norms |
| **United States** | Resume (corporate) / CV (academia) | 1 page (`<10 yrs` exp) or 2 pages | **Never** | **Never** | EEOC Title VII, ADA, ADEA |
| **United Kingdom** | CV | Up to 2 pages | Avoid / rarely included | **Never** | UK GDPR & Equality Act 2010 |
| **European Union** | CV / *Lebenslauf* (Europass for EU public sector) | 2 pages | Country-dependent (traditional in DE/FR; declining in MNCs) | Declining under GDPR | GDPR Art. 22 & EDPB guidance |

---

## 2. Verified Regulatory Frameworks

1. **India — Digital Personal Data Protection (DPDP) Act, 2023 & DPDP Rules, 2025 (`VERIFIED`):**
   - MeitY officially notified the **DPDP Rules, 2025** on **November 13, 2025**.
   - Staggered commencement: Rules 1, 2, 17–21 took immediate effect Nov 13, 2025; Rule 4 (Consent Managers) Nov 13, 2026; Rules 3, 5–16, 22–23 (full notice, purpose limitation, reasonable security safeguards, erasure) effective May 13, 2027.
   - **ResumeIQ Implementation Alignment:** Ephemeral workspace isolation, immediate binary file disposal, PII masking in preview/logs, explicit user-controlled deletion, and data minimization.

2. **United States — EEOC Guidance on AI & Automated Selection (`VERIFIED`):**
   - *ADA Technical Assistance* (May 2022) and *Title VII Assessing Adverse Impact* (May 2023) emphasize that automated tools remain subject to Title VII (race, color, religion, sex, national origin), ADA (disability accommodations), and ADEA (age 40+).
   - **ResumeIQ Implementation Alignment:** ResumeIQ never scores on protected traits, never infers demographics from candidate names, never penalizes career gaps/disability breaks/nontraditional education, and provides human-readable explanations.

3. **European Union — GDPR Article 22 & EDPB Guidance (`VERIFIED`):**
   - Prohibits *solely automated* decisions with legal or similarly significant effects unless narrow exceptions apply, and mandates transparency into automated logic, DPIAs, and right to human review.
   - **ResumeIQ Implementation Alignment:** Advisory decision-support tool for candidates (not an employer automated rejection gate), explicit score formulas, and clear uncertainty labels.
