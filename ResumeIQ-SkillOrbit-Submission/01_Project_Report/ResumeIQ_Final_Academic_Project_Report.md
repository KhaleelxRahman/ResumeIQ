# ResumeIQ — Smart Resume Analyzer with AI-Based Feedback

**Institution:** Lords Institute of Engineering and Technology  
**Department:** Computer Science and Engineering (Artificial Intelligence and Machine Learning)  
**Degree:** Bachelor of Engineering (B.E.)  
**Student Name:** Md. Khaleel Ur Rahman | **Roll Number:** 160925748042  
**Project Type:** Individual (SkillOrbit AI Capstone) | **Academic Year:** 2026–2027  
**Project Mentor:** No Mentor Assigned  

---

## Certificate

This is to certify that the project work entitled **"ResumeIQ — Smart Resume Analyzer with AI-Based Feedback"** is a record of individual capstone project work carried out by **Md. Khaleel Ur Rahman** (Roll No.: **160925748042**), pursuing **Bachelor of Engineering (B.E.)** in **Computer Science and Engineering (Artificial Intelligence and Machine Learning)** at **Lords Institute of Engineering and Technology**, during the academic year **2026–2027**, under the **SkillOrbit AI Capstone Program**.

- **Project Mentor:** No Mentor Assigned
- **Head of the Department:** ___________________________
- **External Examiner:** ___________________________

---

## Declaration

I, **Md. Khaleel Ur Rahman** (Roll Number: **160925748042**), hereby declare that the project report entitled **"ResumeIQ — Smart Resume Analyzer with AI-Based Feedback"** submitted to **Lords Institute of Engineering and Technology** in partial fulfillment of the requirements for the award of the degree of **Bachelor of Engineering (B.E.)** in **Computer Science and Engineering (Artificial Intelligence and Machine Learning)** is my individual work carried out for the **SkillOrbit AI Capstone Program** during **2026–2027**.

- **Signature of Student:** ___________________________   **Date:** _______________

---

## Acknowledgement

I express my sincere gratitude to **Lords Institute of Engineering and Technology** and the **Department of Computer Science and Engineering (Artificial Intelligence and Machine Learning)** for providing an encouraging academic environment to pursue engineering innovation. I acknowledge the **SkillOrbit AI Capstone** team for defining the five-module Smart Resume Analyzer problem specification and open-source software maintainers of React, Vite, Python Flask, SQLAlchemy, PyMuPDF, python-docx, and ReportLab whose documented libraries enabled this implementation.

---

## Abstract

College students frequently face automated Applicant Tracking System (ATS) rejections before human screening due to multi-column layout breaks, unsubstantiated skill listings, and missing role keywords, while generic evaluation tools offer opaque scores or risk AI fabrication. **ResumeIQ** (*Smart Resume Analyzer with AI-Based Feedback*) addresses these challenges through an accessible, deterministic, and explainable full-stack web platform. Built using a React 18 + TypeScript + Vite frontend (deployed on Vercel) and a Python Flask 3 + SQLAlchemy 2 + Alembic REST backend (deployed on Render) with SQLite for local verification and Neon PostgreSQL for cloud persistence, ResumeIQ implements all five mandatory SkillOrbit modules: hardened PDF/DOCX upload and extraction with immediate binary cleanup, a student-fair 100-point Resume Quality Score across six tracks, boundary-guarded ATS keyword analysis over 73 canonical skills for *Data Analyst*, *Web Developer*, *AI Engineer*, and *Cloud Engineer*, rule-based recommendations across 22 audit checks (`ResumeIQ-ATS-KB-2026.1`), and history dashboards with ReportLab PDF exports, enhanced by a single-column Student Resume Builder. Verified test suites pass cleanly (61 backend pytest, 25 frontend Vitest, 5 builder unit tests) alongside live Vercel and Render health checks.

---

## Table of Contents

- Chapter 1 — Introduction .... 1
  - 1.1 Background .... 1
  - 1.2 Importance of Resume Evaluation .... 1
  - 1.3 ATS-Related Challenges .... 1
  - 1.4 Motivation .... 2
  - 1.5 Project Overview .... 2
- Chapter 2 — Literature Survey and Existing System .... 3
  - 2.1 Existing Resume Evaluation Approaches .... 3
  - 2.2 Comparative Analysis and Research Gap .... 3
- Chapter 3 — Problem Statement, Objectives and Scope .... 5
  - 3.1 Problem Statement .... 5
  - 3.2 Project Objectives .... 5
  - 3.3 Scope and Target Users .... 5
  - 3.4 Functional and Non-Functional Requirements .... 5
- Chapter 4 — Proposed System .... 6
  - 4.1 Overview of ResumeIQ .... 6
  - 4.2 Mandatory SkillOrbit Modules and Builder Enhancement .... 6
- Chapter 5 — System Architecture and Design .... 8
  - 5.1 Layered Architecture (Frontend, Backend, and Database) .... 8
  - 5.2 System Workflow and Data Flow .... 8
  - 5.3 Use Case and API Request Sequence .... 9
- Chapter 6 — Methodology and Algorithms .... 11
  - 6.1 PDF and DOCX Extraction & Preprocessing .... 11
  - 6.2 Metric Separation and Quality Scoring Algorithm .... 11
  - 6.3 Keyword Disambiguation, TF-IDF Similarity, and Smart Feedback .... 12
  - 6.4 Worked Mathematical Scoring Trace & Eight-Dimension Profile .... 13
- Chapter 7 — Database Design .... 14
  - 7.1 Database Strategy and Schema Migrations .... 14
  - 7.2 Entity-Relationship Design and Persistence Flow .... 14
- Chapter 8 — Implementation and Technology Stack .... 16
  - 8.1 Verified Software Stack and Configuration .... 16
  - 8.2 Module Organization and API Blueprints .... 16
  - 8.3 Security, Privacy, and Ephemeral Storage Safeguards .... 16
- Chapter 9 — Experimental Setup and Testing .... 18
  - 9.1 Hardware, Software, and Test Environment .... 18
  - 9.2 Verified Automated Tests, Browser Checks, and Production Probes .... 18
- Chapter 10 — Results and Discussion .... 20
  - 10.1 Live Production Walkthrough Using Synthetic Data .... 20
- Chapter 11 — Conclusion and Future Enhancements .... 26
  - 11.1 Project Achievements and SkillOrbit Alignment .... 26
  - 11.2 Honest Limitations .... 26
  - 11.3 Future Enhancements .... 26
