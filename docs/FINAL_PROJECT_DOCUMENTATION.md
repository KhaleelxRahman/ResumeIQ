# RESUMEIQ — SMART RESUME ANALYZER WITH AI-BASED FEEDBACK

**SkillOrbit AI Capstone Project — Final Technical & Academic Documentation**

---

## Preliminary Page 1: Cover Page

<div align="center">

### **SMART RESUME ANALYZER WITH AI-BASED FEEDBACK (RESUMEIQ)**

*A Project Report Submitted in Partial Fulfillment of the Requirements for the*  
**SkillOrbit AI Capstone Program**

**Submission Deadline:** 28 December 2026  
**Project Mode:** Individual Capstone Project

---

**Submitted By:**  
Name: `[Placeholder — Student Full Name]`  
Registration / Roll Number: `[Placeholder — Roll / Registration Number]`  
Department: `[Placeholder — Department Name]`  
Institution / College: `[Placeholder — College / University Name]`  
Academic Year: `[Placeholder — Academic Year, e.g., 2025–2026]`

**Under the Guidance Of:**  
Mentor / Project Guide: `[Placeholder — Mentor / Guide Name & Designation]`

---

**Verified Project Links**  
- **GitHub Repository:** [https://github.com/KhaleelxRahman/ResumeIQ](https://github.com/KhaleelxRahman/ResumeIQ)  
- **Live Web Application (Vercel):** [https://resume-iq-xi-two.vercel.app/](https://resume-iq-xi-two.vercel.app/)  
- **Production Backend API (Render):** [https://resumeiq-kcnz.onrender.com/](https://resumeiq-kcnz.onrender.com/)  
- **Backend Health Endpoint:** [https://resumeiq-kcnz.onrender.com/api/health](https://resumeiq-kcnz.onrender.com/api/health)

**Report Date:** `[Placeholder — Submission Date, e.g., December 2026]`

</div>

---

## Preliminary Page 2: Certificate Placeholder

> **[PLACEHOLDER — INSTITUTIONAL / MENTOR CERTIFICATE NOT YET ISSUED]**  
> *No institutional approval, signature, or stamp is fabricated in this document. Replace this section with the signed certificate issued by the college/department or SkillOrbit mentor prior to final institutional binding.*

**Draft Certificate Template:**

This is to certify that the capstone project report entitled **"ResumeIQ — Smart Resume Analyzer with AI-Based Feedback"** is a bona fide record of project work carried out by **`[Student Full Name]`** (`[Registration / Roll Number]`), Department of **`[Department Name]`**, **`[College / University Name]`**, during the academic year **`[Academic Year]`**, in partial fulfillment of the requirements for the **SkillOrbit AI Capstone Program**.

| Role | Name & Designation | Signature & Date |
|---|---|---|
| Project Mentor / Guide | `[Placeholder — Mentor Name & Title]` | `[Placeholder — Signature / Date]` |
| Head of Department | `[Placeholder — HoD Name & Title]` | `[Placeholder — Signature / Date]` |
| Program Evaluator (SkillOrbit) | `[Placeholder — Evaluator Name]` | `[Placeholder — Signature / Date]` |

---

## Preliminary Page 3: Declaration Placeholder

> **[PLACEHOLDER — STUDENT SIGNATURE REQUIRED BEFORE SUBMISSION]**

I, **`[Placeholder — Student Full Name]`** (Roll / Registration Number: **`[Placeholder — Roll Number]`**), hereby declare that the project work entitled **"ResumeIQ — Smart Resume Analyzer with AI-Based Feedback"** submitted for the **SkillOrbit AI Capstone Program** is my original implementation and documentation work. All application architecture descriptions, database schemas, API contracts, scoring rules, and verification results reported herein accurately reflect the canonical source repository at `https://github.com/KhaleelxRahman/ResumeIQ`, and all external libraries and official platform documentation are duly referenced.

- **Student Name:** `[Placeholder — Student Full Name]`  
- **Roll Number:** `[Placeholder — Roll Number]`  
- **Place:** `[Placeholder — City]`  
- **Date:** `[Placeholder — Date]`  
- **Signature:** `[Placeholder — Student Signature]`

---

## Preliminary Page 4: Acknowledgement Placeholder

> **[PLACEHOLDER — CUSTOMIZE WITH INSTITUTIONAL NAMES BEFORE SUBMISSION]**

I express my sincere gratitude to **`[Placeholder — Mentor / Guide Name]`** and the **SkillOrbit AI Capstone** program coordinators for defining the structured five-module capstone framework and technical guidelines that shaped ResumeIQ. I also thank **`[Placeholder — Head of Department Name]`**, the faculty of the Department of **`[Placeholder — Department Name]`** at **`[Placeholder — College Name]`**, and peers who provided constructive usability feedback during student-first evaluation testing.

Finally, I acknowledge the maintainers of the open-source ecosystems used to build and verify ResumeIQ, including Python, Flask, SQLAlchemy, Alembic, PyMuPDF, python-docx, ReportLab, React, TypeScript, Vite, Tailwind CSS, Render, Vercel, and Neon PostgreSQL.

---

## Preliminary Page 5: Abstract

College students, fresh graduates, and career-transitioning applicants frequently face automated resume rejections before reaching human reviewers. Many existing resume checkers return opaque numerical ratings, penalize students fairly lacking multi-year corporate employment, or rely on generative language models that risk fabricating metrics and unverifiable claims. **ResumeIQ** (*Smart Resume Analyzer with AI-Based Feedback*) addresses these gaps through a free-first, privacy-conscious, and explainable full-stack web application built for the SkillOrbit AI Capstone.

ResumeIQ implements all five mandatory SkillOrbit modules atop a canonical **React 18 + Vite + TypeScript** frontend (deployed on Vercel) communicating over CORS-restricted HTTPS with a **Python Flask 3 + SQLAlchemy 2 + Alembic** REST backend (deployed on Render) and a **Neon PostgreSQL** production database (with **SQLite** for local development and automated testing). Uploaded `.pdf` and `.docx` resumes (up to 5 MB) are validated via magic-byte and OOXML ZIP-bomb/XXE checks, parsed via **PyMuPDF** and **python-docx** inside ephemeral temporary directories that are deleted immediately after text extraction, and stored as structured text and masked contact indicators under server-issued, SHA-256-hashed anonymous workspace sessions.

Evaluation separates unrelated signals across eight independent dimensions, anchored by a deterministic **0–100 Resume Quality Score** (Structure 20, Skills 20, Education 15, Projects 15, Contact 10, Completeness 20) featuring student/fresher fairness calibration across six candidate tracks, an **ATS Compatibility Estimate** (Parseability 30%, Headings 20%, Skill Density 35%, Readability 15%), and role-weighted **ATS Keyword Checks** against the four mandatory SkillOrbit target roles (**Data Analyst**, **Web Developer**, **AI Engineer**, and **Cloud Engineer**) plus custom job descriptions and custom skill lists. In addition, an interactive **Student Resume Builder** lets learners author or edit uploaded resumes using two single-column ATS-safe templates (**Swiss Technical** and **Academic Editorial**), manage numbered versions, and export vector PDF resumes and detailed PDF audit reports via **ReportLab**. Verification against the codebase confirms 61 passing backend pytest tests, 25 passing frontend Vitest specs, 5 passing pure TypeScript Builder unit tests, zero TypeScript compiler errors, and live HTTP 200 readiness across both production Vercel and Render endpoints.

---

## Preliminary Page 6: Table of Contents

- Preliminary Pages (Pages 1–9: Cover Page, Certificate Placeholder, Declaration Placeholder, Acknowledgement Placeholder, Abstract, Table of Contents, List of Figures, List of Tables, Abbreviations)
- Chapter 1 — Introduction
- Chapter 2 — Problem Statement
- Chapter 3 — Objectives and Scope
- Chapter 4 — Literature and Existing System
- Chapter 5 — Hardware and Software Requirements
- Chapter 6 — Technology Stack and Justification
- Chapter 7 — System Architecture
- Chapter 8 — System Workflow and Data Flow
- Chapter 9 — Database Design
- Chapter 10 — Mandatory Module Implementation
- Chapter 11 — Resume Builder
- Chapter 12 — Resume Parsing Methodology
- Chapter 13 — Resume Quality Scoring Methodology
- Chapter 14 — ATS Compatibility Estimation
- Chapter 15 — Smart Feedback Generation
- Chapter 16 — Frontend Design and User Interface
- Chapter 17 — Backend Architecture and API Design
- Chapter 18 — Security and Privacy
- Chapter 19 — Testing and Quality Assurance
- Chapter 20 — Deployment
- Chapter 21 — Screenshots
- Chapter 22 — Limitations
- Chapter 23 — Future Enhancements
- Chapter 24 — Conclusion
- Chapter 25 — References

---

## Preliminary Page 7: List of Figures

| Figure No. | Title | Chapter |
|---|---|---|
| **Figure 7.1** | High-Level System & Component Architecture | Chapter 7 |
| **Figure 8.1** | Complete Application Workflow & Error-Handling Flowchart | Chapter 8 |
| **Figure 8.2** | System Data Flow Diagram (Level-1 DFD) | Chapter 8 |
| **Figure 8.3** | UML Use Case Diagram (Student Actor & System Boundaries) | Chapter 8 |
| **Figure 9.1** | Database Entity-Relationship Diagram (All 10 Models) | Chapter 9 |
| **Figure 10.1** | Resume Upload, Parse, Analysis & Persistence Sequence Diagram | Chapter 10 |
| **Figure 20.1** | Production Cloud Deployment Architecture (Vercel, Render, Neon) | Chapter 20 |

---

## Preliminary Page 8: List of Tables

| Table No. | Title | Chapter |
|---|---|---|
| **Table 2.1** | Official SkillOrbit PDF Specification vs. ResumeIQ Compliance Matrix | Chapter 2 |
| **Table 4.1** | Comparison Between Existing Screening Tools and ResumeIQ | Chapter 4 |
| **Table 5.1** | Development vs. Minimum Runtime Hardware & Software Requirements | Chapter 5 |
| **Table 6.1** | Verified Technology Stack, Exact Package Versions & Rationale | Chapter 6 |
| **Table 9.1** | Summary of Database Entities, Keys & Relationships | Chapter 9 |
| **Table 9.2** | Alembic Database Migration History | Chapter 9 |
| **Table 12.1** | Extraction Confidence Weighted Signals & Classification Tiers | Chapter 12 |
| **Table 13.1** | 100-Point Resume Quality Rubric & Category Rules | Chapter 13 |
| **Table 13.2** | Candidate Experience Tracks & Fairness Reallocation | Chapter 13 |
| **Table 13.3** | Engine-Verified Worked Scoring Example (`66/100` Quality, `74/100` ATS) | Chapter 13 |
| **Table 14.1** | Seeded SkillOrbit Target Career Roles & Skill Counts | Chapter 14 |
| **Table 14.2** | Skill Match Multipliers, Statuses & Disambiguation Rules | Chapter 14 |
| **Table 16.1** | Frontend Routes, Page Components & Core Actions | Chapter 16 |
| **Table 17.1** | Complete Verified Flask REST API Inventory (`/api/*`) | Chapter 17 |
| **Table 18.1** | Security Controls, Implementation Modules & Privacy Boundaries | Chapter 18 |
| **Table 19.1** | Verified Automated Testing & Static Check Summary | Chapter 19 |
| **Table 20.1** | Environment Variable Specification (Backend & Frontend Placeholders) | Chapter 20 |

---

## Preliminary Page 9: Abbreviations

| Abbreviation | Full Term |
|---|---|
| **API** | Application Programming Interface |
| **ATS** | Applicant Tracking System |
| **CORS** | Cross-Origin Resource Sharing |
| **CSPRNG** | Cryptographically Secure Pseudo-Random Number Generator |
| **CSRF** | Cross-Site Request Forgery |
| **DDL / DML** | Data Definition Language / Data Manipulation Language |
| **DFD** | Data Flow Diagram |
| **DOCX / OOXML** | Office Open XML Document Format |
| **DTO** | Data Transfer Object |
| **ER** | Entity-Relationship |
| **FK / PK** | Foreign Key / Primary Key |
| **HTTP / HTTPS** | Hypertext Transfer Protocol / Secure |
| **JD** | Job Description |
| **JSON / JSONB** | JavaScript Object Notation / Binary JSON (PostgreSQL) |
| **KB** | Knowledge Base |
| **NLP** | Natural Language Processing |
| **OCR** | Optical Character Recognition |
| **ORM** | Object-Relational Mapping |
| **PDF** | Portable Document Format |
| **PII** | Personally Identifiable Information |
| **REST** | Representational State Transfer |
| **SHA-256** | Secure Hash Algorithm 256-bit |
| **SPA** | Single-Page Application |
| **SSL / TLS** | Secure Sockets Layer / Transport Layer Security |
| **TF-IDF** | Term Frequency–Inverse Document Frequency |
| **UML** | Unified Modeling Language |
| **UUID** | Universally Unique Identifier |
| **WCAG** | Web Content Accessibility Guidelines |
| **XSS / XXE** | Cross-Site Scripting / XML External Entity |

---

## Chapter 1 — Introduction

### 1.1 Background
Campus placement cells, technical internships, and entry-level engineering hiring rely heavily on automated Applicant Tracking Systems (ATS) to parse, index, and filter high volumes of student applications. Despite technical competence built through coursework, personal projects, and hackathons, many university students submit visually stylized multi-column resumes exported from graphic design editors that extract into scrambled reading orders, omit critical domain keywords, or under-document project outcomes.

### 1.2 Resume Screening Challenges
Automated parsing pipelines read underlying PDF content streams and DOCX XML paragraphs sequentially rather than visually. When candidates embed contact links inside floating header frames, merge skills across multi-column tables, or submit image-only flattened PDFs without an embedded text layer, critical evidence is silently lost before a recruiter ever reviews the application.

### 1.3 Motivation
Most commercial resume checkers operate behind paywalls, enforce mandatory account registration, conflate formatting health with job-specific keyword fit into a single opaque percentage, or hallucinate corporate-style bullet points using ungrounded generative AI. ResumeIQ was designed under the **SkillOrbit AI Capstone** framework to give students a free, transparent, privacy-respecting diagnostic and resume authoring studio where every number, warning, and recommendation traces directly to observed text evidence.

### 1.4 Industry & Academic Relevance
Building an end-to-end document intelligence system integrates applied software engineering disciplines: binary file sanitization, PDF/DOCX text extraction, boundary-safe canonical NLP matching, relational data modeling with Alembic migrations, workspace-scoped REST API security, WCAG-conscious React interfaces, and deterministic PDF generation with ReportLab.

---

## Chapter 2 — Problem Statement

### 2.1 Existing Resume Evaluation Challenges
Students preparing for technical roles face four interconnected barriers:
1. **Opaque Scoring Metrics:** Single-number "resume scores" fail to distinguish whether a penalty stems from poor document parseability, missing contact links, or missing job-role keywords.
2. **Unfair Fresher Evaluation:** Generic rubrics deduct heavily when a candidate lacks multi-year full-time corporate employment, ignoring academic projects, internships, certifications, and research output.
3. **ATS Keyword & Layout Blind Spots:** Candidates rarely know when a PDF uses multi-column layouts, DOCX tables, hidden micro-fonts, or generic headings (*"My Journey"* instead of *"Projects"*) that degrade automated extraction.
4. **Lack of Structured, Non-Fabricating Feedback:** Unconstrained AI rewrites frequently invent unverified metrics (e.g., *"improved latency by 45%"*) that candidates cannot defend in interviews.

### 2.2 Official SkillOrbit Capstone Specification Cross-Check
Verified directly against the supplied official 8-page **SkillOrbit Artificial Intelligence Capstone Project** brief (*Title: Smart Resume Analyzer with AI-Based Feedback*, *Level: Intermediate 6/10*, *www.Skill-Orbit.co.in*):

| SkillOrbit Brief Requirement | Brief Guidance | Verified ResumeIQ Status & Implementation Evidence |
|---|---|---|
| **Module 1: Resume Upload & Parsing** | PDF & DOCX upload, text extraction, store resume info | **Compliant:** `detector.py`, `PyMuPDF`, `python-docx`, `Resume` / `ResumeVersion` / `ResumeSection` tables. |
| **Module 2: Resume Score Analyzer** | Score `/100` across Structure, Skills, Education, Projects, Contact, Completeness | **Compliant:** Deterministic `scoring_service.py` rubric (`20 + 20 + 15 + 15 + 10 + 20 = 100`) + 6 fairness tracks. |
| **Module 3: ATS Keyword Checker** | Select role (*Data Analyst*, *Web Developer*, *AI Engineer*, *Cloud Engineer*), compare & find missing skills | **Compliant:** `roles_seed.json` seeds all 4 roles (`14` skills each) + custom JD & custom skill lists. |
| **Module 4: Smart Feedback System** | Formatting, technical projects, certifications, internship suggestions | **Compliant:** `_generate_recommendations`, `resume_auditor.py` (`22` rules), Grounded Assistant. |
| **Module 5: Dashboard & Report Generation** | Score, ATS score, missing skills, suggestions dashboard | **Compliant:** `ResultsPage`, `HistoryPage`, plus ReportLab PDF export (`analysis_pdf_exporter.py`). |
| **Workflow & Datasets** | 7-step upload→extract→process→score→match→suggest→dashboard flow; synthetic/sample data | **Compliant:** Exact pipeline implemented; seeded synthetic samples + `corpus_18.json` calibration set. |
| **Recommended Tech Stack Notes** | Brief lists React/Tailwind (Frontend), Python Flask (Backend), spaCy/NLTK (AI/NLP), SQLite/MySQL, Render/Vercel | **Architectural Note:** Uses React 18 + Tailwind v4 on Vercel, Python Flask 3 on Render, deterministic Python boundary-regex + TF-IDF (`skill_matcher.py` / `hybrid_semantic.py` — no runtime `spaCy`/`NLTK` packages required in `requirements.txt`), and SQLite (dev/test) + Neon PostgreSQL (prod). |
| **Scope Limitations** | Exclude DL models, LLM training, complex rec engines, enterprise SSO, massive cloud clusters | **Compliant:** 100% deterministic CPU logic (`hf_mode="disabled"` in prod), lightweight anonymous workspace tokens. |
| **Evaluation Weights (Page 8)** | Functionality `30%`, AI Logic `20%`, UI/UX `15%`, Code Quality `15%`, Deployment `10%`, Docs & PPT `10%` | Documented and verified across testing, architecture, live deployment, and capstone deliverables. |

*Table 2.1: Official SkillOrbit AI Capstone Brief vs. Verified ResumeIQ Implementation Compliance.*

---

## Chapter 3 — Objectives and Scope

### 3.1 Primary Objectives
1. **Implement All Five Mandatory SkillOrbit Modules:** (1) Resume Upload and Parsing, (2) Resume Score Analyzer, (3) ATS Keyword Checker for *Data Analyst*, *Web Developer*, *AI Engineer*, and *Cloud Engineer*, (4) Smart Feedback System, and (5) Dashboard and Report Generation.
2. **Enforce Explainable, Student-Fair Scoring:** Separate Quality Score (`0–100`), ATS Compatibility Estimate (`0–100`), Structure Score (`0–100`), and Role Skill Match (`%`) across eight independent evaluation dimensions and six candidate experience tracks.
3. **Protect Candidate Privacy & Security:** Process uploaded binaries ephemerally with immediate deletion, mask stored contact summaries, isolate workspace sessions via server-issued CSPRNG tokens stored only as `SHA-256` hashes, and enforce strict rate limits and CORS rules.
4. **Deliver a Working Student Resume Builder:** Enable structured authoring and editing across two single-column ATS-friendly templates (*Swiss Technical* and *Academic Editorial*) with numbered versioning and vector PDF export.

### 3.2 Secondary Objectives
- Support custom job descriptions and custom comma-separated skill criteria alongside the four seeded SkillOrbit roles.
- Provide a grounded analysis Q&A assistant constrained strictly to saved analysis facts and the 22-rule `ResumeIQ-ATS-KB-2026.1` knowledge base.
- Expose a bilingual local execution model (unified port-3000 Node/Express + Flask proxy or standalone Flask + Vite dev servers) and seamless cloud deployment (Vercel + Render + Neon PostgreSQL).

### 3.3 Project Scope & Out-of-Scope Boundaries
- **In Scope:** Machine-readable `.pdf` and `.docx` parsing (up to 5 MB), deterministic NLP skill/entity extraction, TF-IDF semantic similarity fallback (`deterministic-tfidf-cosine-v1`), optional gated local Hugging Face embeddings (`ENABLE_HF_EMBEDDINGS`), rule-based recommendations, workspace history dashboards, ReportLab PDF export for both Resumes and Analysis Reports.
- **Explicitly Out of Scope:** Server-side Optical Character Recognition (OCR) for image-only scanned PDFs (explicitly rejected with `422 SCANNED_PDF_DETECTED`), commercial employer ATS integrations, external paid LLM API calls, job placement guarantees, and Resume Builder DOCX export (`ENABLE_DOCX_BUILDER_EXPORT=false` intentionally deferred in `resumes.py`).

---

## Chapter 4 — Literature and Existing System

### 4.1 Traditional Resume Screening
Manual recruiter triage typically spends seconds scanning contact headers, degree credentials, recent internships/projects, and technical keywords. High application volume led organizations to adopt automated parsers and keyword-indexing databases that convert unstructured resumes into structured profiles.

### 4.2 Keyword Matching Approaches
Early string-matching systems suffer from substring collisions (e.g., matching `"C"` inside `"Science"` or `"Go"` inside `"Google"`) and fail to recognize closely related synonyms (e.g., `PostgreSQL` implying `SQL` database familiarity). Conversely, pure black-box neural scoring lacks auditability and introduces bias or hallucinated justifications.

### 4.3 Proposed System Advantages
ResumeIQ implements a **deterministic, evidence-backed hybrid rule engine** (`ResumeIQ-Hybrid-2.1`) combining regex word-boundary and character-span occupation matching across 73 canonical technical skills, curated spelling/grammar/chronology/GPA consistency auditors, and sublinear TF-IDF cosine similarity (`deterministic-tfidf-cosine-v1`) as a zero-dependency semantic baseline.

| Evaluation Dimension | Generic Resume Checkers | ResumeIQ Implementation |
|---|---|---|
| **Privacy & Auth** | Mandatory account creation; retains uploaded PDFs | Anonymous server-issued 256-bit workspace token (`SHA-256` hash); immediate temp binary deletion |
| **Metric Separation** | Single opaque score | 8 independent dimensions (Quality, ATS Est., Job Match, Skills, Exp., Education, Confidence, Structure) |
| **Fresher Fairness** | Penalizes zero corporate work history | Reallocates structure points for verified project depth + certifications/achievements across student tracks |
| **Token Disambiguation** | Naive substring matching | Disambiguation modes for `C`, `C++`, `C#`, `R`, `Go`, `JS`, `DSA` via `skill_matcher.py` |
| **Rewrite Honesty** | Often fabricates fake metrics | Uses explicit `[metric]` placeholders traced to actual resume sections |

### 4.4 Limitations of Automated Evaluation
Automated parsers cannot reliably interpret rasterized images without OCR, cannot verify real-world engineering competency beyond written claims, and only simulate general ATS parsing heuristics rather than reproducing proprietary commercial ranking algorithms.

---

## Chapter 5 — Hardware and Software Requirements

### 5.1 Development Environment vs. Minimum System Requirements

| Category | Verified Development Environment (Observed) | Minimum Recommended Requirement |
|---|---|---|
| **Operating System** | Linux container (`Debian/Ubuntu x86_64`), compatible with macOS & Windows 10/11 | Windows 10/11, macOS 13+, or Ubuntu 22.04+ |
| **CPU & RAM (Dev)** | Multi-core x86_64 CPU, >= 4 GB RAM recommended for concurrent Vite + Python | Dual-core CPU, 4 GB RAM, 1.5 GB free disk space |
| **End-User Client** | Modern desktop, tablet, or mobile browser with JavaScript enabled (WebGL optional for Hero 3D prism) | Chrome 110+, Edge 110+, Firefox 115+, or Safari 16+ |
| **Python Runtime** | `Python 3.11.2` verified locally; `Python 3.13.2` targeted in `.python-version` & `render.yaml` | Python 3.11 or higher with `venv` & `pip` |
| **Node.js & npm** | `Node.js 22+` / `npm 10+` verified cleanly with Vite 8 & TypeScript 5.7 | Node.js 20 LTS or 22+ and npm 10+ |
| **Database** | SQLite (`resumeiq_dev.db`) local; Neon PostgreSQL in production | Built-in SQLite 3 (local) or PostgreSQL 15+ (production) |

---

## Chapter 6 — Technology Stack and Justification

All versions below are verified directly against `package.json`, `frontend/package.json`, `backend/requirements.txt`, and `render.yaml`.

| Layer | Technology & Verified Version | Architectural Justification |
|---|---|---|
| **Frontend Core** | React `^18.3.1`, TypeScript `^5.7.2`, Vite `^8.4.0` | Component modularity, strict compile-time DTO safety (`strict: true`), rapid production bundling via Rollup manual chunks. |
| **Styling & UI** | Tailwind CSS `^4.0.0` (`@tailwindcss/vite`), Lucide React `^0.469.0`, React Router DOM `^7.18.7` | Design-token-driven editorial studio UI (`index.css`), crisp accessible icons, declarative SPA routing across 6 views. |
| **Motion & 3D** | Framer Motion `^11.15.0`, Three.js `^0.170.0`, `@react-three/fiber` `^8.17.10`, GSAP `^3.15.1`, Lenis `^1.3.29` | Subtle kinetic typography and a lazy-loaded desktop Landing Page 3D prism with reduced-motion and mobile SVG fallbacks. |
| **Backend API** | Python (`3.13.2` Render / `3.11.2` local), Flask `>=3.1,<4.0`, Flask-CORS `>=6.0,<7.0`, Gunicorn `>=23.0,<24.0` | Lightweight, explicit REST blueprint routing (`api_bp`) with production `gthread` WSGI serving (1 worker, 4 threads). |
| **Validation & ORM** | Pydantic `>=2.10,<3.0`, SQLAlchemy `>=2.0,<2.2`, Alembic `>=1.14,<2.0`, `psycopg[binary]` `>=3.2,<4.0` | Strict schema enforcement (`ErrorEnvelope` on `ValidationError`), cross-dialect ORM portability (`SQLite` & `PostgreSQL`), reversible migrations. |
| **Document Parsing & PDF** | PyMuPDF `>=1.25,<2.0`, python-docx `>=1.1,<2.0`, ReportLab `>=4.2,<5.0` | Fast PDF text/layout/hyperlink extraction (`fitz`), structured OOXML paragraph/table parsing, and programmatic vector PDF export. |
| **Testing Stack** | `pytest >=8.0,<10.0`, Vitest `^5.1.2`, `@testing-library/react` `^16.1.0`, `jsdom` `^25.0.1`, `node:test` (`tsx`) | Full-stack regression verification covering parsing, scoring, auth, API contracts, PDF outputs, and React UI flows. |
| **Cloud Platforms** | Vercel (Frontend), Render (Backend), Neon (PostgreSQL) | Clean separation of CDN-cached static SPA hosting, managed WSGI API container, and serverless SSL PostgreSQL storage. |

> **Important Note on Root `package.json` vs. Canonical Backend:** Root `package.json` includes local Node orchestration (`tsx`, `express`) used exclusively by `server.ts` on port 3000 to run Alembic migrations, boot Python Flask on port `5000`, and proxy `/api/*` transparently. All canonical parsing, scoring, persistence, and PDF exports execute inside Python Flask (`backend/`).

---

## Chapter 7 — System Architecture

### 7.1 High-Level Architecture
ResumeIQ enforces a strict client–server separation:
1. **Presentation Layer (`frontend/`):** React 18 SPA hosted on Vercel (`frontend/vercel.json`) with client-side routing, centralized HTTP/session management (`apiClient.ts`), and responsive/accessible UI primitives.
2. **API & Security Gateway (`backend/app/api/`):** Flask 3 application factory (`create_app()`) exposing 18 REST routes under `/api`, ProxyFix support, origin-restricted CORS, sliding-window rate limiting, and `SHA-256` workspace authentication.
3. **Domain Service & NLP Layer (`backend/app/services/`, `parsers/`, `nlp/`, `reports/`):** Encapsulates file sanitization, PyMuPDF/python-docx parsing, deterministic rubric scoring, canonical skill matching, consistency auditing, grounded Q&A, and ReportLab PDF rendering.
4. **Persistence Layer (`backend/app/models/`, `alembic/`):** SQLAlchemy 2 ORM mapped identically to SQLite (development/testing) and Neon PostgreSQL (production with `sslmode=require`).

```mermaid
flowchart TB
    User["Student / Candidate Browser"]

    subgraph Vercel["Vercel Edge CDN (Frontend SPA)"]
        ReactApp["React 18 + Vite + TypeScript UI<br/>(Landing, Studio, Builder, Results, History, Methodology)"]
        ApiClient["Centralized apiClient.ts<br/>(In-memory Token + Cookie Credentials + X-Requested-With)"]
        ReactApp --> ApiClient
    end

    subgraph Render["Render Web Service (Gunicorn + Flask 3 API)"]
        Gateway["Flask App Factory & API Blueprints (/api/*)<br/>CORS · Security Headers · Rate Limiter · Auth Guard"]
        Parsers["Module 1: Ephemeral File Validation & Parsers<br/>(detector.py · PyMuPDF · python-docx · sectioner · entities)"]
        Scoring["Modules 2–4: Analysis & NLP Engine<br/>(scoring_service · skill_matcher · resume_auditor · jd_analyzer · hybrid_semantic)"]
        Assistant["Grounded Analysis Assistant<br/>(assistant_service · ResumeIQ-ATS-KB-2026.1)"]
        Reports["Module 5 & Builder PDF Exporters<br/>(ReportLab: analysis_pdf_exporter & resume_pdf_exporter)"]
        ORM["SQLAlchemy 2.0 Session & ORM Entities"]

        Gateway --> Parsers
        Gateway --> Scoring
        Gateway --> Assistant
        Gateway --> Reports
        Parsers --> ORM
        Scoring --> ORM
        Assistant --> ORM
        Reports --> ORM
    end

    subgraph DB["Managed Database Tier"]
        Neon[("Neon PostgreSQL (Production, SSL)<br/>or SQLite (Local Dev / Pytest)")]
    end

    User -->|"HTTPS Page Navigation"| ReactApp
    ApiClient -->|"HTTPS REST JSON & Multipart (/api/*)"| Gateway
    ORM -->|"psycopg v3 / SQLite + Alembic Migrations"| Neon
```
*Figure 7.1: High-Level System & Component Architecture across Browser, Vercel SPA, Render Flask Backend, and Database.*

### 7.2 Local Development Modes
Developers can launch ResumeIQ either via **Unified Port-3000 Mode** (`npm run dev` launching `server.ts`, which runs `alembic upgrade head`, boots Flask on `127.0.0.1:5000`, and proxies `/api`) or **Standalone Split Mode** (Flask on `http://127.0.0.1:5000` and Vite on `http://localhost:5173` with `VITE_API_BASE_URL=http://127.0.0.1:5000/api`).

---

## Chapter 8 — System Workflow and Data Flow

### 8.1 End-to-End Application Flowchart
Figure 8.1 traces a candidate's resume from upload or Builder creation through validation, parsing, deterministic analysis, and dashboard/PDF output, including implemented rejection paths (`413`, `400`, `422`, `429`).

```mermaid
flowchart TD
    Start(["Student Opens ResumeIQ"]) --> Choice{"Choose Entry Path"}
    Choice -->|"Upload Resume (/analyze)"| Upload["Select PDF or DOCX (<= 5 MB)"]
    Choice -->|"Author / Edit (/builder)"| Builder["Create Blank, Student Starter, or Edit Saved Draft"]

    Upload --> Validate["detector.py: Magic Bytes, Size <= 5 MB, ZIP-bomb & XXE Guard"]
    Validate -->|"Fail (>5 MB / Corrupt / Disguised / Legacy .doc)"| ErrUpload["Return 400/413/422 JSON ErrorEnvelope & Cleanup Temp File"]
    Validate -->|"Pass"| Extract["PyMuPDF / python-docx Extraction inside TemporaryDirectory"]
    Extract --> ScannedCheck{"PDF Image-Only?<br/>(alnum < 60 & images > 0)"}
    ScannedCheck -->|"Yes"| ErrScanned["422 SCANNED_PDF_DETECTED (No Server OCR) & Cleanup"]
    ScannedCheck -->|"No"| ParseStore["Delete Temp File Immediately · Mask Contact · Save Resume + Version + Sections"]

    Builder --> SaveDraft["POST /api/resumes/builder or PATCH /versions"]
    SaveDraft --> StoredVer[("Persisted ResumeVersion + ResumeSections")]
    ParseStore --> StoredVer

    StoredVer --> TargetSel["Select Evaluation Mode & Candidate Track<br/>(4 Seeded Roles / Custom JD / Custom Skills / General Audit)"]
    TargetSel --> RunEval["POST /api/resumes/{id}/versions/{vid}/analyze"]

    RunEval --> Audit["resume_auditor.py: 22 Rules, Dates, GPAs, Typos, Proof"]
    RunEval --> Quality["6-Category Quality Score (0–100)"]
    RunEval --> ATS["ATS Compatibility Estimate (0–100)"]
    RunEval --> Match["Role / JD Weighted Skill Matching + TF-IDF Context"]

    Audit --> PersistAn[("Persist Analysis + SkillMatches + Recommendations")]
    Quality --> PersistAn
    ATS --> PersistAn
    Match --> PersistAn

    PersistAn --> ResultsDash["Render Dashboard (/results/:id), History (/history), Q&A & ReportLab PDF Export"]
```
*Figure 8.1: Complete Application Workflow & Error-Handling Flowchart.*

### 8.2 System Data Flow Diagram (DFD)

```mermaid
flowchart LR
    Student(("Student"))
    WorkspaceAPI["1.0 Workspace Session Auth<br/>(SHA-256 Token Validation)"]
    ParserProc["2.0 Binary Sanitization & Text Extraction<br/>(detector, pdf_parser, docx_parser)"]
    AnalyzerProc["3.0 Deterministic Scoring, ATS & Feedback Engine<br/>(scoring_service, skill_matcher, auditor)"]
    ReportProc["4.0 History & PDF Report Renderer<br/>(analysis_pdf_exporter, resume_pdf_exporter)"]

    TempFS[("Ephemeral Temp File<br/>(Deleted Immediately)")]
    ResDB[("Workspaces, Resumes,<br/>Versions & Sections DB")]
    RoleDB[("Seeded JobRoles &<br/>RoleSkills DB")]
    AnDB[("Analyses, SkillMatches &<br/>Recommendations DB")]

    Student -->|"HTTPS Requests + Resume Binary / Builder JSON"| WorkspaceAPI
    WorkspaceAPI -->|"Validated Workspace Context"| ParserProc
    ParserProc <-->|"Write/Read & Purge"| TempFS
    ParserProc -->|"Masked Contact, raw_text, Sections"| ResDB
    ResDB -->|"Parsed Sections + Track + JD/Role"| AnalyzerProc
    RoleDB -->|"Mandatory & Preferred Taxonomies"| AnalyzerProc
    AnalyzerProc -->|"8 Scores, Findings, Gaps, Rewrites"| AnDB
    AnDB -->|"Saved Evaluation DTOs"| ReportProc
    ResDB -->|"Saved Builder Version"| ReportProc
    ReportProc -->|"JSON Dashboard & Binary PDF Streams"| Student
```
*Figure 8.2: Level-1 Data Flow Diagram illustrating ephemeral binary handling and relational persistence.*

### 8.3 UML Use Case Diagram

```mermaid
flowchart LR
    Student(["Student / Entry-Level Candidate"])

    subgraph Boundary["ResumeIQ Platform Boundary"]
        UC1(["Manage Anonymous Workspace & Purge Data"])
        UC2(["Upload & Parse PDF / DOCX Resume"])
        UC3(["Review & Edit Parsed Resume Sections"])
        UC4(["Select Career Role or Custom Job Description"])
        UC5(["Run Quality, Structure, ATS & Skill Match Evaluation"])
        UC6(["Inspect Smart Feedback & Ask Grounded Assistant"])
        UC7(["Track Workspace History & Export Audit PDF"])
        UC8(["Author, Version & Export Resume in Builder"])
    end

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4
    Student --> UC5
    Student --> UC6
    Student --> UC7
    Student --> UC8
```
*Figure 8.3: UML Use Case Diagram depicting student interactions within the ResumeIQ system boundary.*

---

## Chapter 9 — Database Design

### 9.1 Relational Data Model
The relational schema is defined in `backend/app/models/entities.py` using SQLAlchemy 2.0 declarative mappings (`Uuid(as_uuid=True)` primary/foreign keys, timezone-aware `DateTime`, portable `JSON` mapped to SQLite JSON/TEXT and PostgreSQL JSON, and `Enum(..., native_enum=False, create_constraint=True)` check constraints). Foreign-key cascading ensures that deleting a workspace or resume removes all child versions, sections, analyses, skill matches, and recommendations in one database transaction.

```mermaid
erDiagram
    WORKSPACES ||--o{ RESUMES : "owns (CASCADE)"
    WORKSPACES ||--o{ JOB_DESCRIPTIONS : "owns (CASCADE)"
    WORKSPACES ||--o{ ANALYSES : "owns (CASCADE)"
    RESUMES ||--o{ RESUME_VERSIONS : "has snapshots (CASCADE)"
    RESUME_VERSIONS ||--o{ RESUME_SECTIONS : "contains (CASCADE)"
    RESUME_VERSIONS ||--o{ ANALYSES : "evaluated by (CASCADE)"
    JOB_ROLES ||--o{ ROLE_SKILLS : "defines (CASCADE)"
    JOB_ROLES ||--o{ ANALYSES : "targets (SET NULL)"
    JOB_DESCRIPTIONS ||--o{ ANALYSES : "targets (SET NULL)"
    ANALYSES ||--o{ ANALYSIS_SKILL_MATCHES : "records (CASCADE)"
    ANALYSES ||--o{ RECOMMENDATIONS : "generates (CASCADE)"

    WORKSPACES {
        uuid id PK
        string token_hash UK
        datetime created_at
        datetime last_seen_at
        datetime expires_at
    }
    RESUMES {
        uuid id PK
        uuid workspace_id FK "nullable for samples"
        enum source_type "upload_pdf|upload_docx|builder|sample"
        boolean is_sample
        string title
        uuid active_version_id
        datetime created_at
        datetime updated_at
    }
    RESUME_VERSIONS {
        uuid id PK
        uuid resume_id FK
        int version_number
        string file_name
        int file_size_bytes
        string template_slug
        string candidate_label
        json contact_flags_json
        json masked_contact_json
        json structured_payload_json
        text raw_text
        int word_count
        float extraction_confidence
        json parse_warnings_json
        datetime created_at
    }
    RESUME_SECTIONS {
        uuid id PK
        uuid resume_version_id FK
        string section_type
        string raw_heading
        text content_text
        float confidence
        int order_index
    }
    JOB_ROLES {
        uuid id PK
        string slug UK
        string title
        string category
        boolean is_core_mandatory
        text description
    }
    ROLE_SKILLS {
        uuid id PK
        uuid job_role_id FK
        string skill_name
        string canonical_key
        string category
        enum requirement_level "mandatory|preferred"
        float weight
        int learning_priority
    }
    JOB_DESCRIPTIONS {
        uuid id PK
        uuid workspace_id FK
        string title
        text raw_text
        json extracted_requirements_json
        datetime created_at
    }
    ANALYSES {
        uuid id PK
        uuid workspace_id FK
        uuid resume_version_id FK
        uuid job_role_id FK "nullable"
        uuid job_description_id FK "nullable"
        enum experience_track "6 tracks"
        int quality_score
        int ats_estimate
        int structure_score
        float extraction_confidence
        string extraction_confidence_status
        float skill_match_pct
        string target_label
        json quality_breakdown_json
        json ats_breakdown_json
        json findings_json
        json skill_evidence_summary_json
        json job_match_breakdown_json
        string rule_set_version
        string engine_version
        datetime created_at
    }
    ANALYSIS_SKILL_MATCHES {
        uuid id PK
        uuid analysis_id FK
        string skill_name
        string canonical_key
        string category
        enum requirement_level "mandatory|preferred"
        enum match_status "matched|synonym_matched|uncertain|missing"
        string evidence_section
        string evidence_snippet
        int learning_priority
        string status_note
    }
    RECOMMENDATIONS {
        uuid id PK
        uuid analysis_id FK
        enum priority "high|medium|low"
        string category
        string issue
        text evidence
        text why_it_matters
        text suggested_improvement
        text example_rewrite
    }
```
*Figure 9.1: Database Entity-Relationship Diagram derived from SQLAlchemy models and Alembic migrations.*

### 9.2 Tables, Constraints & Indexes

| Table | Purpose | Key Indexes & Constraints |
|---|---|---|
| `workspaces` | Anonymous session container | PK `id`; unique index on `token_hash` |
| `resumes` | Resume header & sample flag | PK `id`; FK `workspace_id` (`CASCADE`); composite index `ix_resumes_workspace_created` |
| `resume_versions` | Versioned snapshots (`v1, v2, ...`) | PK `id`; FK `resume_id` (`CASCADE`, indexed); `template_slug` |
| `resume_sections` | Parsed/authored ordered sections | PK `id`; FK `resume_version_id` (`CASCADE`, indexed) |
| `job_roles` | Seeded SkillOrbit career roles | PK `id`; unique index on `slug` |
| `role_skills` | Mandatory & preferred role skills | PK `id`; FK `job_role_id` (`CASCADE`); indexed `canonical_key`; enum check |
| `job_descriptions` | Saved custom JDs per workspace | PK `id`; FK `workspace_id` (`CASCADE`, indexed) |
| `analyses` | Persisted evaluation snapshot | PK `id`; FKs to `workspaces`/`resume_versions` (`CASCADE`) and `job_roles`/`job_descriptions` (`SET NULL`); `ix_analyses_workspace_created` |
| `analysis_skill_matches` | Per-skill match & snippet trace | PK `id`; FK `analysis_id` (`CASCADE`); `ix_skill_matches_analysis_status` |
| `recommendations` | Priority-ranked guidance items | PK `id`; FK `analysis_id` (`CASCADE`); enum priority check |

### 9.3 Alembic Migration History

| Revision ID | Down Revision | Description & Schema Effect |
|---|---|---|
| `96cd3747957a` | `None` | Initial baseline DDL creating all 10 tables, enums, indexes, and foreign-key cascades. |
| `a1b2c3d4e5f6` | `96cd3747957a` | Phase 10 analysis fidelity columns: `structure_score`, `extraction_confidence`, `target_label`, `findings_json`, `canonical_key`, `status_note`. |
| `b2c3d4e5f6a7` | `a1b2c3d4e5f6` | Ultimate ATS intelligence columns: `extraction_confidence_status`, `skill_evidence_summary_json`, `job_match_breakdown_json`, `rule_set_version`. |
| `c3d4e5f6a7b8` | `b2c3d4e5f6a7` | Expands `analyses.experience_track` check constraint to 6 tracks (`student_fresher`, `internship`, `research`, `career_change`, `junior`, `mid`) while safely normalizing PostgreSQL/SQLite tables (`head`). |

---

## Chapter 10 — Mandatory Module Implementation

### 10.1 Module 1 — Resume Upload and Parsing
Implemented across `backend/app/api/resumes.py`, `backend/app/services/resume_service.py`, and `backend/app/parsers/` (`detector.py`, `pdf_parser.py`, `docx_parser.py`, `sectioner.py`, `normalizer.py`, `entities.py`, `storage.py`). Supports PDF and DOCX uploads up to `5 MB`, enforces magic-byte and OOXML security guards, extracts raw text and hyperlinked URLs, warns on multi-column or table layouts, rejects image-only scanned PDFs (`422 SCANNED_PDF_DETECTED`), masks PII summaries (`masked_contact_json`), and persists parsed sections cleanly with immediate temporary file deletion. Users can adjust parsed sections in `EditableParsePreview` (`PATCH /api/resumes/<id>/versions/<vid>`) while original `raw_text` remains immutable.

### 10.2 Module 2 — Resume Score Analyzer
Implemented in `backend/app/services/scoring_service.py`. Computes a deterministic `0–100` Resume Quality Score across six categories (**Structure 20**, **Skills 20**, **Education 15**, **Projects 15**, **Contact 10**, **Completeness 20**) calibrated across six candidate tracks, alongside a separate `0–100` Structure Score (`_compute_resume_structure_score`), `0–100` ATS Compatibility Estimate (`_calculate_ats_breakdown`), and eight independent scores (`IndependentScoresDTO`).

### 10.3 Module 3 — ATS Keyword Checker
Implemented in `backend/app/nlp/skill_matcher.py` and `backend/app/nlp/jd_analyzer.py`, seeded by `backend/app/data/roles_seed.json` and `backend/app/data/skill_aliases.json` (`73` canonical technical skills). Evaluates candidates against the four mandatory SkillOrbit roles (**Data Analyst**, **Web Developer**, **AI Engineer**, **Cloud Engineer**), pasted custom job descriptions, or custom skill requirement arrays using punctuation-safe regex boundary checks and weighted match scoring (`matched=1.0`, `synonym_matched=0.75`, `uncertain=0.25`, `missing=0.0`; mandatory weight `2.0`, preferred weight `1.0`).

### 10.4 Module 4 — Smart Feedback System
Implemented via `_generate_recommendations` in `scoring_service.py`, `resume_auditor.py`, `resumeiq_ats_rules.json` (`22` rules across `21` categories), and `assistant_service.py`. Surfaces priority-ranked (`high`, `medium`, `low`) guidance for missing mandatory keywords, synonym alignment, formatting/action verbs, technical projects, certifications, internships, chronological date inversions, GPA conflicts, and unsubstantiated skills (listed in Skills without project/experience proof). Rewrite examples strictly use bracketed placeholders (`[metric]`) without fabricating facts.

### 10.5 Module 5 — Dashboard and Report Generation
Implemented across `frontend/src/pages/ResultsPage.tsx`, `frontend/src/pages/HistoryPage.tsx`, and `backend/app/reports/analysis_pdf_exporter.py`. Visualizes all eight evaluation dimensions, category deductions/strengths, role match progress, audit finding filters, workspace KPI summaries, multi-run improvement deltas, and generates downloadable **Analysis Audit Report PDFs** via ReportLab (`GET /api/analyses/<id>/export?format=pdf`), clearly distinct from Resume Builder PDF exports (`/resumes/<id>/versions/<vid>/export?format=pdf`).

### 10.6 End-to-End Request Sequence

```mermaid
sequenceDiagram
    actor User as Student Browser
    participant API as Flask API (/api/*)
    participant Parser as Upload & Parser Pipeline
    participant Scorer as Scoring, Auditor & Matcher
    participant DB as SQLAlchemy / Database
    participant PDF as ReportLab Exporter

    User->>API: POST /api/workspaces/session
    API->>DB: Store SHA-256(token) in workspaces
    API-->>User: 201 Created (Set HttpOnly cookie + workspace_id + token)

    User->>API: POST /api/resumes/upload (PDF/DOCX <= 5 MB)
    API->>Parser: Validate magic bytes / OOXML limits in TemporaryDirectory
    Parser->>Parser: Extract text, layout warnings, sections, masked contacts
    Parser--xParser: Unlink temporary file in finally block
    API->>DB: Insert Resume, ResumeVersion(v1), ResumeSections
    API-->>User: 201 Created (ResumeDetail DTO)

    User->>API: POST /api/resumes/{rid}/versions/{vid}/analyze (role/JD + track)
    API->>DB: Load ResumeVersion, Sections & JobRole/Skills
    API->>Scorer: Run audit_resume_consistency_and_writing + 6-category score + ATS + skill match
    Scorer-->>API: Analysis breakdown, findings, skill matches, recommendations
    API->>DB: Persist Analysis, AnalysisSkillMatches, Recommendations
    API-->>User: 201 Created (AnalysisDetail DTO)

    User->>API: GET /api/analyses/{aid}/export?format=pdf
    API->>DB: Verify workspace ownership & load AnalysisDetail
    API->>PDF: render_analysis_pdf(detail)
    PDF-->>User: 200 application/pdf (attachment stream)
```
*Figure 10.1: Sequence diagram covering workspace auth, ephemeral upload/parsing, deterministic scoring, and ReportLab PDF export.*

---

## Chapter 11 — Resume Builder

The **Student Resume Builder** (`/builder`) is an additional productivity module supporting end-to-end resume creation without inventing user details (`frontend/src/pages/BuilderPage.tsx`, `builderModel.ts`):

- **Creation Modes & Parsed Integration:** Supports **New Blank** (`createBlankDocument` with empty fields and blank Education/Skills/Projects placeholders), **Student Starter** (`createStudentStarterDocument` supplying 5 student-friendly headings with empty entries), loading any saved workspace resume/version via URL query (`?resumeId=&versionId=`), and 1-click **"Open in Builder"** handoff from `EditableParsePreview`.
- **Two Single-Column ATS Templates:**
  - `swiss-technical`: Left-aligned crisp sans-serif (`Helvetica` in PDF export) optimized for software/data engineering.
  - `academic-editorial`: Centered serif header (`Times-Roman` in PDF export) suited for academic research and coursework applications.
- **Supported Sections (`SECTION_CATALOG`):** Personal & Contact Info (`full_name`, optional `headline`, `email`, `phone`, `location`, `linkedin`, `github`, `portfolio`), plus 11 section types: Summary, Education, Technical Skills (case-insensitive tag deduplication via `deduplicateSkills`), Projects, Research & Publications, Internships, Work Experience, Certifications, Achievements & Awards, Languages, and Custom / Leadership (`other`, multiple allowed).
- **Reordering, Validation & Persistence Behavior:**
  - Sections and individual entries (Education, Experience/Internships, Projects) reorder cleanly via accessible **Move Up / Move Down** buttons (`moveSectionByOffset`).
  - Client-side validation (`validateBuilderDocument`) checks required Title and Full Name, email syntax, `http(s)` URL schemes, chronological dates (`Start <= End`), and non-empty section requirements; Pydantic enforces corresponding rules server-side.
  - **Save & Recovery Truthfulness:** Persistence is **explicit manual save** via **Save Draft** (`PATCH /api/resumes/<id>/versions/<vid>` updating in place, or `POST /api/resumes/builder` for unsaved drafts) and **Save New Version** (`POST /api/resumes/<id>/versions` incrementing `v2, v3, ...`), protected by dirty-state signature tracking (`documentSignature`), browser `beforeunload` reload warning, and accessible `ConfirmDialog` prompts. There is **no background timer-based autosave** loop.
- **Preview, Print, Export & Mobile Behavior:** Desktop renders a synchronized side-by-side live `ResumePaperPreview` (with `@media print` hide rules); mobile switches cleanly between **Editor** and **Live Preview** tabs (`mobilePane`). **Export PDF** auto-saves dirty drafts when valid and downloads a single-column vector PDF via `resume_pdf_exporter.py` (with clickable embedded links and zero images).

---

## Chapter 12 — Resume Parsing Methodology

1. **Pre-Parse Upload Validation (`detector.py`):**
   - Enforces extension allowlist (`pdf`, `docx`), non-empty payloads, configurable `5 MB` upload limit (`MAX_UPLOAD_BYTES = 5,242,880`), plus `256 KB` multipart headroom (`MAX_CONTENT_LENGTH`).
   - Checks magic bytes (`%PDF-` for PDF; `PK\x03\x04`/`\x05\x06` for DOCX), rejects legacy binary `.doc` (`\xd0\xcf\x11\xe0`), executables (`MZ`, `ELF`), images (`PNG`, `JPEG`, `GIF`), RTF, and XML/HTML/SVG (`<html`, `<script`, `<?xml`).
   - Validates DOCX archives against ZIP bombs and XXE (`MAX_DOCX_ENTRY_COUNT = 250`, `MAX_DOCX_UNCOMPRESSED_BYTES = 25 MB`, `MAX_DOCX_SINGLE_ENTRY_BYTES = 12 MB`, `MAX_DOCX_COMPRESSION_RATIO = 120.0`, rejects symlinks, path traversal, encryption, `<!DOCTYPE`/`<!ENTITY`, VBA macros `vbaproject.bin`, and requires `word/document.xml`).
2. **Ephemeral File Handling (`storage.py`):** `ephemeral_upload_path()` writes uploaded bytes into an OS `TemporaryDirectory` only for parser execution and deletes both file and directory unconditionally in its `finally` block.
3. **PDF & DOCX Extraction (`pdf_parser.py`, `docx_parser.py`):**
   - **PDF (`PyMuPDF`):** Caps pages at `50` and text at `250,000` chars; detects encrypted PDFs; analyzes block coordinates (`fitz.Page.get_text("blocks")`) for two/multi-column layouts (`MULTI_COLUMN_LAYOUT`); extracts hyperlinked URIs (`page.get_links()`); inspects text spans for suspicious micro-fonts (`<4.5 pt`) or near-white hidden text (`RGB >= 248`); rejects image-only scanned PDFs (`SCANNED_PDF_DETECTED` when `alnum_chars < 60` and images/drawings exist — **no server-side OCR**).
   - **DOCX (`python-docx`):** Extracts paragraphs and table rows linearly, detects table usage (`TABLE_LAYOUT_DETECTED`), and reads relationship XML hyperlinks (`w:hyperlink`).
4. **Normalization, Sectioning & Contact Masking (`normalizer.py`, `sectioner.py`, `entities.py`):** Cleans Unicode control characters, segments headings into canonical section types, builds `contact_flags_json` (`has_email`, `has_phone`, `has_linkedin`, `has_github`, `has_portfolio`, `has_location`) and masked display strings (`j***@domain.com`), and computes **Extraction Confidence (`0.15–0.97` upload, `0.98` builder-edited)**.

$$\text{Confidence} = 0.20 C_{\text{text}} + 0.15 C_{\text{enc}} + 0.20 C_{\text{order}} + 0.20 C_{\text{sec}} + 0.15 C_{\text{contact}} + 0.10 C_{\text{consist}} - P_{\text{layout}}$$

| Confidence Range | Status Classification | Meaning |
|---|---|---|
| `>= 0.85` | `HIGH CONFIDENCE` | Clean linear text, strong headings, minimal encoding or layout ambiguity |
| `0.65 – 0.84` | `MODERATE CONFIDENCE` | Readable text with minor structural or layout warnings |
| `0.40 – 0.64` | `LOW CONFIDENCE` | Multi-column/fragmented extraction or weak heading detection |
| `< 0.40` | `INSUFFICIENT EVIDENCE` | Severe extraction gaps; user verification strongly recommended |

*Table 12.1: Weighted Extraction Confidence Signals and Classification Tiers (`parsers/entities.py`).*

---

## Chapter 13 — Resume Quality Scoring Methodology

### 13.1 Six-Category Quality Rubric (`0–100`)
Verified directly from `backend/app/services/scoring_service.py`:

| Category | Max Weight | Exact Deterministic Rules Verified in `scoring_service.py` |
|---|---|---|
| **1. Structure** | `20` | Summary/Objective (`+4`); Experience/Internships/Research **OR** Student/Fresher/Internship/Career-Change Fairness Reallocation when `project_text >= 120` chars and `{achievements or certifications}` (`+5`); Education (`+4`); Skills (`+4`); Projects (`+3`). |
| **2. Skills** | `20` | Canonical skills extracted via `extract_skills_from_sections`: `>=10` = `20`; `>=6` = `15`; `>=3` = `10`; `>0` = `5`; `0` = `0`. |
| **3. Education** | `15` | Degree keyword + Institution keyword + Graduation year indicator (`202`/`201`/`200`/`expected`/`present`) = `15`; Degree OR Institution only = `10`; Education section without either = `5`; missing all = `0`. |
| **4. Projects** | `15` | Projects section present with `>120` chars and numeric scope/metrics = `15`; present with `>120` chars without digits = `12`; brief Projects section = `9`; missing = `0`. |
| **5. Contact** | `10` | Email (`+4`); Phone (`+2`); LinkedIn or GitHub (`+2`); City/Location (`+2`). |
| **6. Completeness** | `20` | Starts at `20`: deducts `-8` if `<150` words (`-5` if `>1000` words); deducts `-6` if `<4` unique action verbs from the 16-verb list (`built`, `developed`, `engineered`, `designed`, `implemented`, `optimized`, `led`, `created`, `analyzed`, `deployed`, `tested`, `collaborated`, `automated`, `configured`, `researched`, `architected`); deducts `-4` if none of `{experience, internships, research, certifications, achievements}`; deducts `-3` (critical) or `-2` (high) up to 2 findings among `{CONFLICTING_GPA_VALUES, HIDDEN_TEXT_DETECTED, OBJECTIVE_SPELLING_ERROR}`. Clamped `[0, 100]`. |

*Table 13.1: Verified 100-Point Resume Quality Rubric.*

### 13.2 Candidate Experience Tracks
`Analysis.experience_track` supports six tracks (`c3d4e5f6a7b8_expand_experience_tracks.py`): `student_fresher`, `internship`, `research`, `career_change`, `junior`, and `mid`. Student-oriented tracks avoid penalizing missing full-time experience when practical projects and certifications/achievements are evidenced, and adjust expected core sections in `_compute_resume_structure_score()`.

### 13.3 Independent 8-Dimension Profile (`IndependentScoresDTO`)
Separate from the 100-point Quality Score, each analysis returns: `quality_score`, `ats_compatibility_score`, `job_match_score` (nullable when running General Audit), `technical_skills_score`, `experience_relevance_score`, `education_relevance_score`, `extraction_confidence_pct`, and `structure_validation_score`.

### 13.4 Engine-Verified Worked Scoring Example
Consider a `165`-word synthetic student resume containing three sections (`Education`, `Skills`, `Projects`), no Summary, no Experience/Internships/Certifications, `email + phone + linkedin` (missing `location` and `github`), 7 canonical skills (`Python`, `SQL`, `Excel`, `Pandas`, `Git`, `Tableau`, `Statistics`), degree + institution without a graduation year, >120 characters of project text without digits, `0.90` extraction confidence, and 1 detected action verb (`"built"`). Executing the actual `scoring_service.py` functions yields:

| Category | Computation | Earned / Max | Verified Deduction |
|---|---|---|---|
| **Structure** | Education (`+4`) + Skills (`+4`) + Projects (`+3`); no Summary (`0`), no Exp/Fairness (`0`) | `11 / 20` | Missing Summary (`-4`), Missing Experience (`-5`) |
| **Skills** | `7` recognized canonical skills (`6 <= 7 < 10`) | `15 / 20` | Below 10-skill threshold (`-5` potential) |
| **Education** | Degree + Institution present; Graduation Year missing | `10 / 15` | Clarify graduation year (`-5`) |
| **Projects** | Projects `>120` chars, zero digit metrics | `12 / 15` | Add measurable scope/outcomes (`-3`) |
| **Contact** | Email (`+4`) + Phone (`+2`) + LinkedIn (`+2`); missing Location (`0`) | `8 / 10` | Missing city/location (`-2`) |
| **Completeness** | Base `20`: Word count `165` (`0`), Verbs `1 < 4` (`-6`), No Exp/Certs (`-4`) | `10 / 20` | Limited action verbs (`-6`), No exp/cert (`-4`) |
| **Total Quality** | `11 + 15 + 10 + 12 + 8 + 10` | **`66 / 100`** | **Verified directly via `scoring_service.py`** |

*Table 13.3: Engine-Verified Worked Resume Quality Calculation (`66 / 100`) and Corresponding ATS Estimate (`27 + 12 + 20 + 15 = 74 / 100`).*

---

## Chapter 14 — ATS Compatibility Estimation

### 14.1 ATS Compatibility Estimate Formula (`0–100`)
`_calculate_ats_breakdown()` computes a parser-readiness simulation explicitly labeled as an estimate:

$$\text{ATS}_{\text{est}} = \text{Parseability}_{[8,30]} + \text{Headings}_{[0,20]} + \text{SkillDensity}_{[0,35]} + \text{Readability}_{\{10,15\}}$$

- **Parseability (`0–30`):** `round(confidence * 30)`, penalized `-8` for multi-column PDFs or `-3` for DOCX tables (floored at `8`).
- **Standard Headings (`0–20`):** `round((min(5, len(recognized_standard_sections)) / 5.0) * 20)` across `{summary, education, skills, projects, experience, internships}`.
- **Skill Density (`0–35`):** `round(min(35, (len(detected_skills) / 12.0) * 35))`.
- **Readability (`10` or `15`):** `15` when `120 <= word_count <= 1100`, otherwise `10`.

### 14.2 Seeded Target Job Roles & Weighted Role Matching
Derived verbatim from `backend/app/data/roles_seed.json`:

| Role Slug | Role Title | Mandatory Skills (`weight=2.0`) | Preferred Skills (`weight=1.0`) | Total Skills |
|---|---|---|---|---|
| `data-analyst` | **Data Analyst** | `6` (SQL, Python, Excel, Pandas, Data Visualization, Statistics) | `8` (Power BI, Tableau, PostgreSQL, ETL, NumPy, R, A/B Testing, Git) | `14` |
| `web-developer` | **Web Developer** | `7` (HTML, CSS, JavaScript, React, REST API, Git, SQL) | `7` (TypeScript, Node.js, Flask, Tailwind CSS, PostgreSQL, Docker, CI/CD) | `14` |
| `ai-engineer` | **AI Engineer** | `7` (Python, Machine Learning, NLP, Scikit-learn, Pandas, NumPy, Git) | `7` (spaCy, NLTK, PyTorch, TensorFlow, SQL, REST API, Docker) | `14` |
| `cloud-engineer` | **Cloud Engineer** | `7` (Linux, AWS, Docker, CI/CD, Git, Networking, Python) | `7` (Kubernetes, Terraform, GCP, Azure, IAM, PostgreSQL, Monitoring) | `14` |

*Table 14.1: Verified Mandatory & Preferred Role Requirements (`roles_seed.json`).*

Matching is performed by `skill_matcher.py` using longest-alias-first matching across 73 canonical skill taxonomies with boundary guards (`strict_c`, `strict_r`, `strict_go`, `case_token_js`, `strict_upper`, `strict_case_title`, `strict_dsa`) and character-span exclusion to prevent overlapping matches (e.g., preventing `JavaScript` from spuriously matching `Java`). Each requirement evaluates to one of four statuses:

| Match Status | Credit Multiplier | Semantic Meaning |
|---|---|---|
| `matched` | `1.00` | Exact skill or approved alias found in extracted text |
| `synonym_matched` | `0.75` | Related/sibling skill detected (e.g., PostgreSQL present when SQL required) |
| `uncertain` | `0.25` | Ambiguous/weak contextual match |
| `missing` | `0.00` | Absent from extracted text (*does not prove the candidate lacks the skill*) |

*Table 14.2: Weighted Match Multipliers (`jd_analyzer.py`).*

$$\text{Weighted Match \%} = \frac{\sum_{i} w_i \cdot m_i}{\sum_{i} w_i} \times 100 \qquad (w_i \in \{2.0, 1.0\},\; m_i \in \{1.0, 0.75, 0.25, 0.0\})$$

Eligibility gate status (`compute_job_match_breakdown`) reports `ELIGIBLE` (`0` mandatory gaps), `PARTIAL_GAPS` (`1–2` mandatory gaps), or `GAPS_DETECTED` (`>2` mandatory gaps). Semantic similarity runs locally via sublinear TF-IDF unigram+bigram cosine similarity (`deterministic-tfidf-cosine-v1`) with `ENABLE_HF_EMBEDDINGS=false` by default in production (`hf_mode="disabled"`).

### 14.3 Important Disclaimers
ResumeIQ's ATS Compatibility Estimate does **not** connect to proprietary commercial employer ATS software (e.g., Workday, Greenhouse, Lever) and never guarantees interview callbacks or automated ATS passage.

---

## Chapter 15 — Smart Feedback Generation

### 15.1 Rule-Based Recommendation & Audit Pipeline
Recommendations are generated deterministically—**not** via third-party LLM generation—from three coordinated components:
1. **`_generate_recommendations` (`scoring_service.py`):** Evaluates missing mandatory skills (`high` priority), synonym keyword alignment (`medium`), missing preferred skills (`low`), missing/brief summary, contact link gaps, missing/weak Skills, Education, Projects, Experience/Internships, Certifications, action-verb deficit, layout warnings, and critical/high audit escalations. Rewrite examples strictly inject bracketed templates (`[metric]`, `[Target Role]`).
2. **`audit_resume_consistency_and_writing` (`resume_auditor.py`):** Runs rule-verified checks against `ResumeIQ-ATS-KB-2026.1` (`22` rules, `21` categories), catching inverted chronological date spans (`INVERTED_DATE_RANGE`), conflicting GPA scales (`CONFLICTING_GPA_VALUES`), bracketed/placeholder dates, unmatched brackets, orphan punctuation, 31 curated typos (`_CURATED_TYPOS`), hidden text flags, and skills listed without project/experience proof (`SkillEvidenceSummary`).
3. **Grounded Analysis Assistant (`assistant_service.py`):** Answers follow-up student questions (`POST /api/analyses/<id>/assistant`) strictly from the persisted `Analysis` record, extracted skill gaps, recommendations, and rule citations from `ResumeIQ-ATS-KB-2026.1` without hallucinating external career claims.

---

## Chapter 16 — Frontend Design and User Interface

### 16.1 Pages & Routing (`frontend/src/App.tsx`)

| Route | Component | Purpose & Key UI Elements |
|---|---|---|
| `/` | `LandingPage.tsx` | Editorial studio hero with lazy-loaded Three.js `HeroVisualStage` prism (+ mobile/reduced-motion SVG fallback), live `/api/job-roles` preview, rubric overview, and CTAs (*Analyze My Resume*, *Open Resume Builder*). |
| `/analyze` | `AnalyzePage.tsx` | Upload Studio (`ResumeDropzone`), sample/workspace resume selector, `EditableParsePreview` with masked contact summary & **"Open in Builder"** handoff, and direct evaluation launch. |
| `/results`, `/results/:analysisId` | `ResultsPage.tsx` | Evaluation Mode tabs (*Career Role*, *Job Description*, *Custom Skills*, *General Audit (No JD)*), 6-track Candidate Track selector, 8 independent score cards, audit finding severity filters, skill proof breakdown, recommendations, ReportLab PDF downloads, and Grounded Q&A Assistant. |
| `/history` | `HistoryPage.tsx` | Workspace KPI summary strip, multi-run quality improvement delta tracking, search & filter (`All`, `With Job Match`, `General Audits`), PDF download, and `ConfirmDialog` delete action. |
| `/builder` | `BuilderPage.tsx` | Structured editor (`BuilderHeader`, `SectionSidebar`, `PersonalInfoForm`, `StructuredSectionEditor`, live `ResumePaperPreview`), Blank/Student Starter presets, template switcher, versioning, PDF export, and print view. |
| `/about` | `AboutPage.tsx` | Scoring Methodology, privacy/retention policy, 8 dimensions, hybrid fallback explanation, and 18-resume calibration overview. |

### 16.2 Accessibility & Responsive Behavior
- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`), keyboard-accessible skip link (`Skip to main content`), `aria-live="polite"` status banners, `role="alert"` validation errors, `aria-invalid` / `aria-describedby` bindings, and `MotionConfig reducedMotion="user"`.
- Designed across mobile (`375px`), tablet (`768px`), and desktop (`1280px–1440px`) viewports without horizontal overflow; Hero 3D WebGL gracefully degrades to static SVG on narrow screens, reduced-motion preferences, or software-WebGL fallback (`HeroPrismCanvas.tsx`).

---

## Chapter 17 — Backend Architecture and API Design

All 18 routes are mounted under `/api` via `register_api_blueprints()` in `backend/app/api/__init__.py`.

| Method | Exact Route | Auth | Purpose & Validation / Error Behavior |
|---|---|---|---|
| `GET` | `/api/health/live` | Public | Lightweight liveness check (`{"status": "ok"}`, `200`). |
| `GET` | `/api/health` | Public | Readiness check (`SELECT 1`, taxonomy loaded, `hf_mode`, version; `200` or `503`). |
| `POST` | `/api/workspaces/session` | Public | Issues 256-bit workspace token, stores SHA-256 hash, sets `HttpOnly` cookie (`201`; `429` rate limit). |
| `GET` | `/api/workspaces/session` | `@require_workspace` | Verifies active cookie/header session (`200` with `authenticated: true`; `401` if invalid/expired). |
| `GET` | `/api/workspaces/current` | `@require_workspace` | Returns active workspace timestamps and UUID (`200`; `401`). |
| `DELETE` | `/api/workspaces/current` | `@require_workspace` | Cascade-deletes workspace + all child data and clears cookies (`204`; `403` CSRF / `429`). |
| `GET` | `/api/job-roles` | Public | Lists seeded SkillOrbit career roles and mandatory/preferred counts (`200`). |
| `GET` | `/api/job-roles/<slug>` | Public | Detailed skill list for role slug (`200`; `404 JOB_ROLE_NOT_FOUND`). |
| `GET` | `/api/samples` | Public | Lists pre-seeded read-only synthetic demo resumes (`200`). |
| `GET` | `/api/samples/<sample_id>` | Public | Detailed sections and masked contacts of a sample resume (`200`; `400`/`404`). |
| `POST` | `/api/resumes/upload` | `@require_workspace` | Multipart PDF/DOCX (`file`, optional `title`); cleans temp binary (`201`; `400`/`413`/`422`/`429`). |
| `GET` | `/api/resumes` | `@require_workspace` | Lists workspace resumes plus optional samples (`?include_samples=true`, `200`). |
| `GET` | `/api/resumes/<resume_id>` | `@require_workspace` | Fetches owned resume or sample (`?version_id=<uuid>`, `200`; `404` on cross-workspace). |
| `POST` | `/api/resumes/builder` | `@require_workspace` | Creates structured `v1` builder resume via `CreateBuilderResumeRequestDTO` (`201`; `400`). |
| `POST` | `/api/resumes/<resume_id>/versions` | `@require_workspace` | Saves immutable incremented snapshot `v2, v3, ...` (`201`; `400`/`403` on sample/`404`). |
| `PATCH` | `/api/resumes/<resume_id>/versions/<version_id>` | `@require_workspace` | Updates editable sections/title/contact in place while preserving original `raw_text` on uploads (`200`). |
| `GET` | `/api/resumes/<resume_id>/versions/<version_id>/export` | `@require_workspace` | Streams ReportLab PDF (`?format=pdf`, `200`; `400 FORMAT_DEFERRED` for DOCX). |
| `DELETE` | `/api/resumes/<resume_id>` | `@require_workspace` | Permanently deletes owned resume + versions + sections (`204`; `403` on sample). |
| `POST` | `/api/resumes/<resume_id>/versions/<version_id>/analyze` | `@require_workspace` | Runs Quality, Structure, ATS, Role/JD/Custom evaluation and persists snapshot (`201`; `400`/`404`). |
| `GET` | `/api/analyses` | `@require_workspace` | Lists workspace analysis history sorted newest-first (`200`). |
| `GET` | `/api/analyses/<analysis_id>` | `@require_workspace` | Returns complete `AnalysisDetailDTO` (`200`; `404` across workspaces). |
| `POST` | `/api/analyses/<analysis_id>/assistant` | `@require_workspace` | Grounded Q&A reply citing saved analysis evidence & KB rules (`200`; `400`/`429`). |
| `DELETE` | `/api/analyses/<analysis_id>` | `@require_workspace` | Deletes saved analysis snapshot while keeping resume intact (`204`). |
| `GET` | `/api/analyses/<analysis_id>/export` | `@require_workspace` | Streams ReportLab PDF audit report (`?format=pdf`, `200`). |

*Table 17.1: Complete Verified Flask REST API Inventory (`backend/app/api/`).*

All errors serialize into a unified JSON envelope (`{"error": {"code": "...", "message": "...", "details": {...}}}`) without leaking tracebacks or filesystem paths.

---

## Chapter 18 — Security and Privacy

| Control Area | Verified Implementation Details | Source Module |
|---|---|---|
| **Session Tokens** | `secrets.token_urlsafe(32)` CSPRNG token stored server-side solely as `SHA-256` `token_hash`; client holds token only in JS memory + `HttpOnly` cookie (`resumeiq_ws_session` scoped to `/api`), never `localStorage`. | `auth_workspace.py`, `apiClient.ts` |
| **Ownership Isolation** | `assert_workspace_ownership()` filters by `workspace_id == active_workspace.id` and returns `404 RESOURCE_NOT_FOUND` on cross-workspace access; sample resumes reject edits/deletes (`403 SAMPLE_READ_ONLY`). | `auth_workspace.py` |
| **CSRF Protection** | Cookie-authenticated `POST`/`PUT`/`PATCH`/`DELETE` requests require `X-Requested-With` or an Origin matching `CORS_ORIGINS` / trusted host (`403 CSRF_VALIDATION_FAILED`). | `auth_workspace.py` |
| **Upload Hardening** | `5 MB` cap, magic-byte inspection, executable/HTML/SVG rejection, ZIP-bomb ratio (`120x`), entry count (`250`), `25 MB` uncompressed limit, XML `<!ENTITY` block, VBA macro rejection, `ephemeral_upload_path` cleanup. | `detector.py`, `storage.py` |
| **Rate Limiting** | Thread-safe in-memory sliding window per workspace/token/IP (`15–20 req/min` across session, upload, delete, export endpoints; returns `429` with `Retry-After`). | `rate_limit.py`, `config.py` |
| **Network & Headers** | Exact CORS allowlist (`*` stripped), `ProxyFix` when `TRUST_PROXY_HEADERS=true`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS` over HTTPS, API `Cache-Control: no-store, private` & `CSP: default-src 'none'`. | `__init__.py`, `vercel.json` |
| **Data Retention & Deletion** | Zero binary file persistence; workspaces carry `WORKSPACE_TTL_DAYS` (default `30` days), auto-purged lazily during new session creation (`limit=25`) or via CLI `flask --app run.py purge-expired-workspaces`; users can immediately cascade-delete individual items or their entire workspace. | `workspaces.py`, `__init__.py` |

*Table 18.1: Security & Privacy Controls Verified in Source Code.*

**Honest Privacy Limitations:** Extracted text (`raw_text`), parsed sections, and analysis snapshots are retained in PostgreSQL/SQLite for the lifetime of the anonymous workspace (`30` days default) unless explicitly deleted by the user; field-level application-layer ciphertext encryption is not implemented beyond standard database TLS (`sslmode=require`) and host-managed storage encryption.

---

## Chapter 19 — Testing and Quality Assurance

All automated suites below were independently executed and verified on **1 December 2026** (complete logs in [`TESTING_AND_VERIFICATION.md`](TESTING_AND_VERIFICATION.md)):

| Verification Check | Executed Command | Verified Result (`2026-12-01`) |
|---|---|---|
| **Backend Pytest Suite** | `./backend/.venv/bin/pytest backend/tests -q --tb=short` | **61 passed, 0 failed (`8.13s`)** across 15 test modules |
| **Frontend Vitest Suite** | `npm --prefix frontend test` | **7 test files, 25 passed (`9.54s`)** |
| **Builder Pure Model Unit Tests** | `npx tsx --test frontend/src/features/builder/builderModel.test.ts` | **5 passed, 0 failed (`456ms`)** |
| **TypeScript Strict Check** | `npm run lint` | **Passed (0 errors)** across `frontend/tsconfig.json` & `tsconfig.server.json` |
| **Production Frontend Build** | `npm --prefix frontend run build` | **Passed (`930ms`)** |

**Known Testing Gaps:** Automated code-coverage percentage (`--cov`) was not measured; there is no automated multi-page browser E2E CI pipeline (Playwright CLI is installed for manual browser checks only); live PostgreSQL Neon production database write/mutation tests were intentionally not run to protect production state.

---

## Chapter 20 — Deployment

```mermaid
flowchart LR
    Client["Student Browser"] -->|"HTTPS / TLS"| Vercel["Vercel Edge Network<br/>(frontend/ Static Dist + SPA Rewrites)"]
    Vercel -.->|"Browser fetches VITE_API_BASE_URL"| Client
    Client -->|"HTTPS + CORS + Cookies + X-Workspace-Token"| Render["Render Web Service<br/>(backend/, Gunicorn 1w x 4t, Python 3.13.2)"]
    Render -->|"psycopg v3 + sslmode=require + pool_pre_ping"| Neon[("Neon PostgreSQL<br/>(alembic upgrade head + seed-db)")]
```
*Figure 20.1: Production Cloud Deployment Architecture across Browser, Vercel, Render, and Neon PostgreSQL.*

### 20.1 Production Hosting Configuration
- **Vercel (`frontend/`):** Serves the Vite production build configured by `frontend/vercel.json` (SPA fallback rewrite `/(.*) -> /index.html` and security headers). Configured via `VITE_API_BASE_URL=https://resumeiq-kcnz.onrender.com` (normalized automatically to `/api` by `resolveApiBase()`).
- **Render (`backend/`):** Blueprint in `render.yaml` executes `bash ./build.sh` (`pip install -r requirements.txt`, `alembic upgrade head`, `flask --app run.py seed-db`) and serves `gunicorn "app:create_app()" --workers 1 --threads 4 --worker-class gthread --preload --bind 0.0.0.0:$PORT --timeout 120` with `/api/health/live` health probing. Production config raises a startup error if `DATABASE_URL` is missing or points to SQLite.
- **Neon PostgreSQL:** Managed PostgreSQL with `pool_recycle=240`, `pool_pre_ping=True`, and automatic `sslmode=require` to tolerate free-tier auto-suspend wakeups.

> Complete step-by-step instructions and the placeholder environment variable table appear in [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md).

---

## Chapter 21 — Screenshots

> **Verified Production Captures (`2026-12-01`):** *All twelve screenshots below were captured directly from the live deployed production application (`https://resume-iq-xi-two.vercel.app/` connected to Render Flask and Neon PostgreSQL) at `1440 x 900` desktop viewport using strictly synthetic sample data (`Synthetic Fresher Sample` and `"Alex Morgan"` starter resume).*

1. **Screenshot 1 — Landing Page (`/`):** Hero typography, CTA buttons, *Zero Binary Retention* commitment, and interactive visual stage (`docs/screenshots/01_landing_page.png`).  
   ![Landing Page](screenshots/01_landing_page.png)

2. **Screenshot 2 — Resume Upload Studio (`/analyze`):** 5 MB PDF/DOCX dropzone, workspace resume list, extraction confidence (`100% HIGH CONFIDENCE`), masked contacts, and detected skills (`docs/screenshots/02_resume_upload_interface.png`).  
   ![Resume Upload Studio](screenshots/02_resume_upload_interface.png)

3. **Screenshot 3 — Target Role Selection (`/results`):** Evaluation Mode tabs (*Career Role*, *Job Description*, *Custom Skills*, *General Audit*), Candidate Track dropdown, and Target Career Role selector (`docs/screenshots/03_role_selection.png`).  
   ![Target Role Selection](screenshots/03_role_selection.png)

4. **Screenshot 4 — Resume Analysis Execution (`/results`):** Active `Evaluating...` state during live Render API execution (`docs/screenshots/04_analysis_in_progress.png`).  
   ![Analysis In Progress](screenshots/04_analysis_in_progress.png)

5. **Screenshot 5 — Resume Quality Score & 8-Dimension Profile (`/results/:id`):** Quality Score (`72/100`), Structure Score (`78/100`), ATS Compatibility Estimate (`84/100`), AI Engineer Match (`43%`), and 8 independent dimensions (`docs/screenshots/05_resume_quality_score.png`).  
   ![Resume Quality Score](screenshots/05_resume_quality_score.png)

6. **Screenshot 6 — Quality Category & ATS Parseability Breakdowns (`/results/:id`):** Category strengths/deductions alongside weighted ATS parseability components (`30/30`, `12/20`, `32/35`, `10/15`) (`docs/screenshots/06_ats_compatibility_results.png`).  
   ![ATS Compatibility Breakdown](screenshots/06_ats_compatibility_results.png)

7. **Screenshot 7 — Skill Proof & Keyword Gaps Matrix (`/results/:id`):** Filterable matched vs. missing skills with exact resume snippet evidence (`docs/screenshots/07_matched_missing_skills.png`).  
   ![Matched and Missing Skills](screenshots/07_matched_missing_skills.png)

8. **Screenshot 8 — Prioritized Smart Feedback (`/results/:id`):** Priority-filtered recommendations displaying Observed Evidence, Recommended Action, and template rewrite patterns (`docs/screenshots/08_smart_feedback.png`).  
   ![Smart Feedback Recommendations](screenshots/08_smart_feedback.png)

9. **Screenshot 9 — Workspace Dashboard & History (`/history`):** Workspace KPI summary strip and persisted evaluation records with PDF report export button (`docs/screenshots/09_dashboard_history.png`).  
   ![Dashboard and History](screenshots/09_dashboard_history.png)

10. **Screenshot 10 — Student Resume Builder (`/builder`):** 5-section *Student Starter* editor with synthetic `"Alex Morgan"` contact info and live *Swiss Technical* document preview (`docs/screenshots/10_resume_builder.png`).  
    ![Student Resume Builder](screenshots/10_resume_builder.png)

11. **Screenshot 11 — Builder Template Selection (`/builder`):** Switched to **Academic Editorial** updating the live paper preview immediately to centered serif formatting (`docs/screenshots/11_template_selection.png`).  
    ![Template Selection Academic Editorial](screenshots/11_template_selection.png)

12. **Screenshot 12 — Exported Vector Resume PDF (`ReportLab`):** Actual downloaded `Alex_Morgan_-_Synthetic_Student_Resume_v1.pdf` generated by the live Render backend (`docs/screenshots/12_exported_resume_pdf.png`).  
    ![Exported Resume PDF Sample](screenshots/12_exported_resume_pdf.png)

---

## Chapter 22 — Limitations

1. **No Server-Side OCR:** Image-only or flattened scanned PDFs without embedded text layers (`alnum < 60` with images present) are rejected with `422 SCANNED_PDF_DETECTED`.
2. **Deterministic Keyword Boundaries:** Novel phrasings outside the 73-skill canonical alias map depend on basic TF-IDF cosine similarity unless `ENABLE_HF_EMBEDDINGS` is explicitly enabled in high-memory environments.
3. **Free-Tier Cold Starts & Memory Constraints:** Both Render free-tier web instances and Neon PostgreSQL free-tier compute auto-suspend after idle periods; observed cold-start health responses took ~48 seconds during live verification, and `ENABLE_HF_EMBEDDINGS` remains `false` in production.
4. **In-Memory Rate Limiter Scope:** `SlidingWindowRateLimiter` uses per-process memory tuned for a single Gunicorn worker (`--workers 1`); scaling horizontally across multiple instances would require a shared Redis store.
5. **Manual Save Model in Resume Builder:** `BuilderPage` protects edits via dirty tracking and `beforeunload` warnings, but requires explicit clicking of **Save Draft** or **Save New Version** rather than timer-driven background autosave.
6. **DOCX Export Deferred:** Resume Builder exports clean vector PDFs via ReportLab; DOCX export currently returns `400 FORMAT_DEFERRED` when requested.
7. **Workspace Data Persistence Until Expiry/Deletion:** While uploaded binaries are deleted immediately, parsed text and analyses stay in DB until deleted by the user or purged after `WORKSPACE_TTL_DAYS` (`30` days).

---

## Chapter 23 — Future Enhancements

The following capabilities are **planned future improvements** and are **not currently implemented**:

1. **OCR Fallback Pipeline:** Optional sandboxed OCR preprocessing (e.g., Tesseract/PDF rasterization) for image-based student transcripts and legacy PDF resumes.
2. **DOCX Builder Export:** Re-enabling `ENABLE_DOCX_BUILDER_EXPORT` with verified `python-docx` single-column templates matching `Swiss Technical` and `Academic Editorial`.
3. **Expanded Career Role Taxonomies:** Adding seeded benchmarks for *Mobile Developer*, *Cybersecurity Analyst*, *DevOps Engineer*, and *Embedded Systems Engineer*.
4. **Automated CI Browser E2E Suite:** Integrating headless Playwright E2E regression tests into GitHub Actions covering upload-to-PDF workflows across desktop and mobile breakpoints.
5. **Distributed Rate Limiting & Scheduled Workspace Purge:** Adding optional Redis-backed throttling and a scheduled cron job invoking `flask --app run.py purge-expired-workspaces`.

---

## Chapter 24 — Conclusion

ResumeIQ delivers a cohesive, student-centric, and academically compliant implementation of the **Smart Resume Analyzer with AI-Based Feedback** capstone specification. All five mandatory SkillOrbit modules—safe PDF/DOCX upload and extraction, 6-category deterministic resume quality scoring, weighted ATS keyword checking across *Data Analyst*, *Web Developer*, *AI Engineer*, and *Cloud Engineer*, evidence-grounded smart recommendations, and workspace dashboards with ReportLab PDF exports—alongside the interactive Student Resume Builder, are implemented cleanly atop React 18, Flask 3, SQLAlchemy 2, Alembic, and Neon PostgreSQL. Independent verification confirms 91 passing automated tests (61 backend pytest, 25 frontend Vitest, 5 pure TypeScript unit tests), zero TypeScript errors, clean production bundling, and live operational availability across Vercel and Render.

---

## Chapter 25 — References

1. **Official SkillOrbit AI Capstone Brief:** *SkillOrbit Artificial Intelligence Capstone Project Guidelines — Smart Resume Analyzer with AI-Based Feedback* (`Ai_-_Capstone__79d52403.pdf`, 8 pages, [`www.Skill-Orbit.co.in`](https://www.skill-orbit.co.in), Submission Deadline: 28 December 2026).
2. **ResumeIQ Canonical Repository:** [https://github.com/KhaleelxRahman/ResumeIQ](https://github.com/KhaleelxRahman/ResumeIQ) (Inspected 1 December 2026).
3. **Flask Documentation (v3.1.x):** [https://flask.palletsprojects.com/](https://flask.palletsprojects.com/)
4. **SQLAlchemy 2.0 & Alembic Documentation:** [https://docs.sqlalchemy.org/](https://docs.sqlalchemy.org/) | [https://alembic.sqlalchemy.org/](https://alembic.sqlalchemy.org/)
5. **Pydantic v2 Documentation:** [https://docs.pydantic.dev/latest/](https://docs.pydantic.dev/latest/)
6. **PyMuPDF (`fitz`) Documentation:** [https://pymupdf.readthedocs.io/](https://pymupdf.readthedocs.io/)
7. **python-docx Documentation:** [https://python-docx.readthedocs.io/](https://python-docx.readthedocs.io/)
8. **ReportLab PDF Library User Guide:** [https://docs.reportlab.com/](https://docs.reportlab.com/)
9. **React 18, TypeScript & Vite Documentation:** [https://react.dev/](https://react.dev/) | [https://www.typescriptlang.org/](https://www.typescriptlang.org/) | [https://vite.dev/](https://vite.dev/)
10. **Deployment Platform Docs (Vercel, Render, Neon PostgreSQL):** [https://vercel.com/docs](https://vercel.com/docs) | [https://render.com/docs](https://render.com/docs) | [https://neon.tech/docs](https://neon.tech/docs)
