# ResumeIQ — Documentation Master Index (Prompt 4)

**Project:** ResumeIQ — Smart Resume Analyzer with AI-Based Feedback (`ResumeIQ — Beyond the Resume`)  
**Program:** SkillOrbit AI Capstone (Deadline: 28 December 2026)  
**Student:** Mohammed / Md. Khaleel Ur Rahman (`160925748042`)  
**Institution:** Lords Institute of Engineering and Technology — B.E. CSE (AI & ML), Academic Year 2026–2027  
**Mentor:** No Mentor Assigned  

---

## 1. Twelve Formatted `.docx` Deliverables & Markdown Sources

| # | Word Document (`.docx`) | Markdown Source (`markdown_sources/`) | Embedded Figures | Verified Scope |
| :---: | :--- | :--- | :---: | :--- |
| **01** | `01_PROJECT_ABSTRACT.docx` | `01_PROJECT_ABSTRACT.md` | 0 | Executive abstract, 5-module summary, deterministic NLP & QA metrics |
| **02** | `02_PROJECT_SYNOPSIS.docx` | `02_PROJECT_SYNOPSIS.md` | 1 | Problem statement, objectives, SkillOrbit scope, stack & milestones |
| **03** | `03_SOFTWARE_REQUIREMENTS_SPECIFICATION.docx` | `03_SOFTWARE_REQUIREMENTS_SPECIFICATION.md` | 3 | IEEE 830 / ISO 29148 SRS, 14 FRs, Use Case & Activity UML, NFRs |
| **04** | `04_COMPLETE_PROJECT_REPORT.docx` | `04_COMPLETE_PROJECT_REPORT.md` | 14 | Full 13-chapter Capstone Report (`4,832` words, `23` tables), placeholders, List of Figures & Tables, Appendices A–B |
| **05** | `05_SYSTEM_ARCHITECTURE_AND_DESIGN.docx` | `05_SYSTEM_ARCHITECTURE_AND_DESIGN.md` | 7 | 4-tier architecture, Express/Flask/Vite comm, 3D Hero, Sequence UML |
| **06** | `06_DATABASE_DESIGN_AND_DATA_DICTIONARY.docx` | `06_DATABASE_DESIGN_AND_DATA_DICTIONARY.md` | 1 | ER diagram, column-level dictionary for all 10 tables, 6 Alembic revisions |
| **07** | `07_API_DOCUMENTATION.docx` | `07_API_DOCUMENTATION.md` | 1 | All 24 live REST endpoints across 6 blueprints, Auth/CSRF, Rate Limits, DTOs |
| **08** | `08_USER_MANUAL.docx` | `08_USER_MANUAL.md` | 2 | Student & reviewer walkthrough across all 6 routes, Assistant & Builder |
| **09** | `09_TESTING_AND_VERIFICATION_DOCUMENTATION.docx` | `09_TESTING_AND_VERIFICATION_DOCUMENTATION.md` | 0 | Live 62 pytest + 28 Vitest + 19 node:test + 0 tsc errors + 18-resume benchmark |
| **10** | `10_INSTALLATION_AND_DEPLOYMENT_GUIDE.docx` | `10_INSTALLATION_AND_DEPLOYMENT_GUIDE.md` | 1 | Local dev setup, 23 `.env.example` vars, Vercel + Render + Neon production topology |
| **11** | `11_PROJECT_LIMITATIONS_AND_FUTURE_SCOPE.docx` | `11_PROJECT_LIMITATIONS_AND_FUTURE_SCOPE.md` | 0 | Honest boundaries (no OCR, deferred DOCX export, HF off, in-memory rate limit) |
| **12** | `12_REFERENCES_AND_BIBLIOGRAPHY.docx` | `12_REFERENCES_AND_BIBLIOGRAPHY.md` | 0 | Audited bibliographic ledger with Author/Org, Publisher, Year/Access Date, URLs & HTTP verification |

---

## 2. Fourteen Architecture & Workflow Diagrams (`diagrams/`)

Each diagram is stored in both editable vector `.svg` (`DIAGRAM D-01`–`D-14`) and Playwright-rendered `.png` formats (`1400px` wide) and visually verified for zero text overlap or clipping:

1. `01_system_context` — System Context Diagram (Level 0)
2. `02_high_level_architecture` — High-Level System Architecture (Multi-Tier)
3. `03_frontend_backend_communication` — Frontend & Backend Communication Flow
4. `04_upload_and_parsing_flowchart` — Resume Upload & Safe Parsing Flowchart
5. `05_resume_analysis_workflow` — Resume Analysis Engine Workflow
6. `06_ats_role_comparison_workflow` — ATS Role & Job Description Comparison Workflow
7. `07_skill_gap_analysis_workflow` — Skill Extraction, Disambiguation & Gap Analysis Workflow
8. `08_grounded_assistant_workflow` — Grounded Analysis Assistant Workflow
9. `09_resume_builder_workflow` — Guided Resume Builder & Versioning Workflow
10. `10_database_er_diagram` — Database Entity-Relationship Diagram (10 Normalized Tables)
11. `11_deployment_architecture` — Deployment Architecture Topology (Local Dev vs Production Cloud)
12. `12_use_case_diagram` — UML Use Case Diagram
13. `13_activity_diagram` — End-to-End Activity Diagram (3 Swimlanes)
14. `14_sequence_resume_analysis` — UML Sequence Diagram — Upload, Analysis, Assistant & PDF Export

---

## 3. Audit & Index Files
- `DOCUMENTATION_MASTER_INDEX.md` — Complete directory of all 12 Word/Markdown documents and 14 diagrams.
- `DOCUMENTATION_QUALITY_AUDIT.md` — Initial structural verification summary.
- `DOCUMENTATION_FINAL_INDEPENDENT_AUDIT.md` — Complete post-audit verification ledger, source traceability matrix, re-executed test results, URL verification, diagram fixes, and error-log investigation.