- References .... 27
- Appendix A — Selected API Routes & Deployment References .... 28

## List of Figures

- Figure 5.1: High-Level System Architecture of ResumeIQ .... 8
- Figure 5.2: Complete Application Workflow & Error-Recovery Flowchart .... 9
- Figure 5.3: Level-1 System Data Flow Diagram .... 9
- Figure 5.4: Student Use Case Diagram Across Mandatory Modules .... 10
- Figure 5.5: Upload, Parse, Analysis, and Database Persistence Sequence .... 10
- Figure 7.1: ResumeIQ Entity-Relationship Diagram (All 10 SQLAlchemy Tables) .... 14
- Figure 10.1: Landing Page (/) with Editorial Hero, CTAs, and 3D Visual Stage .... 20
- Figure 10.2: Upload & Parse Studio (/analyze) with Extraction Confidence & Masked Contacts .... 21
- Figure 10.3: Evaluation Configuration (/results) — Career Role & Student/Fresher Track .... 21
- Figure 10.4: Resume Quality Score (72/100), Structure (78/100), ATS (84/100) & 8 Dimensions .... 22
- Figure 10.5: Side-by-Side Quality Category & Weighted ATS Parseability Breakdowns .... 22
- Figure 10.6: Skill Proof Audit and Filterable Matched vs. Missing Role Keywords .... 23
- Figure 10.7: Prioritized Smart Feedback (High/Medium Filters) & Non-Fabricating Templates .... 23
- Figure 10.8: Workspace Dashboard & History (/history) with KPIs and Audit PDF Export .... 24
- Figure 10.9: Student Resume Builder (/builder) Loaded with Synthetic 'Alex Morgan' Starter .... 24
- Figure 10.10: Builder Template Switch to Single-Column 'Academic Editorial' .... 25
- Figure 10.11: Rendered Page 1 of Exported Vector PDF Downloaded Live from Render .... 25

## List of Tables

- Table 2.1: Comparison Between Existing Screening Approaches and ResumeIQ .... 3
- Table 4.1: Mandatory SkillOrbit Job Roles Seeded in backend/app/data/roles_seed.json .... 7
- Table 6.1: Verified 100-Point Resume Quality Rubric & Worked Synthetic Example .... 12
- Table 7.1: Summary of Database Tables, Keys, and Persistence Purpose .... 15
- Table 8.1: Verified Implementation Technology Stack .... 16
- Table 8.2: Verified Security & Privacy Controls Implemented in Source Code .... 17
- Table 9.1: Verified Automated, Manual, and Production QA Evidence .... 18
- Table 9.2: Verified Automated Test Modules Across Backend and Frontend .... 19
- Table A.1: Selected REST API Blueprints Implemented in backend/app/api/ .... 28

## Abbreviations

| Abbr. | Expansion | Abbr. | Expansion |
|---|---|---|---|
| AI/NLP | Artificial Intelligence / Natural Language Processing | API/REST | Application Programming Interface / Representational State Transfer |
| ATS | Applicant Tracking System | CORS/CSRF | Cross-Origin Resource Sharing / Cross-Site Request Forgery |
| DOCX | Office Open XML Word Document | ERD/DFD | Entity-Relationship Diagram / Data Flow Diagram |
| JSON/DTO | JavaScript Object Notation / Data Transfer Object | ORM | Object-Relational Mapping |
| PDF/PII | Portable Document Format / Personally Identifiable Information | TF-IDF | Term Frequency–Inverse Document Frequency |

---

## Chapter 1 — Introduction

### 1.1 Background

Preparing an effective curriculum vitae is an essential milestone for undergraduate engineering students transitioning into technical internships and entry-level roles. Across campus placements and online recruitment portals, organizations receive hundreds of applications per opening and rely heavily on Applicant Tracking Systems (ATS) to parse documents, index keywords, and shortlist profiles before a human recruiter reviews any submission.

Despite possessing foundational academic coursework and practical coding projects, many college students fail initial digital screening due to avoidable structural and lexical issues: multi-column tables that scramble linear text extraction, missing standard headings, unsubstantiated skill lists lacking project context, or divergence between student terminology and target job descriptions. ResumeIQ was designed under the SkillOrbit AI Capstone program as an accessible, student-first web platform that diagnoses resume readability, quality, and role alignment transparently.

### 1.2 Importance of Resume Evaluation

Constructive pre-submission evaluation bridges the gap between student academic output and employer screening heuristics. When candidates understand how automated parsers interpret section boundaries, how technical terms are corroborated by project evidence, and which required competencies are missing from extracted text, they can iterate systematically rather than relying on guesswork.

Equally important is fairness during evaluation. Entry-level applicants rarely possess multi-year corporate employment histories; rigorous student evaluation must weigh university education, capstone or laboratory projects, certifications, hackathons, and internships appropriately rather than penalizing freshers against senior industry templates.

### 1.3 ATS-Related Challenges

Modern digital screening pipelines introduce four recurring technical hurdles for applicants:

- **Parsing and Layout Loss:** Decorative multi-column layouts, embedded text boxes, icons, and rasterized image scans frequently cause automated text extractors to drop contact details or merge unrelated bullet points.
- **Lexical Ambiguity and Token Boundaries:** Naive keyword scanners suffer from false positives (matching `Java` inside `JavaScript` or `C` inside arbitrary words) and false negatives when synonyms such as `Postgres` vs. `PostgreSQL` are ignored.
- **Conflated Scoring Metrics:** Many public checkers merge formatting hygiene, document readability, and role-specific keyword overlap into a single unexplainable percentage score.
- **Unsubstantiated Generative Rewrites:** Generative wrappers that invent numeric impact claims create serious academic and ethical risks during technical interviews.

### 1.4 Motivation

The primary motivation behind ResumeIQ is to build a free-first, privacy-conscious, and completely explainable diagnostic workbench tailored for undergraduate engineering students. Rather than operating as an opaque black box or demanding paid subscriptions, the platform relies on deterministic document inspection, transparent mathematical scoring formulas, immediate deletion of uploaded binary files, and a tightly integrated ATS-safe Resume Builder that allows students to repair structural weaknesses directly.

### 1.5 Project Overview

