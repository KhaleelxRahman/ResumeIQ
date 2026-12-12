# 04. Complete Academic Project Report
**SkillOrbit AI Capstone Comprehensive Report — Smart Resume Analyzer with AI-Based Feedback**

| Field | Official Record |
| :--- | :--- |
| Project Title | ResumeIQ — Smart Resume Analyzer with AI-Based Feedback |
| Official Brand / Tagline | ResumeIQ — Beyond the Resume (BEYOND THE RESUME.) |
| Program | SkillOrbit AI Capstone |
| Student Name | Mohammed / Md. Khaleel Ur Rahman |
| Roll Number | 160925748042 |
| Institution | Lords Institute of Engineering and Technology |
| Degree & Specialization | B.E. Computer Science and Engineering (AI & ML) |
| Academic Year | 2026–2027 |
| Mentor | No Mentor Assigned |
| Submission Deadline | 28 December 2026 |
| Canonical Repository | https://github.com/KhaleelxRahman/ResumeIQ |
| Live Deployment URLs | Frontend: https://resume-iq-xi-two.vercel.app/  \|  Backend: https://resumeiq-kcnz.onrender.com/ |

---


## Certificate


> **[PLACEHOLDER — INSTITUTIONAL CERTIFICATE PENDING SIGNATURES]**  
> No college seal, head-of-department name, external examiner name, or physical/digital institutional signatures have been supplied. Preserved explicitly as an academic sign-off placeholder.

This is to certify that the capstone project entitled "ResumeIQ — Smart Resume Analyzer with AI-Based Feedback" submitted by Mohammed / Md. Khaleel Ur Rahman (Roll Number: 160925748042), a student of B.E. Computer Science and Engineering (Artificial Intelligence and Machine Learning), Lords Institute of Engineering and Technology, during the Academic Year 2026–2027 under the SkillOrbit AI Capstone Program (Mentor: No Mentor Assigned; Submission Deadline: 28 December 2026), is a bona fide record of original software engineering and academic documentation work.

| Role | Name / Designation | Signature & Date |
| :--- | :--- | :--- |
| Candidate | Mohammed / Md. Khaleel Ur Rahman (Roll No: 160925748042) | [PLACEHOLDER — Student Signature] |
| Project Mentor | No Mentor Assigned | N/A |
| Head of Department | [PLACEHOLDER — HoD, CSE (AI & ML), LIET] | [PLACEHOLDER — Signature & Seal] |
| External Examiner | [PLACEHOLDER — SkillOrbit / University Examiner] | [PLACEHOLDER — Signature & Date] |


---


## Candidate Declaration


> **[PLACEHOLDER — CANDIDATE SIGNATURE PENDING]**  
> Candidate declaration text aligns with verified repository authorship; physical/digital signature remains an explicit placeholder.

I hereby declare that the capstone project work presented in this report entitled "ResumeIQ — Smart Resume Analyzer with AI-Based Feedback" submitted to Lords Institute of Engineering and Technology and the SkillOrbit AI Capstone Program is an authentic engineering implementation authored by me (Mohammed / Md. Khaleel Ur Rahman, Roll No. 160925748042). All empirical metrics, architectural specifications, REST endpoint contracts, database schemas, and test outputs reported herein reflect verified source-code execution without fabrication.

- **Sign-Off Block:** Place: Hyderabad, Telangana   |   Date: [PLACEHOLDER — Submission Date]   |   Signature: [PLACEHOLDER]

## Acknowledgement


> **[PLACEHOLDER — OPTIONAL PERSONAL ACKNOWLEDGEMENTS]**  
> Standard academic placeholder; insert additional institutional or personal acknowledgements if desired prior to binding.

I express my sincere gratitude to the Department of Computer Science and Engineering (AI & ML) at Lords Institute of Engineering and Technology and the SkillOrbit AI Capstone coordination team for providing the structured project specification, mandatory five-module evaluation rubric, and submission milestones that guided ResumeIQ. I also acknowledge the maintainers of Python, Flask, SQLAlchemy, Alembic, PyMuPDF, python-docx, ReportLab, React, TypeScript, Vite, and Three.js.


---


## Abstract

ResumeIQ — Smart Resume Analyzer with AI-Based Feedback (officially branded "ResumeIQ — Beyond the Resume") is a student-first, free-first, privacy-conscious career readiness platform engineered for the SkillOrbit AI Capstone Program. Conventional Applicant Tracking Systems (ATS) and commercial resume checkers frequently lock score breakdowns behind paid subscriptions, penalize college students for lacking multi-year corporate employment, corrupt technical tokens such as C++, C#, and .NET during regex splitting, or employ stochastic generative AI tools that fabricate candidate metrics.

ResumeIQ addresses these limitations through a decoupled multi-tier software architecture uniting a React 18 + Vite + TypeScript + Three.js/React Three Fiber frontend with a hardened Python Flask 3 + SQLAlchemy 2 + Pydantic v2 backend persisted across 10 normalized relational tables (SQLite 3 in development/testing; Neon PostgreSQL in production). All five mandatory SkillOrbit modules—(1) PDF/DOCX Resume Upload & Parsing, (2) 0–100 Resume Score Analyzer, (3) ATS Keyword Checker across Data Analyst, Web Developer, AI Engineer, and Cloud Engineer roles, (4) Smart Feedback & Grounded Analysis Assistant, and (5) Interactive Dashboard & ReportLab PDF Report Export—work seamlessly alongside an integrated Guided A4 Resume Builder with multi-version snapshots.

Live automated verification against `/app/applet` confirms 62/62 passing backend pytest tests, 28/28 passing frontend Vitest tests, 19/19 passing pure TypeScript engine unit tests (109 total passing tests), zero TypeScript compiler errors, and 1.0000 skill precision, 0.9902 skill recall (0.9951 F1), 1.0000 section accuracy, 1.0000 writing-error precision/recall, and 18/18 experience-track calibration on the 18-resume ground-truth benchmark corpus.


---


## Table of Contents


**Table 0.1 — Structured Report Chapter Directory**

