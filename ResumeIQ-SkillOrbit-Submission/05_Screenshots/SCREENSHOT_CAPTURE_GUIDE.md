# ResumeIQ — Live Application Screenshot Capture Guide

This guide documents all genuine application screenshots captured directly from the **live production frontend** ([`https://resume-iq-xi-two.vercel.app/`](https://resume-iq-xi-two.vercel.app/)) connected to the live Render Flask backend ([`https://resumeiq-kcnz.onrender.com`](https://resumeiq-kcnz.onrender.com)) and Neon PostgreSQL database.

---

## Capture Methodology & Privacy Rules

- **Capture Date:** `2026-12-01`
- **Browser & Viewport:** Headless Chromium via `@playwright/cli` at standardized **`1440 x 900`** desktop viewport (`scale: "css"`, PNG format)
- **Data Used:** Strictly **synthetic sample data** (`Synthetic Fresher Sample — Data Analyst` seeded in `samples_seed.json`, and synthetic student `"Alex Morgan"`, `alex.morgan@example.edu`, `+91 90000 00000`) — **zero personal student information, private resumes, tokens, or secrets** appear in any image.
- **Verification:** Every captured PNG in `docs/screenshots/` was opened and visually inspected for text readability, complete UI loading (no stuck skeletons or unintended dialogs), and zero horizontal overflow.

---

## Captured Screenshots Inventory (`docs/screenshots/`)

| # | Required Feature | Captured File Path | Live Route / Source | Verified Visual Contents | Status |
|---|---|---|---|---|---|
| **1** | **Landing Page** | `docs/screenshots/01_landing_page.png` | `/` (`https://resume-iq-xi-two.vercel.app/`) | Editorial hero typography, *Analyze My Resume* / *Open Resume Builder* CTAs, Zero Binary Retention note, and rendered interactive 3D/Visual stage | **CAPTURED & VERIFIED** |
| **2** | **Resume Upload Interface** | `docs/screenshots/02_resume_upload_interface.png` | `/analyze` | *Upload & Parse Studio*, 5 MB PDF/DOCX dropzone (`Choose file`), workspace sample list, `EditableParsePreview` with `100% HIGH CONFIDENCE` badge, masked contacts, and 11 detected canonical skills | **CAPTURED & VERIFIED** |
| **3** | **Role Selection** | `docs/screenshots/03_role_selection.png` | `/results` | *Configure Resume Evaluation* panel with 4 mode tabs (*Career Role*, *Job Description*, *Custom Skills*, *General Audit*), *Candidate Track* dropdown, and *Target Career Role* (*AI Engineer*) | **CAPTURED & VERIFIED** |
| **4** | **Analysis in Progress** | `docs/screenshots/04_analysis_in_progress.png` | `/results` | Active evaluation submission showing disabled `Evaluating...` state and loading summary card skeletons during live Render API call | **CAPTURED & VERIFIED** |
| **5** | **Resume Quality Score** | `docs/screenshots/05_resume_quality_score.png` | `/results/:analysisId` | Top evaluation cards (`72/100` Quality, `78/100` Structure, `84/100` ATS Estimate, `43%` AI Engineer Match) and 8-Dimension Independent Evaluation Profile | **CAPTURED & VERIFIED** |
| **6** | **ATS Compatibility Results** | `docs/screenshots/06_ats_compatibility_results.png` | `/results/:analysisId` | Side-by-side **Quality Category Breakdown** (Strengths + Deductions) and **ATS Parseability Breakdown** (`30/30`, `12/20`, `32/35`, `10/15`) with Evaluation Notes & Sub-Metrics | **CAPTURED & VERIFIED** |
| **7** | **Matched & Missing Skills** | `docs/screenshots/07_matched_missing_skills.png` | `/results/:analysisId` | **Skill Proof & Listing Audit** (Demonstrated in Work vs Listed Only) and **Skill Evidence & Keyword Gaps** filterable matrix showing matched snippets (`Python`, `Pandas`, `NumPy`, `Git`, `SQL`) and gaps (`Machine Learning`, `NLP`, `Scikit-learn`, etc.) | **CAPTURED & VERIFIED** |
| **8** | **Smart Feedback** | `docs/screenshots/08_smart_feedback.png` | `/results/:analysisId` | **Prioritized Recommendations** (`All (7)`, `High (2)`, `Medium (5)`, `Low (0)`) displaying Observed Evidence, Recommended Action, and template Practical Example Patterns | **CAPTURED & VERIFIED** |
| **9** | **Dashboard / History** | `docs/screenshots/09_dashboard_history.png` | `/history` | **Resume Version & Analysis History** with 4 KPI cards (`1` Saved Analysis, `72/100` Highest Quality, `84/100` Latest ATS, `43%` Average Match) and persisted table row (`View` + `PDF` export buttons) | **CAPTURED & VERIFIED** |
| **10** | **Resume Builder** | `docs/screenshots/10_resume_builder.png` | `/builder` | **Student Resume Builder** loaded with 5-section *Student Starter*, synthetic `"Alex Morgan"` contact info, Summary & Skills populated inside **Swiss Technical** `Live Document Preview` | **CAPTURED & VERIFIED** |
| **11** | **Template Selection** | `docs/screenshots/11_template_selection.png` | `/builder` | `ATS Template` switched cleanly to **Academic Editorial**, showing live paper preview re-styled with centered serif typography (`ALEX MORGAN`) while preserving all entered content | **CAPTURED & VERIFIED** |
| **12** | **Exported Resume PDF** | `docs/screenshots/12_exported_resume_pdf.png` | Render `/api/resumes/<id>/versions/<vid>/export?format=pdf` | Actual ReportLab PDF downloaded from live Render backend (`Alex_Morgan_-_Synthetic_Student_Resume_v1.pdf`, 1 page) rendered via PyMuPDF at `150 DPI` | **CAPTURED & VERIFIED** |

---

## Re-Capture Instructions (Optional for Project Owner)

If you wish to replace these screenshots with ones captured on your local machine after personalizing student data (or during mobile responsiveness testing):

1. Open [`https://resume-iq-xi-two.vercel.app/`](https://resume-iq-xi-two.vercel.app/) in Chrome or Edge at `100%` zoom (`1440 x 900` window size).
2. Ensure [`https://resumeiq-kcnz.onrender.com/api/health`](https://resumeiq-kcnz.onrender.com/api/health) is warm (`{"status":"ok"}`) before capturing.
3. Use synthetic sample data (`Synthetic Fresher Sample` or `"Alex Morgan"` template) so no private contact details are published.
4. Save updated PNGs with matching filenames inside `docs/screenshots/` and re-run `FINAL_PROJECT_DOCUMENTATION.pdf` generation if needed.