ResumeIQ (`Smart Resume Analyzer with AI-Based Feedback`) is an individual capstone project adhering to all five mandatory modules defined by SkillOrbit: (1) Resume Upload and Parsing, (2) Resume Score Analyzer, (3) ATS Keyword Checker for *Data Analyst*, *Web Developer*, *AI Engineer*, and *Cloud Engineer*, (4) Smart Feedback System, and (5) Dashboard and Report Generation. In addition, an interactive **Student Resume Builder** enables authoring, version snapshotting, template switching (*Swiss Technical* and *Academic Editorial*), and ReportLab PDF export.

## Chapter 2 — Literature Survey and Existing System

### 2.1 Existing Resume Evaluation Approaches

Current candidate-facing resume evaluation and screening systems generally fall into four broad categories, each exhibiting structural trade-offs when applied to college student portfolios:

- **Manual Peer and Career-Cell Review:** Offers nuanced contextual advice but suffers from high faculty-to-student ratios, long turnaround times during peak placement drives, and inconsistent rubric application.
- **Legacy Exact-String ATS Parsers:** Extract keywords strictly using brittle string matching without alias normalization, boundary disambiguation, or section-context verification.
- **Commercial SaaS Resume Checkers:** Provide visual dashboards behind paywalls or mandatory account walls, frequently hiding scoring formulas and applying generic corporate experience penalties to student resumes.
- **Ungrounded Generative AI Wrappers:** Rely purely on large language model prompts to assign subjective scores and rewrite bullet points, introducing non-deterministic variability, privacy exposure of candidate PII, and hallucinated metrics.

### 2.2 Comparative Analysis and Research Gap

Table 2.1 contrasts existing categories against the deterministic architectural design implemented in ResumeIQ.

**Table 2.1: Comparison Between Existing Screening Approaches and ResumeIQ**

| Evaluation Criterion | Conventional Screening / SaaS Tools | ResumeIQ Implemented Approach |
| --- | --- | --- |
| Scoring Transparency | Opaque single composite score | Four distinct scores + exact category deductions |
| Student / Fresher Fairness | Penalizes missing corporate titles | 6 candidate tracks reallocate credit to projects |
| Keyword Precision | Substring errors or strict exact match | 73-skill canonical map + strict boundary guards |
| Hallucination Control | LLM rewrites may invent metrics | Deterministic rules + [metric] factual templates |
| File Privacy & Retention | Retains PDFs; forced login accounts | Anonymous SHA-256 token; zero binary storage |
| Actionable Authoring | Feedback decoupled from editing | Integrated ATS-safe PDF Builder & re-analysis |

The identified research and engineering gap is clear: students require a reproducible, deterministic, zero-fabrication system that clearly separates **extraction confidence**, **document quality**, **ATS parseability**, and **role-specific skill alignment**, backed by live section-level snippet evidence and an integrated authoring loop.

## Chapter 3 — Problem Statement, Objectives and Scope

### 3.1 Problem Statement

As specified in the SkillOrbit AI Capstone project brief, college students routinely prepare resumes without clear visibility into ATS formatting rules, target-role technical expectations, keyword density, or structural completeness. Without transparent diagnostic tools calibrated for academic backgrounds, candidates receive delayed or uninformative rejections and struggle to translate coursework and projects into recruiter-readable evidence.

### 3.2 Project Objectives

1. Build a secure browser-to-API upload pipeline accepting PDF and DOCX resumes up to 5 MB with strict format validation, scanned-PDF detection, and immediate binary file deletion.
2. Implement an explainable 100-point Resume Quality Score across Structure, Skills, Education, Projects, Contact, and Completeness calibrated fairly for students and freshers.
3. Develop a deterministic ATS Keyword Checker evaluating *Data Analyst*, *Web Developer*, *AI Engineer*, and *Cloud Engineer* tracks alongside custom job descriptions and custom skill lists.
4. Construct a rule-based Smart Feedback engine (`ResumeIQ-ATS-KB-2026.1`) providing formatting, project, certification, and internship recommendations without inventing candidate facts.
5. Deliver a workspace dashboard tracking multi-version score improvements, downloadable ReportLab PDF audit reports, and an integrated ATS-safe Resume Builder.

### 3.3 Scope and Target Users

Target users include undergraduate engineering students (B.E./B.Tech), internship applicants, recent graduates, and career switchers. Within SkillOrbit capstone boundaries, the system intentionally excludes deep-learning model training, paid external LLM APIs, server-side OCR for image scans, multi-tenant enterprise SSO, and heavy GPU clusters.

### 3.4 Functional and Non-Functional Requirements

- **Functional Requirements:** Multi-format PDF/DOCX parsing (`<= 5 MB`); editable parse preview; anonymous workspace session persistence; Quality, Structure, ATS, and Role evaluations; grounded Q&A assistant; history tracking; ReportLab PDF exports for both analysis audits and built resumes.
- **Non-Functional Requirements:** Deterministic reproducibility (`1.0.0-deterministic`); `WCAG 2.1 AA` keyboard/screen-reader accessibility across desktop and mobile viewports; strict workspace isolation (`404` on cross-workspace queries); sliding-window rate throttling; zero binary persistence; TLS/PostgreSQL cloud durability.

## Chapter 4 — Proposed System

### 4.1 Overview of ResumeIQ

ResumeIQ integrates automated resume diagnostics and structured authoring inside a single web workspace. Rather than returning one blended metric, the system cleanly isolates four independent signals: **Extraction Confidence** (`0.0–1.0`), **Resume Quality Score** (`0–100`), **ATS Compatibility Estimate** (`0–100`), and **Job-Role Skill Match** (`0–100%`), alongside an 8-dimension independent capability profile.

### 4.2 Mandatory SkillOrbit Modules and Builder Enhancement

- **Module 1 — Resume Upload and Parsing:** Validates `.pdf` and `.docx` files using magic bytes and OOXML archive checks (`backend/app/parsers/detector.py`), extracts linear text and hyperlinks via PyMuPDF and python-docx, computes extraction confidence, masks contact PII in summaries, and deletes temporary binary files immediately.
- **Module 2 — Resume Score Analyzer:** Evaluates six weighted categories totaling 100 points (`Structure 20`, `Skills 20`, `Education 15`, `Projects 15`, `Contact 10`, `Completeness 20`), applying fair reallocation for student, internship, and career-change tracks (`backend/app/services/scoring_service.py`).
- **Module 3 — ATS Keyword Checker:** Compares extracted sections against the four seeded SkillOrbit roles (`14` skills each), custom pasted job descriptions, or custom skill lists using `73` canonical skill definitions and contextual boundary disambiguation (`backend/app/nlp/skill_matcher.py`).
- **Module 4 — Smart Feedback System:** Runs `22` deterministic audit rules (`ResumeIQ-ATS-KB-2026.1`), groups suggestions across formatting, projects, certifications, and experience, offers non-fabricating `[metric]` templates, and provides a snapshot-grounded Q&A assistant.
- **Module 5 — Dashboard and Report Generation:** Displays historical runs, multi-version score deltas, ATS component breakdowns, and streams multi-section ReportLab PDF audit reports (`GET /api/analyses/<id>/export`).
- **Value-Added Enhancement — Student Resume Builder:** Enables blank, Student Starter, or parsed-upload editing (`BuilderPage.tsx`), dynamic section reordering, live preview switching between *Swiss Technical* and *Academic Editorial* templates, version snapshotting, and vector PDF export.