| Section / Chapter | Title & Technical Coverage Scope |
| :--- | :--- |
| Front Matter | Cover Banner, Certificate [Placeholder], Declaration [Placeholder], Acknowledgement [Placeholder], Abstract, TOC, Lists |
| Chapter 1 | Introduction, Product Identity & SkillOrbit Vision |
| Chapter 2 | Problem Statement & Mandatory SkillOrbit Module Compliance |
| Chapter 3 | Project Objectives, Candidate Track Scope & Ethical Guardrails |
| Chapter 4 | Literature Review & Comparative Systems Analysis |
| Chapter 5 | System Requirements & Verified Technology Stack |
| Chapter 6 | Multi-Tier System Architecture & UML Behavioral Models |
| Chapter 7 | Database Design, 10-Table ER Model & 6 Alembic Migrations |
| Chapter 8 | Implementation of Modules 1–5 & Guided A4 Resume Builder |
| Chapter 9 | Deterministic AI/NLP Pipeline, 73-Skill Taxonomy & ATS KB 2026.1 |
| Chapter 10 | Frontend Engineering, Editorial Obsidian UI, 3D Hero Stage & WCAG 2.1 AA |
| Chapter 11 | Security Architecture, Privacy Protection & Regulatory Alignment |
| Chapter 12 | Testing Strategy, 109 Automated Tests & 18-Resume Benchmark Evaluation |
| Chapter 13 | Deployment Topology, Honest Limitations, Future Scope & Conclusion |
| Back Matter | Verified References Table & Appendices A–B (24 REST Routes & 21 KB Categories) |


## List of Figures


**Table 0.2 — Complete Index of Embedded Architectural Figures (14 Figures)**

| Figure # | Diagram ID | Diagram File (`diagrams/`) | Figure Title & Report Placement |
| :--- | :--- | :--- | :--- |
| Figure 6.1 | Diagram D-01 | 01_system_context.png | System Context Diagram (Level 0) — Ch 6 |
| Figure 6.2 | Diagram D-02 | 02_high_level_architecture.png | High-Level Multi-Tier System Architecture — Ch 6 |
| Figure 6.3 | Diagram D-03 | 03_frontend_backend_communication.png | Frontend & Backend Communication Flow — Ch 6 |
| Figure 6.4 | Diagram D-12 | 12_use_case_diagram.png | UML Use Case Diagram (Student & Academic Reviewer) — Ch 6 |
| Figure 6.5 | Diagram D-13 | 13_activity_diagram.png | End-to-End Activity Diagram (3 Swimlanes) — Ch 6 |
| Figure 6.6 | Diagram D-14 | 14_sequence_resume_analysis.png | UML Sequence Diagram — Upload, Analysis, Assistant & PDF — Ch 6 |
| Figure 7.1 | Diagram D-10 | 10_database_er_diagram.png | Database Entity-Relationship Diagram (10 Tables) — Ch 7 |
| Figure 8.1 | Diagram D-04 | 04_upload_and_parsing_flowchart.png | Module 1 — Resume Upload & Safe Parsing Flowchart — Ch 8 |
| Figure 8.2 | Diagram D-05 | 05_resume_analysis_workflow.png | Module 2 & 4 — Deterministic Scoring & Audit Workflow — Ch 8 |
| Figure 8.3 | Diagram D-06 | 06_ats_role_comparison_workflow.png | Module 3 — ATS Role & Job Description Comparison — Ch 8 |
| Figure 8.4 | Diagram D-07 | 07_skill_gap_analysis_workflow.png | Skill Extraction, Disambiguation & Gap Analysis — Ch 8 |
| Figure 8.5 | Diagram D-08 | 08_grounded_assistant_workflow.png | Grounded Analysis Assistant Evidence & Citation Flow — Ch 8 |
| Figure 8.6 | Diagram D-09 | 09_resume_builder_workflow.png | Guided A4 Resume Builder & Versioning Workflow — Ch 8 |
| Figure 13.1 | Diagram D-11 | 11_deployment_architecture.png | Deployment Architecture Topology (Local Dev vs Cloud) — Ch 13 |


## List of Tables


**Table 0.3 — Complete Index of Report Tables**

| Table # | Report Location | Table Title |
| :--- | :--- | :--- |
| Table 0.1 | Front Matter | Structured Report Chapter Directory |
| Table 0.2 | Front Matter | Complete Index of Embedded Architectural Figures (14 Figures) |
| Table 0.3 | Front Matter | Complete Index of Report Tables |
| Table 0.4 | Front Matter | Technical Abbreviations |
| Table 2.1 | Chapter 2 | Official SkillOrbit Five-Module Compliance Verification |
| Table 3.1 | Chapter 3 | Experience-Track Calibration & Student Fairness Matrix (6 Tracks) |
| Table 4.1 | Chapter 4 | Comparative Evaluation Against Existing Resume Analysis Approaches |
| Table 5.1 | Chapter 5 | Verified Frontend & Backend Dependency Specification |
| Table 7.1 | Chapter 7 | 10 Normalized Relational Tables & Cascade Topology |
| Table 7.2 | Chapter 7 | Alembic Schema Migration Chain (6 Revisions to Head e5f6a7b8c9d0) |
| Table 9.1 | Chapter 9 | Deterministic Skill Disambiguation, Weighting & Evaluation Metrics |
| Table 10.1 | Chapter 10 | Editorial Design Tokens, 3D Degradation & WCAG 2.1 AA Matrix |
| Table 11.1 | Chapter 11 | Defense-in-Depth Security Controls & Privacy Safeguards |
| Table 12.1 | Chapter 12 | Verified Automated Verification Ledger (109 Tests + 18-Resume Benchmark) |
| Table 13.1 | Chapter 13 | Production Cloud Topology vs. Honest System Boundaries |
| Table R.1 | Back Matter | Verified Bibliographic & Standards Reference Ledger |
| Table A.1 | Appendix A | Endpoint Groups Overview Across 24 Live Flask Routes |


## List of Abbreviations


**Table 0.4 — Technical Abbreviations**