**Table 4.1: Mandatory SkillOrbit Job Roles Seeded in backend/app/data/roles_seed.json**

| Target Job Role | Mandatory Skills (Weight 2.0) | Preferred Skills (Weight 1.0) | Total Seeded |
| --- | --- | --- | --- |
| Data Analyst | SQL, Python, Excel, Data Analysis, Data Visualization, Statistics (6) | Power BI, Tableau, Pandas, NumPy, Matplotlib, ETL, Communication, Problem Solving (8) | 14 |
| Web Developer | HTML, CSS, JavaScript, React, Git, REST API, SQL (7) | TypeScript, Node.js, Tailwind CSS, Testing, Responsive Design, Docker, CI/CD (7) | 14 |
| AI Engineer | Python, Machine Learning, Deep Learning, NLP, Data Analysis, TensorFlow, PyTorch (7) | Scikit-learn, Pandas, NumPy, FastAPI, spaCy, NLTK, Git (7) | 14 |
| Cloud Engineer | Linux, Cloud Computing, AWS, Docker, Networking, Git, CI/CD (7) | Kubernetes, Terraform, Python, Bash, Monitoring, Security, PostgreSQL (7) | 14 |

## Chapter 5 — System Architecture and Design

### 5.1 Layered Architecture (Frontend, Backend, and Database)

ResumeIQ enforces a strict separation between the presentation layer (React 18 Single Page Application) and the business/persistence layer (Python Flask 3 REST API backed by SQLAlchemy 2 and PostgreSQL/SQLite). All scoring formulas, NLP rule engines, file security checks, and PDF generators execute exclusively server-side so client tampering cannot alter scores.

![Figure 5.1: High-Level System Architecture of ResumeIQ](design/diag_1.png)  
*Figure 5.1: High-Level System Architecture of ResumeIQ*

In local development, `server.ts` runs Express middleware around Vite on port `3000`, forwards `/api/*` requests directly to Flask on port `5000`, and automatically bootstraps `backend/.venv` and Alembic migrations. In production, Vercel serves the static Vite build over HTTPS and communicates with the Render Gunicorn Flask service via configured CORS credentials (`https://resumeiq-kcnz.onrender.com`).

### 5.2 System Workflow and Data Flow

The operational execution flow follows the seven-stage pipeline specified in the SkillOrbit capstone brief while adding safe recovery paths for scanned PDFs, oversized payloads, and Builder editing workflows (Figure 5.2 and Figure 5.3).

![Figure 5.2: Complete Application Workflow & Error-Recovery Flowchart](design/diag_2.png)  
*Figure 5.2: Complete Application Workflow & Error-Recovery Flowchart*

![Figure 5.3: Level-1 System Data Flow Diagram](design/diag_3.png)  
*Figure 5.3: Level-1 System Data Flow Diagram*

### 5.3 Use Case and API Request Sequence

An anonymous student actor interacts across upload, role evaluation, feedback review, history inspection, and Builder PDF export without requiring third-party account registration (Figure 5.4). All API routes serialize structured validation responses via Pydantic v2 DTOs and return standardized JSON error envelopes (`Figure 5.5`).

![Figure 5.4: Student Use Case Diagram Across Mandatory Modules](design/diag_4.png)  
*Figure 5.4: Student Use Case Diagram Across Mandatory Modules*

![Figure 5.5: Upload, Parse, Analysis, and Database Persistence Sequence](design/diag_6.png)  
*Figure 5.5: Upload, Parse, Analysis, and Database Persistence Sequence*

## Chapter 6 — Methodology and Algorithms

### 6.1 PDF and DOCX Extraction & Preprocessing

Uploaded binaries (`<= 5 MB`) undergo magic-byte inspection (`%PDF-` or ZIP `PK\x03\x04`), HTML/SVG/script signature checks, and OOXML archive inspection blocking compression ratios above `120x`, archives exceeding `250` entries or `25 MB` uncompressed, VBA macros, and raw XML `<!ENTITY` / `<!DOCTYPE` declarations (`backend/app/parsers/detector.py`). Files are written solely inside an `ephemeral_upload_path` temporary directory deleted unconditionally in a `finally` block.

PyMuPDF (`fitz`) extracts text blocks sorted in linear top-to-bottom order along with clickable URI annotations and image-only scan checks (`alnum < 60` with images raises `422 SCANNED_PDF_DETECTED`). For DOCX inputs, `python-docx` extracts ordered paragraphs and table cells while attaching a layout warning when tables are detected. Section boundaries are normalized via deterministic heading rules into standard types (`summary`, `education`, `skills`, `projects`, `experience`, `internships`, `research`, `certifications`, `achievements`, `languages`, `other`).

### 6.2 Metric Separation and Quality Scoring Algorithm

ResumeIQ computes four distinct measurements kept strictly separate across backend schemas and UI views:

1. **Extraction Confidence (`0.00–1.00`):** Weighted check over alphanumeric yield (`0.25`), section recognition (`0.25`), contact completeness (`0.15`), clean linear reading order (`0.20`), and formatting noise (`0.15`), classified into `HIGH` (`>= 0.80`), `MODERATE` (`0.55–0.79`), or `LOW` (`< 0.55`).
2. **Resume Quality Score (`0–100`):** Deterministic sum of Structure (`20`), Skills (`20`), Education (`15`), Projects (`15`), Contact (`10`), and Completeness (`20`). Under `student_fresher`, `internship`, and `career_change` tracks, substantial projects (`>= 120` characters) plus certifications or achievements reallocate the `+5` Structure points normally reserved for formal experience.
3. **ATS Compatibility Estimate (`0–100`):** Weighted parseability model combining Text Extract Parseability (`30%`), Standard Section Headings (`20%`), Skill Keyword Density (`35%`), and Length/Readability (`15%`). Presented explicitly as an estimate, never as a guarantee of external ATS selection.
4. **Job-Role Skill Match (`0–100%`):** Weighted ratio of `sum(weight_i * status_multiplier_i) / sum(weight_i)` across mandatory (`2.0`) and preferred (`1.0`) skills.

**Table 6.1: Verified 100-Point Resume Quality Rubric & Worked Synthetic Example**

| Quality Category | Max Points | Evaluated Signals | Verified Synthetic Check |
| --- | --- | --- | --- |
| Structure | 20 | Summary (4), Exp/Fairness (5), Edu (4), Skills (4), Projects (3) | 11 / 20 |
| Skills | 20 | Canonical skills count (10+=20, 6–9=15, 3–5=10, 1–2=5) | 15 / 20 (7 skills) |
| Education | 15 | Degree keyword + institution + graduation year | 10 / 15 |
| Projects | 15 | Project depth (>=120 chars), technical nouns, metrics | 12 / 15 |
| Contact | 10 | Email (4), Phone (2), LinkedIn (2), GitHub/Portfolio (2) | 8 / 10 |
| Completeness | 20 | 150–900 word window, action verbs, numbers, certifications | 10 / 20 |
| Total Quality | 100 | Exact reproducible sum returned by scoring_service.py | 66 / 100 (ATS: 74 / 100) |

### 6.3 Keyword Disambiguation, TF-IDF Similarity, and Smart Feedback

Canonical skill detection (`skill_matcher.py`) scans resume sections against `73` curated technical entries (`skill_aliases.json`), assigning match multipliers: `1.0` (*Exact Match*), `0.75` (*Recognized Synonym / Implied Parent*), `0.25` (*Uncertain Context*), and `0.0` (*Not Found in Extracted Text*). Custom disambiguation guards prevent false triggers on `C` (blocking `Grade C` or `Option C`), `R` (blocking `R&D`), `Go`, `DSA`, `AWS`, and `Azure`.

Unlike cloud systems requiring deep-learning inference or live LLMs, the production NLP module (`hybrid_semantic.py`) uses pure-Python sublinear Term-Frequency unigram/bigram cosine similarity (`1 + log(tf)`) for contextual comparison (`hf_mode="disabled"`, `ENABLE_HF_EMBEDDINGS=false`). An optional `sentence-transformers` hook (`BAAI/bge-small-en-v1.5`) exists solely behind an explicit off-by-default environment toggle. Neither deep-learning model training nor generative LLM APIs are used.

Smart Feedback (`resume_auditor.py` and `_generate_recommendations`) applies `22` curated audit rules (`ResumeIQ-ATS-KB-2026.1`) spanning formatting, projects, certifications, internships, inverted date ranges, conflicting GPAs, and missing links, pairing factual Observed Evidence with rewrite templates containing explicit `[metric]` placeholders. Finally, ReportLab (`analysis_pdf_exporter.py` and `resume_pdf_exporter.py`) generates single-column, selectable-text vector PDF reports.

### 6.4 Worked Mathematical Scoring Trace & Eight-Dimension Profile

To confirm deterministic arithmetic, `app.services.scoring_service` was executed directly against a synthetic 165-word student profile containing Education (`B.Tech CSE`), Skills (`7` canonical skills), Projects (`>120` chars without numeric metrics), one action verb (`built`), `0.90` extraction confidence, and email, phone, and LinkedIn indicators under the `student_fresher` track:

- **Resume Quality Calculation:** Structure (`11/20`: summary missing -4, experience/reallocation missing -5) + Skills (`15/20`: 6–9 tier) + Education (`10/15`: institution/year missing -5) + Projects (`12/15`: narrative present without numeric metrics -3) + Contact (`8/10`: portfolio missing -2) + Completeness (`10/20`: 1 action verb, zero metrics, zero certs) = **66 / 100**.
- **ATS Compatibility Estimate:** Parseability (`0.90 * 30 = 27/30`) + Standard Headings (`12/20`) + Skill Density (`7` skills -> `20/35`) + Readability (`165` words -> `15/15`) = **74 / 100**.

Alongside those totals, `IndependentScoresDTO` separates eight orthogonal sub-scores (`resume_structure_score`, `ats_readability_score`, `technical_skills_score`, `project_impact_score`, `experience_relevance_score`, `education_relevance_score`, `jd_match_score`, and `overall_resume_score`) so a missing job description never distorts structural readability or academic project evaluation.

## Chapter 7 — Database Design

### 7.1 Database Strategy and Schema Migrations

ResumeIQ uses SQLAlchemy 2 ORM models (`backend/app/models/entities.py`) paired with Alembic schema migrations (`backend/alembic/versions/`). For local development and automated `pytest` execution, the application uses SQLite (`sqlite:///./resumeiq_dev.db`). In production (`FLASK_ENV=production`), `AppConfig` enforces a valid Neon PostgreSQL URI (`postgresql+psycopg://` with `sslmode=require`, `pool_pre_ping=True`, and `pool_recycle=240`) and refuses startup if SQLite is configured.

Four Alembic revisions manage schema evolution chronologically up to head `c3d4e5f6a7b8` (adding six candidate experience tracks alongside normalized analysis detail JSON columns).

### 7.2 Entity-Relationship Design and Persistence Flow

Ten core relational entities enforce cascade ownership from anonymous workspaces down to resume versions, segmented sections, analysis snapshots, skill proof matches, and prioritized recommendations (Figure 7.1 and Table 7.1).

![Figure 7.1: ResumeIQ Entity-Relationship Diagram (All 10 SQLAlchemy Tables)](design/diag_5.png)  
*Figure 7.1: ResumeIQ Entity-Relationship Diagram (All 10 SQLAlchemy Tables)*

**Table 7.1: Summary of Database Tables, Keys, and Persistence Purpose**