| Abbreviation | Full Form | Abbreviation | Full Form |
| :--- | :--- | :--- | :--- |
| API | Application Programming Interface | JSON | JavaScript Object Notation |
| ATS | Applicant Tracking System | KB | Knowledge Base (ResumeIQ-ATS-KB-2026.1) |
| CORS | Cross-Origin Resource Sharing | NLP | Natural Language Processing |
| CSRF | Cross-Site Request Forgery | ORM | Object-Relational Mapping (SQLAlchemy 2) |
| CSPRNG | Cryptographically Secure Pseudo-Random Number Generator | PDF | Portable Document Format |
| DOCX | Office Open XML Document | PII | Personally Identifiable Information |
| DPDP | Digital Personal Data Protection Act (India) | R3F | React Three Fiber |
| DTO | Data Transfer Object (Pydantic v2) | SHA-256 | Secure Hash Algorithm 256-bit |
| EEOC | Equal Employment Opportunity Commission | SPA | Single Page Application |
| GDPR | General Data Protection Regulation | TF-IDF | Term Frequency–Inverse Document Frequency |
| HSTS | HTTP Strict Transport Security | WCAG | Web Content Accessibility Guidelines |


---


## Chapter 1 — Introduction & Product Identity

Modern campus and entry-level technical recruitment depends heavily on automated resume ingestion pipelines and keyword-indexed Applicant Tracking Systems (ATS). For college students preparing their first internship or full-time placement applications, this ecosystem introduces a persistent asymmetry: candidates submit PDF or Word resumes without visibility into whether multi-column tables scrambled the extracted reading order, whether technical tokens like C++ or C# survived regex splitting, or whether listed skills were corroborated with concrete project evidence.

ResumeIQ — Smart Resume Analyzer with AI-Based Feedback (officially branded "ResumeIQ — Beyond the Resume" with the editorial tagline "BEYOND THE RESUME.") is engineered specifically to close that feedback gap for students under the SkillOrbit AI Capstone Program at Lords Institute of Engineering and Technology. Rather than offering generic pass/fail percentages or black-box LLM rewrites, ResumeIQ pairs an accessible A4 Guided Resume Builder with an explainable, deterministic evaluation engine. Every numerical score separates document structure, holistic resume quality, extraction reliability, and role keyword alignment while linking every finding directly to extracted text snippets and cited ATS knowledge-base rules.


## Chapter 2 — Problem Statement & SkillOrbit Compliance