| Table Name | Primary Key / Foreign Keys | Stored Data & Lifecycle Role |
| --- | --- | --- |
| workspaces | id (UUID PK), token_hash (UQ) | SHA-256 hashed session token, created_at, expires_at (30d TTL) |
| resumes | id, workspace_id (FK CASCADE) | Resume title, source_type (upload_pdf/docx, builder, sample), active_version_id |
| resume_versions | id, resume_id (FK CASCADE) | Version number (v1, v2..), raw_text, masked_contact_json, structured_payload_json, warnings |
| resume_sections | id, resume_version_id (FK) | Ordered section_type, raw_heading, content_text, sort_order |
| job_roles / role_skills | id, job_role_id (FK) | Seeded Data Analyst, Web Dev, AI Engineer, Cloud Engineer & weighted requirements |
| job_descriptions | id, workspace_id (FK) | User-submitted target JD titles and parsed requirement payloads |
| analyses | id, workspace_id, resume_version_id | Quality, ATS, Role Match, Structure scores, track, and full detail JSON snapshot |
| analysis_skill_matches | id, analysis_id (FK CASCADE) | Matched/synonym/missing status, evidence_section, snippet |
| recommendations | id, analysis_id (FK CASCADE) | Priority (high/medium/low), category, title, and actionable explanation |

## Chapter 8 — Implementation and Technology Stack

### 8.1 Verified Software Stack and Configuration

All dependencies listed in Table 8.1 were directly verified in `package.json`, `frontend/package.json`, and `backend/requirements.txt`. Note that although the SkillOrbit capstone brief suggests `spaCy`/`NLTK` and `SQLite`/`MySQL` as illustrative tools, ResumeIQ implements `SQLite` (dev/test) with `Neon PostgreSQL` (prod) and pure-Python boundary-guarded regex + TF-IDF matching (no runtime `spaCy`/`NLTK` packages required in `backend/requirements.txt`; `spaCy` and `NLTK` exist solely as evaluated target keywords inside `roles_seed.json`).

**Table 8.1: Verified Implementation Technology Stack**

| Layer | Package / Service & Verified Spec | Implemented Responsibility |
| --- | --- | --- |
| Frontend UI | React 18.3.1, TypeScript 5.7.2, Vite 8.4.0, Tailwind CSS 4.0.0 | Accessible SPA routes, Resume Builder, result charts |
| 3D & Motion | Three.js 0.170.0, @react-three/fiber 8.17.10, Framer Motion 11.15.0 | Lazy desktop landing prism + SVG reduced-motion fallback |
| Backend API | Python (3.11.2 local / 3.13.2 Render), Flask >=3.1, Pydantic >=2.10, Gunicorn >=23 | 6 API blueprints, validation DTOs, CSRF/rate limits |
| Database | SQLAlchemy >=2.0, Alembic >=1.14, psycopg[binary] >=3.2 | SQLite local/pytest; Neon PostgreSQL production store |
| Document & PDF | PyMuPDF >=1.25, python-docx >=1.1, ReportLab >=4.2 | Safe PDF/DOCX extraction; vector PDF audit & resume export |
| Cloud Hosting | Vercel (frontend/), Render Web Service (backend/), Neon | Static edge SPA -> HTTPS CORS -> Gunicorn 1w x 4t -> TLS DB |

### 8.2 Module Organization and API Blueprints

Frontend routing (`frontend/src/App.tsx`) exposes `/`, `/analyze`, `/results`, `/results/:analysisId`, `/history`, `/builder`, and `/about` backed by a centralized in-memory `apiClient.ts` wrapper (`X-Workspace-Token` + `HttpOnly` cookie + `X-Requested-With` CSRF header). Backend routes (`backend/app/api/`) mount cleanly under `/api` across six blueprints (`health`, `workspaces`, `roles`, `samples`, `resumes`, `analyses`) providing 24 HTTP method/endpoint combinations (`18` distinct route paths).

### 8.3 Security, Privacy, and Ephemeral Storage Safeguards

Because uploaded resumes may contain student personal data, ResumeIQ enforces workspace isolation, strict transport/browser security headers, input sanitization, and immediate binary cleanup across all processing endpoints (Table 8.2).

**Table 8.2: Verified Security & Privacy Controls Implemented in Source Code**

| Control Area | Verified Implementation Details | Backend / Frontend Module |
| --- | --- | --- |
| Anonymous Session Tokens | CSPRNG 256-bit token hashed with SHA-256 on server; client keeps token only in JS memory + HttpOnly cookie | auth_workspace.py, apiClient.ts |
| Ownership & CSRF Guard | workspace_id scoped queries return 404 on cross-workspace IDs; Origin / X-Requested-With enforced | auth_workspace.py |
| Ephemeral Binary Storage | Uploads extracted inside TemporaryDirectory deleted immediately in finally block; zero permanent file retention | storage.py, detector.py |
| Upload & OOXML Hardening | 5 MB ceiling, magic-byte inspection, <=120x zip ratio, <=250 entries, <=25 MB uncompressed, <!ENTITY block | detector.py |
| Rate Limiting & Headers | In-memory sliding-window limiter (15–20 req/min -> 429) + nosniff, HSTS, Cache-Control: no-store | rate_limit.py, __init__.py |
| Workspace Expiration | Lazy 30-day TTL purge + instant user cascade wipe via DELETE /api/workspaces/current | workspaces.py |

## Chapter 9 — Experimental Setup and Testing

### 9.1 Hardware, Software, and Test Environment

ResumeIQ operates on standard student hardware (x86_64/arm64 dual-core CPU, 4 GB RAM minimum for local tooling) using Node.js 22, Python 3.11.2 (`backend/.venv`) locally, Python 3.13.2 on Render, and SQLite temporary/in-memory databases for isolated pytest runs. Production verification targets live HTTPS deployments on Vercel and Render without executing destructive writes against production Neon PostgreSQL.

### 9.2 Verified Automated Tests, Browser Checks, and Production Probes

Table 9.1 clearly separates automated unit/integration test execution, manual headless browser verification, and live production HTTP readiness checks verified on **1 December 2026**.

**Table 9.1: Verified Automated, Manual, and Production QA Evidence**

| Category & Type | Executed Command / Probe | Verified Scope & Result |
| --- | --- | --- |
| Automated Backend (pytest) | ./backend/.venv/bin/pytest backend/tests -q --tb=short | 61 passed, 0 failed (8.04s) across 15 files |
| Automated Frontend (Vitest) | npm --prefix frontend test | 7 files, 25 tests passed in jsdom |
| Automated Pure Unit (node:test) | npx tsx --test frontend/src/features/builder/builderModel.test.ts | 5 subtests passed, 0 failed |
| Static Type Check & Build | npm run lint && npm run build | 0 TypeScript errors; Vite built 1,975 modules (903ms) |
| Manual Browser E2E | Headless Chromium walkthrough (1440x900) on Vercel+Render | Verified /, upload, AI Engineer eval, /history, Builder PDF |
| Production Probes (curl) | GET Vercel /, GET Render /api/health, OPTIONS CORS | HTTP/2 200; db='ok', nlp_ready=true, hf_mode='disabled' |

Table 9.2 maps key verified test modules across both backend (`backend/tests/`) and frontend (`frontend/src/test/`). Automated line-coverage percentage (`--cov`) and CI-scheduled Playwright pipelines were not run and remain unverified.

**Table 9.2: Verified Automated Test Modules Across Backend and Frontend**

| Suite & File(s) | Targeted Verification Scope |
| --- | --- |
| test_health_and_db.py, test_phase13_production.py | Health probes, Alembic schema creation, core SkillOrbit seeding, prod SQLite guard |
| test_workspace_auth.py, test_security_phase11.py | SHA-256 auth, workspace 404 isolation, CSRF checks, ZIP-bomb/XXE blocking, 429 limits |
| test_temp_cleanup.py, test_resume_upload_and_parsing.py | Ephemeral file deletion on pass/fail, PDF/DOCX parsing, scanned-PDF 422 rejection |
| test_scoring.py, test_skill_matcher.py, test_hybrid_engine.py | 100-pt rubric, student fairness, C/C++/R/Go guards, TF-IDF cosine similarity fallback |
| test_ultimate_engines.py, test_benchmark_18_resumes.py | Chronology/GPA consistency audit, 8 dimensions, 18-resume corpus track calibration |
| test_analyses_api_and_reports.py, test_resume_builder.py | Role/JD evaluation API, ReportLab Audit & Builder PDF exports, version snapshotting |
| Vitest (7 files) & builderModel.test.ts (5 tests) | UI routes, SVG prism fallback, Builder edit/dedup/reorder, in-memory token checks |

## Chapter 10 — Results and Discussion

### 10.1 Live Production Walkthrough Using Synthetic Data

All figures below were captured directly from the live production web application (`https://resume-iq-xi-two.vercel.app/`) connected to Render and Neon PostgreSQL (`1440x900` desktop viewport) using built-in synthetic student profiles (`Synthetic Fresher Sample — Data Analyst` and `Alex Morgan`). Evaluated scores reflect transparent rule calculations and do not imply employment guarantees.

![Figure 10.1: Landing Page (/) with Editorial Hero, CTAs, and 3D Visual Stage](screenshots/01_landing_page.png)  
*Figure 10.1: Landing Page (/) with Editorial Hero, CTAs, and 3D Visual Stage*

**Figure 10.1** demonstrates initial workspace onboarding, Zero Binary Retention disclosure, and quick navigation to the diagnostic Upload Studio and Resume Builder. **Figure 10.2** shows `/analyze` parsing the synthetic sample cleanly (`100% HIGH CONFIDENCE`), masking contact PII (`s***@example.com`), and detecting 11 canonical technical skills.

![Figure 10.2: Upload & Parse Studio (/analyze) with Extraction Confidence & Masked Contacts](screenshots/02_resume_upload_interface.png)  
*Figure 10.2: Upload & Parse Studio (/analyze) with Extraction Confidence & Masked Contacts*

![Figure 10.3: Evaluation Configuration (/results) — Career Role & Student/Fresher Track](screenshots/03_role_selection.png)  
*Figure 10.3: Evaluation Configuration (/results) — Career Role & Student/Fresher Track*

**Figure 10.3** illustrates the four evaluation modes (*Career Role*, *Job Description*, *Custom Skills*, and *General Audit*) with *Student / Fresher* and *AI Engineer* selected. Executing the evaluation produces four distinct top metrics (**Figure 10.4**): Resume Quality Score (`72/100`), Structure Score (`78/100`), ATS Compatibility Estimate (`84/100`), and AI Engineer Role Match (`43%`), supported by an 8-dimension capability breakdown.

![Figure 10.4: Resume Quality Score (72/100), Structure (78/100), ATS (84/100) & 8 Dimensions](screenshots/05_resume_quality_score.png)  
*Figure 10.4: Resume Quality Score (72/100), Structure (78/100), ATS (84/100) & 8 Dimensions*

![Figure 10.5: Side-by-Side Quality Category & Weighted ATS Parseability Breakdowns](screenshots/06_ats_compatibility_results.png)  
*Figure 10.5: Side-by-Side Quality Category & Weighted ATS Parseability Breakdowns*

**Figure 10.5** details the exact ATS weight components (`30/30` Parseability, `12/20` Standard Headings, `32/35` Skill Density, `10/15` Format/Readability) alongside explicit Quality deductions. **Figure 10.6** presents the Skill Proof Audit (distinguishing skills evidenced in project descriptions vs. listed only) and filterable Matched/Missing skill snippets.

![Figure 10.6: Skill Proof Audit and Filterable Matched vs. Missing Role Keywords](screenshots/07_matched_missing_skills.png)  
*Figure 10.6: Skill Proof Audit and Filterable Matched vs. Missing Role Keywords*

![Figure 10.7: Prioritized Smart Feedback (High/Medium Filters) & Non-Fabricating Templates](screenshots/08_smart_feedback.png)  
*Figure 10.7: Prioritized Smart Feedback (High/Medium Filters) & Non-Fabricating Templates*

**Figure 10.7** shows ranked improvement recommendations (`All (7)`, `High (2)`, `Medium (5)`) grounded in Observed Evidence with `[metric]` rewrite templates. **Figure 10.8** shows the workspace `/history` dashboard summarizing persisted runs, score KPIs, and one-click ReportLab Audit PDF generation.

![Figure 10.8: Workspace Dashboard & History (/history) with KPIs and Audit PDF Export](screenshots/09_dashboard_history.png)  
*Figure 10.8: Workspace Dashboard & History (/history) with KPIs and Audit PDF Export*

![Figure 10.9: Student Resume Builder (/builder) Loaded with Synthetic 'Alex Morgan' Starter](screenshots/10_resume_builder.png)  
*Figure 10.9: Student Resume Builder (/builder) Loaded with Synthetic 'Alex Morgan' Starter*

Finally, **Figure 10.9** and **Figure 10.10** illustrate the interactive Resume Builder editing synthetic student `Alex Morgan` and switching templates from *Swiss Technical* to *Academic Editorial* with live paper preview, while **Figure 10.11** displays the actual selectable-text ReportLab PDF downloaded from the live Render backend.