Students navigating internship and graduate hiring encounter four widespread weaknesses across commercial and experimental resume tools: (1) freemium paywalls that conceal score diagnostics; (2) full-time corporate experience bias that downgrades strong undergraduate projects and hackathons; (3) fragile text parsers that mangle punctuation-sensitive engineering skills (C++, C#, .NET, Node.js) or falsely match common English words ('go', 'r'); and (4) unconstrained LLM wrappers that invent unsupported metrics.


**Table 2.1 — Official SkillOrbit Five-Module Compliance Verification**

| SkillOrbit Requirement | Core Functional Mandate | Verified ResumeIQ Implementation |
| :--- | :--- | :--- |
| Module 1: Resume Upload & Parsing | PDF/DOCX upload, text extraction, processing & DB storage | Complete: PyMuPDF + python-docx + 12-type sectioner + PII masking (`backend/app/parsers/`) |
| Module 2: Resume Score Analyzer | Score /100 across structure, skills, edu, projects, contact, completeness | Complete: Exact 20+20+15+15+10+20 rubric + 6-track calibration (`scoring_service.py`) |
| Module 3: ATS Keyword Checker | 4 required roles (Data, Web, AI, Cloud) + missing keywords | Complete: 4×14 role skills + custom JD parser + TF-IDF cosine (`roles_seed.json`, `skill_matcher.py`) |
| Module 4: Smart Feedback System | Formatting, projects, certs, actionable personalized guidance | Complete: 6-severity auditor + prioritized recommendations + Grounded Assistant (`resume_auditor.py`, `assistant_service.py`) |
| Module 5: Dashboard & Reports | Score, ATS estimate, gaps, charts, PDF report generation | Complete: `/results`, `/history` charts & ReportLab A4 PDF export (`analysis_pdf_exporter.py`) |


## Chapter 3 — Objectives, Scope & Ethical Guardrails

ResumeIQ is governed by four architectural guardrails ensuring every evaluation remains fair for students, honest about parser boundaries, reproducible across repeated runs, and free of silent personal data retention:

- **Student-First Track Fairness:** Evaluates six distinct candidate tracks so undergraduate projects, internships, hackathons, and coursework receive explicit structural credit instead of penalizing missing senior corporate titles.
- **Metric Separation & Explainability:** Maintains separate 0–100 Quality Score, 0–100 ATS Compatibility Estimate, 0–100 Structure Score, 0.0–0.98 Extraction Confidence, and weighted Role Skill Match % metrics—each accompanied by itemized factor breakdowns.
- **Zero Hallucination & No Silent OCR:** Never invents candidate experience, metrics, or guessed text from scanned image PDFs (<60 selectable alphanumeric characters are explicitly rejected with `SCANNED_PDF_UNSUPPORTED`).
- **Privacy by Design & Anonymous Workspaces:** Requires zero account signup or passwords; deletes temporary uploaded files unconditionally inside `finally` blocks; masks email/phone PII in stored contact JSON; and provides single-action workspace purge.

**Table 3.1 — Experience-Track Calibration & Student Fairness Matrix (6 Tracks)**

| Experience Track | Target Candidate Profile | Formal Experience Rule & Student Project Credit (`scoring_service.py`) |
| :--- | :--- | :--- |
| student_fresher | Final-year undergrad / fresh graduate | Accepts `projects` depth + hackathons/certs in place of formal full-time tenure (full 20/20 Structure eligible). |
| internship | Pre-final / current student seeking internships | Credits active academic projects, coursework, and prior training without senior tenure penalties. |
| research | Academic / ML research track applicant | Explicitly rewards `research`, publications, conference papers, and quantitative methodology. |
| career_change | Domain-transitioning candidate | Weights transferable technical projects, certifications, and target-skill demonstration cleanly. |
| junior | 0–2 years early-career engineer | Expects concrete internship or entry-level engineering experience alongside project evidence. |
| mid | 2–5+ years experienced specialist | Applies strict formal experience verification; missing employment triggers calibrated calibration penalties. |


## Chapter 4 — Literature Review & Existing Systems

Engineering guidelines published by major enterprise ATS vendors—including Lever, Greenhouse Software, Workday, Oracle Taleo, and SAP SuccessFactors—refute the widespread myth of a universal automated ATS percentage threshold (Rule `ATS-SCR-001` in `ResumeIQ-ATS-KB-2026.1`). In practice, enterprise systems extract candidate fields into searchable databases and flag knockout criteria, yet multi-column tables, contact lines placed inside document headers/footers (`ATS-HDR-001`), and non-selectable image PDFs (`ATS-EXT-001`) routinely cause silent field loss.


**Table 4.1 — Comparative Evaluation Against Existing Resume Analysis Approaches**

| Capability | Commercial Checkers | Generic LLM Chatbots | ResumeIQ (Implemented) |
| :--- | :--- | :--- | :--- |
| Cost for Students | Freemium / Paywalled tiers | Rate-limited or paid API | 100% Free-first, zero API keys |
| Score Explainability | Proprietary black-box rating | Stochastic prose output | Exact 6-category + 4-ATS-factor math |
| C++ / C# / .NET Accuracy | Often stripped by naive regex | Inconsistent across prompts | Punctuation-safe disambiguated matcher |
| Skill Proof Audit | Raw keyword frequency only | May hallucinate proof | Separates Demonstrated vs Listed-Only |
| Privacy & Temp Files | Retains uploaded resumes | Logs/trains on prompt text | Zero persistent raw files + PII masking |


## Chapter 5 — System Requirements & Technology Stack

ResumeIQ enforces strict client-server separation between its React 18 TypeScript SPA and its Python Flask 3 analytical backend. On the workstation/development runtime (`server.ts`), Express 4 listens on port 3000, boots the local Flask server on `127.0.0.1:5000`, runs `alembic upgrade head`, and streams `/api/*` requests directly. In cloud production, Vercel serves static bundled assets while Render runs Gunicorn (`1` worker, `4` gthread threads) connected to Neon PostgreSQL via `psycopg 3.2`.


**Table 5.1 — Verified Frontend & Backend Dependency Specification**

| Tier / Package | Verified Libraries & Versions (`package.json` & `backend/requirements.txt`) | Architectural Role |
| :--- | :--- | :--- |
| Frontend Core | React 18.3.1 · TypeScript 5.7.2 · Vite 8.4.0 · React Router 7.18.7 | Typed 6-route SPA, centralized `apiClient.ts` DTO client |
| UI Styling & Motion | Tailwind CSS 4.0.0 · Framer Motion 11.15.0 · GSAP 3.15.1 · Lenis 1.3.29 · Lucide 0.469.0 | Editorial obsidian workspace + paper A4 previews + reduced motion |
| 3D Hero Engine | Three.js 0.170.0 · @react-three/fiber 8.17.10 | Lazy-loaded A4 curled sheet geometry (`StaticPrismFallback` on mobile) |
| Dev Proxy / Testing | Express 4.21.2 · tsx 4.19.3 · Vitest 5.1.2 · Testing Library 16.1.0 · jsdom 25.0.1 | Port 3000 unified proxy + 28 Vitest + 19 `node:test` pure TS tests |
| Backend API & Validation | Python 3.11.2 / 3.13.2 · Flask >=3.1 · flask-cors >=6.0 · Pydantic >=2.10 · Gunicorn >=23.0 | 24 REST endpoints, strict `extra='forbid'` DTOs, ErrorEnvelope |
| Database & ORM | SQLAlchemy >=2.0 · Alembic >=1.14 · psycopg[binary] >=3.2 · SQLite 3 (dev/test) | 10 normalized tables, cascade deletes, 6 reversible migrations |
| Parsing & PDF Reports | PyMuPDF (fitz >=1.25) · python-docx >=1.1 · ReportLab >=4.2 · pytest >=8.0 | Coordinate PDF/DOCX extraction + A4 resume & analysis PDFs |


---


## Chapter 6 — Multi-Tier System Architecture & Behavioral Models

The application architecture spans four decoupled tiers: (1) Presentation & Lazy 3D WebGL Tier, (2) HTTP Edge, Cookie/Header Auth, CSRF & Sliding-Window Rate-Limit Middleware, (3) Document Sanitizers, Deterministic NLP Scoring, Consistency Auditor & ReportLab Exporters, and (4) SQLAlchemy 2 Relational Persistence. Figures 6.1 through 6.6 illustrate the context boundaries, runtime layers, communication pipeline, actors, swimlane activity flow, and end-to-end request sequence.


![Figure 6.1 [Diagram D-01] — System Context Diagram (Level 0)](../diagrams/01_system_context.png)
*Figure 6.1 [Diagram D-01] — System Context Diagram (Level 0)*


![Figure 6.2 [Diagram D-02] — High-Level Multi-Tier System Architecture](../diagrams/02_high_level_architecture.png)
*Figure 6.2 [Diagram D-02] — High-Level Multi-Tier System Architecture*


![Figure 6.3 [Diagram D-03] — Frontend & Backend Communication Flow](../diagrams/03_frontend_backend_communication.png)
*Figure 6.3 [Diagram D-03] — Frontend & Backend Communication Flow*


![Figure 6.4 [Diagram D-12] — UML Use Case Diagram (Student & Academic Reviewer)](../diagrams/12_use_case_diagram.png)
*Figure 6.4 [Diagram D-12] — UML Use Case Diagram (Student & Academic Reviewer)*


![Figure 6.5 [Diagram D-13] — End-to-End Activity Diagram (3 Swimlanes)](../diagrams/13_activity_diagram.png)
*Figure 6.5 [Diagram D-13] — End-to-End Activity Diagram (3 Swimlanes)*


![Figure 6.6 [Diagram D-14] — UML Sequence Diagram — Upload, Analysis, Assistant & PDF Export](../diagrams/14_sequence_resume_analysis.png)
*Figure 6.6 [Diagram D-14] — UML Sequence Diagram — Upload, Analysis, Assistant & PDF Export*


---


## Chapter 7 — Database Design & Alembic Migrations

Persistence is modeled across 10 normalized relational tables inside `backend/app/models/entities.py`. Anonymous `workspaces` store only SHA-256 digests (`token_hash`) and cascade deletion cleanly to owned `resumes`, `resume_versions`, `resume_sections`, `job_descriptions`, `analyses`, `analysis_skill_matches`, and `recommendations`. Seeded `job_roles` (4 roles) and `role_skills` (56 items) remain workspace-independent, while `analyses` links to targets with `ON DELETE SET NULL` so historical evaluations stay intact.


![Figure 7.1 [Diagram D-10] — Database Entity-Relationship Diagram (10 Normalized Tables)](../diagrams/10_database_er_diagram.png)
*Figure 7.1 [Diagram D-10] — Database Entity-Relationship Diagram (10 Normalized Tables)*


**Table 7.1 — 10 Normalized Relational Tables & Cascade Topology (`entities.py`)**

| Table Name | Primary Key & Key Foreign Keys | Primary Functional Role |
| :--- | :--- | :--- |
| workspaces | PK `id` (UUID); UQ `token_hash` (64) | Tracks anonymous session tokens (`expires_at` 30 days) with zero PII. |
| resumes | PK `id`; FK `workspace_id` (CASCADE, NULL) | Top-level resume container (`upload_pdf`, `upload_docx`, `builder`, `sample`). |
| resume_versions | PK `id`; FK `resume_id` (CASCADE) | Immutable/editable v1..vN text, masked contacts, warnings & confidence. |
| resume_sections | PK `id`; FK `resume_version_id` (CASCADE) | Ordered segmented blocks across 12 canonical `section_type` values. |
| job_roles | PK `id`; UQ `slug` (64) | Four seeded mandatory SkillOrbit roles (`is_core_mandatory=True`). |
| role_skills | PK `id`; FK `job_role_id` (CASCADE) | 56 role-skill rows specifying `mandatory` (2.0) vs `preferred` (1.0) weights. |
| job_descriptions | PK `id`; FK `workspace_id` (CASCADE) | User-pasted custom job descriptions and parsed requirement criteria. |
| analyses | PK `id`; FK `workspace_id`, `resume_version_id` (CASCADE); `job_role_id`, `job_description_id` (SET NULL) | Persists 8 independent evaluation scores + JSON breakdowns & KB version. |
| analysis_skill_matches | PK `id`; FK `analysis_id` (CASCADE) | Per-skill match status (`matched`/`synonym_matched`/`uncertain`/`missing`) + snippet. |
| recommendations | PK `id`; FK `analysis_id` (CASCADE) | Prioritized guidance (`high`/`medium`/`low`) with issue, evidence & rewrite template. |


**Table 7.2 — Alembic Schema Migration Chain (6 Revisions to Head `e5f6a7b8c9d0`)**

| Order | Revision ID | Migration Script (`backend/alembic/versions/`) | Schema Evolution Applied |
| :--- | :--- | :--- | :--- |
| 1 | 96cd3747957a | 96cd3747957a_initial_schema.py | Creates all 10 normalized tables, enums, FKs, and workspace indexes. |
| 2 | a1b2c3d4e5f6 | a1b2c3d4e5f6_phase10_analysis_fidelity.py | Adds `target_label`, `canonical_key`, `status_note`; makes `skill_match_pct` nullable. |
| 3 | b2c3d4e5f6a7 | b2c3d4e5f6a7_ultimate_ats_intelligence.py | Adds `structure_score`, `extraction_confidence`, findings/skill-evidence/job-match JSONs. |
| 4 | c3d4e5f6a7b8 | c3d4e5f6a7b8_expand_experience_tracks.py | Expands `experience_track` enum from 3 to 6 calibrated tracks. |
| 5 | d4e5f6a7b8c9 | d4e5f6a7b8c9_cinematic_studio.py | Historical experimental tables introduced during mid-development. |
| 6 (HEAD) | e5f6a7b8c9d0 | e5f6a7b8c9d0_remove_cinematic_studio.py | Drops all 6 `studio_*` tables cleanly; active head verified on SQLite & Alembic. |


---


## Chapter 8 — Implementation of Mandatory Modules 1–5 & Builder


### 8.1 Module 1 — Resume Upload, Security Validation & Parsing

Uploaded files undergo strict pre-flight checks in `backend/app/parsers/detector.py` (5 MB max upload, PDF/DOCX magic bytes, 25 MB uncompressed DOCX ZIP-bomb & compression ratio >25 defense, XXE XML rejection, `.vbaproject.bin` macro rejection), write into an isolated `TemporaryDirectory`, extract coordinate-sorted PDF blocks (`pdf_parser.py`, max 15 pages) or DOCX XML paragraphs/tables/headers (`docx_parser.py`), reject scanned image PDFs with <60 alphanumeric characters, segment text into 12 section types (`sectioner.py`), mask email/phone PII (`entities.py`), and erase temporary directories unconditionally in `finally` blocks.


![Figure 8.1 [Diagram D-04] — Module 1 — Resume Upload & Safe Parsing Flowchart](../diagrams/04_upload_and_parsing_flowchart.png)
*Figure 8.1 [Diagram D-04] — Module 1 — Resume Upload & Safe Parsing Flowchart*


### 8.2 Module 2 — Deterministic Resume Score Analyzer & Experience Tracks

`scoring_service.py` (`ResumeIQ-Hybrid-2.1`) calculates a 0–100 Quality Score across Structure (20), Skills (20), Education (15), Projects (15), Contact (10), and Completeness (20). For `student_fresher`, `internship`, and `career_change` tracks, substantive project, hackathon, and certification depth substitutes fairly for absent full-time employment. Concurrently, the ATS Compatibility Estimate (0–100) evaluates Parseability (30%, applying explicit `-8` multi-column and `-3` layout-table penalties), Standard Headings (20%), Skill Density (35%), and Readability (15%).


![Figure 8.2 [Diagram D-05] — Module 2 & 4 — Deterministic Scoring & Audit Workflow](../diagrams/05_resume_analysis_workflow.png)
*Figure 8.2 [Diagram D-05] — Module 2 & 4 — Deterministic Scoring & Audit Workflow*


### 8.3 Module 3 — ATS Keyword Checker (4 Mandatory Roles & Custom JD)

Four seeded SkillOrbit roles (`data-analyst`, `web-developer`, `ai-engineer`, `cloud-engineer`), each carrying 14 curated skills in `roles_seed.json` (56 total role-skill rows), plus user-pasted Job Descriptions parsed by `jd_analyzer.py`, are scored using Mandatory weight `2.0` and Preferred weight `1.0` across exact (`1.0`), synonym (`0.75`), uncertain (`0.25`), and missing (`0.0`) match states.


![Figure 8.3 [Diagram D-06] — Module 3 — ATS Role & Job Description Comparison Workflow](../diagrams/06_ats_role_comparison_workflow.png)
*Figure 8.3 [Diagram D-06] — Module 3 — ATS Role & Job Description Comparison Workflow*


![Figure 8.4 [Diagram D-07] — Skill Extraction, Disambiguation & Gap Analysis Workflow](../diagrams/07_skill_gap_analysis_workflow.png)
*Figure 8.4 [Diagram D-07] — Skill Extraction, Disambiguation & Gap Analysis Workflow*


### 8.4 Module 4 — Smart Feedback, Consistency Auditor & Grounded Assistant

`resume_auditor.py` surfaces objective quality findings across six severity levels (`critical`, `high`, `medium`, `low`, `suggestion`, `positive`), catching conflicting CGPAs, inverted or unmatched dates/brackets, hidden white/micro text, first-person prose, typos, and unlinked portfolio handles. `assistant_service.py` answers user questions exclusively from the persisted evaluation snapshot and the 22-rule `ResumeIQ-ATS-KB-2026.1`.


![Figure 8.5 [Diagram D-08] — Grounded Analysis Assistant Evidence & Citation Workflow](../diagrams/08_grounded_assistant_workflow.png)
*Figure 8.5 [Diagram D-08] — Grounded Analysis Assistant Evidence & Citation Workflow*


### 8.5 Module 5 & Guided A4 Resume Builder

`ResultsPage.tsx` and `HistoryPage.tsx` visualize all eight independent scores, filterable severity/gap cards, and version trends, while `analysis_pdf_exporter.py` generates ReportLab A4 evaluation PDFs. `BuilderPage.tsx` empowers students to author 11 section types with live A4 `swiss-technical` and `academic-editorial` previews, scoped localStorage draft recovery, `v1..vN` versioning, and self-parsing ReportLab PDF export.


![Figure 8.6 [Diagram D-09] — Guided A4 Resume Builder & Versioning Workflow](../diagrams/09_resume_builder_workflow.png)
*Figure 8.6 [Diagram D-09] — Guided A4 Resume Builder & Versioning Workflow*


---


## Chapter 9 — Deterministic AI/NLP Pipeline & Knowledge Base

ResumeIQ implements deterministic, fully explainable Python NLP (`engine_version: 1.0.0-deterministic`, `ENABLE_HF_EMBEDDINGS=false`) rather than opaque external LLMs. Note transparently for academic evaluators that `spaCy` and `NLTK` appear inside the AI Engineer skill taxonomy (`roles_seed.json` and `skill_aliases.json`), while the runtime engine executes curated regex-boundary token matching, contextual disambiguation, lexical TF-IDF cosine similarity (`deterministic-tfidf-cosine-v1`), and rule-grounded citations without runtime model downloads.


**Table 9.1 — Deterministic Skill Disambiguation, Weighting & Evaluation Metrics**

| NLP Component (`backend/app/nlp/`) | Data Source & Rules | Verified Deterministic Behavior |
| :--- | :--- | :--- |
| `skill_matcher.py` | `skill_aliases.json` (73 canonical skills) | Boundary-guarded regex preserves `C`, `C++`, `C#`, `.NET`; disambiguates `Go`, `R`, `DSA` vs prose. |
| Skill Proof Audit | `summarize_skill_evidence()` across sections | Distinguishes Demonstrated (in Projects/Experience/Research) vs Listed-Only vs Demonstrated-Not-Listed. |
| `hybrid_semantic.py` | `deterministic-tfidf-cosine-v1` | Computes unigram/bigram TF-IDF cosine similarity without mutating weighted `skill_match_pct`. |
| `jd_analyzer.py` | Custom JD text & custom skill lists | Extracts mandatory/preferred sections, minimum years, and degree criteria deterministically. |
| `resume_auditor.py` | Deterministic formatting & logic checks | Flags conflicting CGPAs, inverted dates, hidden text (<4.5pt / light RGB), unlinked URLs & typos. |
| `ats_rules_kb.py` | `resumeiq_ats_rules.json` (21 cats, 22 rules) | Provides verified rule IDs (`ATS-FMT-001`..`ATS-SCR-001`) cited by Grounded Assistant. |


## Chapter 10 — Frontend Engineering, Editorial Design & Accessibility

The React 18 SPA adopts an intentional Editorial Obsidian workspace aesthetic paired with high-contrast physical ivory/white A4 document previews (`frontend/src/styles/tokens.css`). Rather than generic AI gradients or unrequested chatbots, every view uses clean layout hierarchy across exactly two font families (`Plus Jakarta Sans` and `JetBrains Mono`) and centralizes all HTTP contracts in `frontend/src/lib/apiClient.ts`.


**Table 10.1 — Editorial Design Tokens, 3D Degradation & WCAG 2.1 AA Matrix**

| UI / Accessibility Concern | Verified Design Token / Component | WCAG 2.1 AA & Runtime Behavior |
| :--- | :--- | :--- |
| Color & Typography | `#090B0D` canvas, `#F4F1E9` ink, `#FF7138` vermilion, `#FFFFFF`/`#F4F0E8` A4 paper | Strictly 2 families (`Plus Jakarta Sans`, `JetBrains Mono`); >=4.5:1 AA contrast. |
| 3D Landing Scene | `HeroVisualStage.tsx` + `Resume3DEngine.tsx` + `StaticPrismFallback.tsx` | Lazy-loaded R3F scene on desktop; static fallback for `<768px`, `reduced-motion`, or WebGL errors. |
| Keyboard & Screen Readers | Skip link (`#main-content`), `:focus-visible`, `aria-pressed`, `role='alert'` | Full keyboard traversal across `/builder`, `/analyze`, `/results`, `/history`, `/about`. |
| Responsive Layout | Mobile-first CSS grids across 390px, 768px, and 1440px viewports | Zero horizontal page overflow; touch-friendly filter tabs and drawers. |


## Chapter 11 — Security, Privacy & Regulatory Alignment

Security controls operate transparently behind the scenes across authentication, upload parsing, HTTP headers, rate limiting, and data deletion, ensuring neither candidate PII nor system diagnostics leak to browsers or logs.


**Table 11.1 — Defense-in-Depth Security Controls & Privacy Safeguards**

| Security / Privacy Domain | Verified Implementation (`backend/app/`) & Headers | Verified Protection |
| :--- | :--- | :--- |
| Workspace Session Auth | `auth_workspace.py`: `secrets.token_urlsafe(32)` + SHA-256 `token_hash` | Raw cookie tokens never stored in DB; `HttpOnly`, `SameSite`, `Secure` in prod. |
| CSRF & CORS Hardening | `_enforce_cookie_csrf` (`X-Requested-With` / Origin) + `config.py` | Blocks wildcard `*` CORS origins in production; enforces CSRF on mutations. |
| Upload & DoS Defenses | `detector.py` & `pdf_parser.py` | 5 MB limit, magic bytes, 25 MB / >25x ZIP-bomb block, XML XXE block, VBA macro reject, <=15 PDF pages. |
| Ephemeral Cleanup & PII | `storage.py` `TemporaryDirectory` + `entities.py` masking + log scrub | Temp directories wiped in `finally`; PII masked in metadata; logs omit tokens/resume text. |
| HTTP Headers & Rate Limit | `__init__.py`, `vercel.json`, `rate_limit.py` | HSTS, CSP, `nosniff`, `Referrer-Policy`, `Cache-Control: no-store`; XFF-safe 15–20/min limits. |
| Regulatory Alignment | `ATS-PRV-001`, `ATS-REG-001` | Aligned with India DPDP Act 2023 (Rules Nov 2025), EU GDPR Art. 22 transparency, and EEOC norms. |


## Chapter 12 — Testing, Benchmark Evaluation & Quality Assurance

All automated test suites, TypeScript strict compiler checks, and the 18-resume ground-truth benchmark corpus were independently executed against `/app/applet` on 2026-12-12 with 100% pass rates and zero mocked outcomes.


**Table 12.1 — Verified Automated Verification Ledger (109 Tests + 18-Resume Benchmark)**

| Verification Suite | Executed Command / Scope | Measured Empirical Outcome | Status |
| :--- | :--- | :--- | :--- |
| Backend Pytest (15 files) | `backend/.venv/bin/pytest backend/tests` | 62 passed, 0 failed (5.65s–9.46s across runs) | VERIFIED PASS |
| Frontend Vitest (7 files) | `npm test` (`vitest run`) | 28 tests passed across 7 component/integration suites (6.83s–9.21s) | VERIFIED PASS |
| Pure TypeScript (`node:test`) | `npm test` (`tsx --test` across 5 files) | 19 tests, 2 nested suites passed, 0 failed | VERIFIED PASS |
| TypeScript Compiler Check | `npm run lint` (`tsc --noEmit` FE + server) | 0 errors across `frontend/tsconfig.json` & `tsconfig.server.json` | VERIFIED PASS |
| 18-Resume Benchmark (`corpus_18.json`) | `run_benchmark_evaluation()` | Skill P=1.0000, R=0.9902, F1=0.9951, Section=1.0000, Error P/R=1.0000, Cal=18/18 | VERIFIED PASS |
| Local & Vercel Health Probes | `127.0.0.1:3000/api/health` & Vercel HEAD | Local HTTP 200 (`db=ok`, `hf=disabled`); Vercel HTTP/2 200 | VERIFIED PASS |


---


## Chapter 13 — Deployment Topology, Limitations & Conclusion

ResumeIQ executes identically in single-host local development (`server.ts` Express `:3000` + Flask `:5000` + SQLite 3) and split cloud production (Vercel Edge SPA + Render Gunicorn web service + Neon serverless PostgreSQL). Figure 13.1 depicts both runtime paths, while Table 13.1 transparently documents active operational boundaries and planned Phase 2 enhancements.


![Figure 13.1 [Diagram D-11] — Deployment Architecture Topology (Local Dev vs Production Cloud)](../diagrams/11_deployment_architecture.png)
*Figure 13.1 [Diagram D-11] — Deployment Architecture Topology (Local Dev vs Production Cloud)*


**Table 13.1 — Production Cloud Topology vs. Honest System Boundaries**

| Boundary / Future Item | Current Verified Behavior | Planned Phase 2 Evolution |
| :--- | :--- | :--- |
| Scanned Image PDFs (<60 chars) | Rejected cleanly with `SCANNED_PDF_UNSUPPORTED` (zero OCR hallucination). | Opt-in user-confirmed OCR preview with per-token confidence highlights. |
| Builder DOCX Export | `ENABLE_DOCX_BUILDER_EXPORT=false` returns HTTP 400 `FORMAT_DEFERRED`; PDF active. | Template-faithful `python-docx` export matching Swiss & Academic sheets. |
| NLP Embeddings Mode | `ENABLE_HF_EMBEDDINGS=false` keeps `deterministic-tfidf-cosine-v1` active. | Optional quantized embeddings under high-memory worker profiles. |
| Rate-Limit Persistence | `SlidingWindowRateLimiter` uses in-memory `deque` (`--workers 1` on Render). | Redis-backed distributed counters for horizontal multi-worker scaling. |
| Render Free-Tier Cold Sleep | Live external probe timed out (`000` at 5–8s); Vercel & local HTTP 200 OK. | Dedicated always-warm instance or scheduled `/api/health/live` keepalive. |

In conclusion, ResumeIQ fulfills 100% of the SkillOrbit AI Capstone academic and software engineering mandate: all five required functional modules, the companion Guided A4 Resume Builder, 24 hardened REST endpoints, 10 normalized database tables, deterministic explainable scoring, and 109 passing automated tests deliver a credible, privacy-respecting career-readiness platform built specifically for college students.


## References


**Table R.1 — Verified Bibliographic & Standards Reference Ledger**

| Ref | Author / Org & Title | Publisher / Year / Access Date | Official URL & Verification Status |
| :--- | :--- | :--- | :--- |
| [1] | Lever Engineering — Understanding Resume Parsing | Lever Help Center · n.d. (accessed 2026-11-29) | https://help.lever.co/hc/en-us/articles/360015438813-Understanding-Resume-Parsing [HTTP 401 on live HEAD; ATS-FMT-001] |
| [2] | Greenhouse Software — Unsuccessful Resume Parse | Greenhouse Support · n.d. (accessed 2026-11-29) | https://support.greenhouse.io/hc/en-us/articles/204780655-Unsuccessful-resume-parse [HTTP 404 on 2026-12-12; ATS-FMT-002] |
| [3] | Harvard University OCS — Resume & Action Verb Guidelines | Harvard FAS · n.d. (accessed 2026-11-29) | https://ocs.fas.harvard.edu [HTTP 200 OK; ATS-SEC-001, ATS-EXP-001] |
| [4] | MIT CAPD — Resumes & CV Length / Formatting Standards | MIT · n.d. (accessed 2026-11-29) | https://capd.mit.edu [HTTP 200 OK; ATS-LEN-001, ATS-WRT-001] |
| [5] | Workday / SAP / Jobscan — Enterprise Parsing & Knockout Guides | Vendor Docs · n.d. (accessed 2026-11-29) | https://www.workday.com [200] · https://www.sap.com [403 WAF] · https://www.jobscan.co [403 CF] |
| [6] | MeitY India — DPDP Act 2023 & DPDP Rules (13 Nov 2025) | Govt of India · 2023 / 2025-11-13 (accessed 2026-11-29) | https://www.meity.gov.in [HTTP 200 OK; ATS-PRV-001] |
| [7] | EU / U.S. EEOC — GDPR Art. 22 & AI Employment Selection Guidance | EUR-Lex (2016) / EEOC (2023) | https://eur-lex.europa.eu/eli/reg/2016/679/oj [202] · https://www.eeoc.gov [403] |
| [8] | W3C / IEEE / OWASP — WCAG 2.1 AA, ISO/IEC/IEEE 29148 & ASVS | W3C (2018) / IEEE (2018) / OWASP (2021–2025) | https://www.w3.org/TR/WCAG21/ [200] · https://cheatsheetseries.owasp.org/ [200] |
| [9] | Frontend Stack — React 18, TS 5.7, Vite 8, Tailwind 4, Three.js, R3F | Meta / Microsoft / VoidZero / Poimandres (2024–2026) | https://react.dev/ · https://vite.dev/ · https://threejs.org/docs/ [All HTTP 200 OK] |
| [10] | Backend & QA Stack — Flask 3, Pydantic v2, SQLAlchemy 2, Alembic, PyMuPDF, python-docx, ReportLab, pytest, Vitest | Pallets / Artifex / ReportLab / pytest-dev (2024–2026) | https://flask.palletsprojects.com/ · https://pymupdf.readthedocs.io/ · https://docs.reportlab.com/ [All HTTP 200 OK] |
| [11] | Khaleel Ur Rahman — ResumeIQ Canonical GitHub Repository | GitHub · 2026 (accessed 2026-12-12) | https://github.com/KhaleelxRahman/ResumeIQ [HTTP 200 OK] |


## Appendix A — Summary of 24 Live REST Endpoints


**Table A.1 — Endpoint Groups Overview Across 24 Live Flask Routes (Full Payloads in Doc 07)**

| Group | Live Flask Blueprint Endpoints (`backend/app/api/*.py`) |
| :--- | :--- |
| Health (2) | GET /api/health/live · GET /api/health |
| Workspaces (4) | POST /api/workspaces/session · GET /api/workspaces/session · GET /api/workspaces/current · DELETE /api/workspaces/current |
| Roles & Samples (4) | GET /api/job-roles · GET /api/job-roles/<slug> · GET /api/samples · GET /api/samples/<sample_id> |
| Resumes & Builder (8) | POST /api/resumes/upload · GET /api/resumes · GET /api/resumes/<id> · POST /api/resumes/builder · POST /api/resumes/<id>/versions · GET /api/resumes/<id>/versions/<vid>/export · PATCH /api/resumes/<id>/versions/<vid> · DELETE /api/resumes/<id> |
| Analyses & Reports (6) | POST /api/resumes/<id>/versions/<vid>/analyze · GET /api/analyses · GET /api/analyses/<aid> · POST /api/analyses/<aid>/assistant · DELETE /api/analyses/<aid> · GET /api/analyses/<aid>/export |


## Appendix B — ATS Knowledge Base (`ResumeIQ-ATS-KB-2026.1`) Categories

21 verified categories governing 22 deterministic rules in `backend/app/data/resumeiq_ats_rules.json`: FILE_FORMATS_AND_SIZE, TEXT_EXTRACTABILITY_AND_OCR, LAYOUT_COLUMNS_AND_TABLES, HEADERS_FOOTERS_AND_TEXTBOXES, SECTION_HEADINGS_AND_HIERARCHY, READING_ORDER_AND_PAGINATION, CONTACT_AND_IDENTITY_FIELDS, HYPERLINKS_AND_PORTFOLIO_URLS, DATE_FORMATS_AND_CHRONOLOGY, EDUCATION_AND_CREDENTIAL_FIELDS, EXPERIENCE_AND_CONTRIBUTION_EVIDENCE, SKILLS_TAXONOMY_AND_EVIDENCE, KEYWORD_AND_SYNONYM_MATCHING, JOB_DESCRIPTION_REQUIREMENTS, ANTI_GAMING_AND_HIDDEN_TEXT, WRITING_GRAMMAR_AND_CONSISTENCY, VISUAL_FONTS_AND_GRAPHICS, CANDIDATE_STAGE_AND_LENGTH, REGIONAL_AND_INDUSTRY_NORMS, PRIVACY_SECURITY_AND_FAIRNESS, and SCORING_TRANSPARENCY_AND_MYTHS.