![Figure 10.10: Builder Template Switch to Single-Column 'Academic Editorial'](screenshots/11_template_selection.png)  
*Figure 10.10: Builder Template Switch to Single-Column 'Academic Editorial'*

![Figure 10.11: Rendered Page 1 of Exported Vector PDF Downloaded Live from Render](screenshots/12_exported_resume_pdf.png)  
*Figure 10.11: Rendered Page 1 of Exported Vector PDF Downloaded Live from Render*

## Chapter 11 — Conclusion and Future Enhancements

### 11.1 Project Achievements and SkillOrbit Alignment

ResumeIQ satisfies every functional and academic objective of the SkillOrbit AI Capstone specification (*Smart Resume Analyzer with AI-Based Feedback*). All five mandatory modules—secure `.pdf`/`.docx` parsing, student-fair 100-point scoring, boundary-safe ATS keyword checking across *Data Analyst*, *Web Developer*, *AI Engineer*, and *Cloud Engineer*, rule-based smart recommendations, and history dashboards with ReportLab PDF exports—operate end-to-end alongside the Student Resume Builder on live cloud infrastructure.

### 11.2 Honest Limitations

- **No Server-Side OCR:** Flattened image-only PDFs without embedded text layers intentionally return `422 SCANNED_PDF_DETECTED` rather than approximating unverified text.
- **Production Semantic Mode:** Dense transformer embeddings remain disabled in production (`hf_mode="disabled"`) due to free-tier RAM limits; deterministic TF-IDF cosine similarity runs instead.
- **Deferred Builder DOCX Export:** Builder exports clean vector PDFs via ReportLab; DOCX export currently returns `400 FORMAT_DEFERRED`.
- **Manual Save Workflow & Free-Tier Cold Starts:** Builder saves explicitly via **Save Draft** / **Save New Version**; idle Render/Neon free-tier instances experience ~40–48s initial wakeup latency.

### 11.3 Future Enhancements

1. Add optional sandboxed OCR preprocessing for scanned student PDF documents.
2. Complete `python-docx` single-column export templates inside the Resume Builder.
3. Expand seeded SkillOrbit career taxonomies (*Cybersecurity Analyst*, *DevOps Engineer*, *Mobile Developer*).
4. Introduce Redis-backed distributed rate limiting and scheduled CI Playwright E2E regression tests.

## References

- [1] SkillOrbit, "Artificial Intelligence Capstone Project — Smart Resume Analyzer with AI-Based Feedback," Capstone Specification Brief (`Ai_-_Capstone__79d52403.pdf`), SkillOrbit, Bengaluru, India, 2026. [Online]. Available: https://www.skill-orbit.co.in
- [2] Lords Institute of Engineering and Technology (CSE – AI & ML), "B.E. CSM-LR21 VII & VIII Semester Syllabus and Project Work Guidelines," Hyderabad, India, 2024. [Online]. Available: https://www.lords.ac.in/wp-content/uploads/2024/09/CSM-LR21-VIIVIII-syllabus.pdf
- [3] Lords Institute of Engineering and Technology, "Department of Computer Science and Engineering (Artificial Intelligence & Machine Learning)," Official Department Portal. [Online]. Available: https://www.lords.ac.in/cse-aiml/
- [4] M. K. U. Rahman, "ResumeIQ — Canonical Source Repository," GitHub, 2026. [Online]. Available: https://github.com/KhaleelxRahman/ResumeIQ
- [5] Pallets Projects, "Flask Web Development Documentation (v3.1.x)." [Online]. Available: https://flask.palletsprojects.com/
- [6] SQLAlchemy & Alembic Authors, "SQLAlchemy 2.0 ORM and Alembic Migration Documentation." [Online]. Available: https://docs.sqlalchemy.org/ and https://alembic.sqlalchemy.org/
- [7] Pydantic Services, "Pydantic v2 Data Validation Documentation." [Online]. Available: https://docs.pydantic.dev/latest/
- [8] Artifex Software, "PyMuPDF (`fitz`) Documentation." [Online]. Available: https://pymupdf.readthedocs.io/
- [9] S. Canny, "python-docx Documentation." [Online]. Available: https://python-docx.readthedocs.io/
- [10] ReportLab Inc., "ReportLab PDF Library User Guide." [Online]. Available: https://docs.reportlab.com/
- [11] Meta Open Source, Microsoft, and VoidZero, "React 18, TypeScript, and Vite Documentation." [Online]. Available: https://react.dev/, https://www.typescriptlang.org/, and https://vite.dev/
- [12] Vercel, Render, and Neon Inc., "Cloud Deployment Platform Documentation." [Online]. Available: https://vercel.com/docs, https://render.com/docs, and https://neon.tech/docs

## Appendix A — Selected REST API Endpoints & Production Links

- **GitHub Repository:** https://github.com/KhaleelxRahman/ResumeIQ
- **Live Web Application (Vercel):** https://resume-iq-xi-two.vercel.app/
- **Backend API & Health Check (Render):** https://resumeiq-kcnz.onrender.com/ | https://resumeiq-kcnz.onrender.com/api/health
- **LIET CSE (AI & ML) & LR21 Syllabus:** https://www.lords.ac.in/cse-aiml/ | https://www.lords.ac.in/wp-content/uploads/2024/09/CSM-LR21-VIIVIII-syllabus.pdf

| Method | Route Group | Auth | Purpose |
|---|---|---|---|
| GET | /api/health & /api/health/live | Public | Liveness and DB/NLP readiness checks (`200` / `503`) |
| POST / GET / DELETE | /api/workspaces/session & /current | Public / Workspace | Issues SHA-256 token cookie (`201`), verifies (`200`), or purges workspace (`204`) |
| GET | /api/job-roles & /api/samples | Public | Lists 4 SkillOrbit target roles & seeded synthetic demo resumes (`200`) |
| POST / GET / DELETE | /api/resumes/upload & /api/resumes/<id> | Workspace | Safe PDF/DOCX extraction (`201`), ownership check (`404`), deletion (`204`) |
| POST / PATCH / GET | /api/resumes/builder & .../export | Workspace | Structured draft/version creation & ReportLab PDF resume export (`200`) |
| POST / GET / DELETE | /api/resumes/.../analyze & /api/analyses/<id> | Workspace | Runs scoring/ATS/feedback (`201`), Assistant Q&A (`200`), Audit PDF export (`200`) |
