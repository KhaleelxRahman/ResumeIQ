# 02. Project Synopsis
**Official Capstone Project Synopsis — SkillOrbit AI Capstone (2026–2027)**

| Field | Official Record |
| :--- | :--- |
| **Project Title** | ResumeIQ — Smart Resume Analyzer with AI-Based Feedback |
| **Official Brand / Tagline** | ResumeIQ — Beyond the Resume (BEYOND THE RESUME.) |
| **Program** | SkillOrbit AI Capstone |
| **Student Name** | Mohammed / Md. Khaleel Ur Rahman |
| **Roll Number** | 160925748042 |
| **Institution** | Lords Institute of Engineering and Technology |
| **Degree & Specialization** | B.E. Computer Science and Engineering (AI & ML) |
| **Academic Year** | 2026–2027 |
| **Mentor** | No Mentor Assigned |
| **Submission Deadline** | 28 December 2026 |
| **Canonical Repository** | https://github.com/KhaleelxRahman/ResumeIQ |
| **Live Deployment URLs** | Frontend: https://resume-iq-xi-two.vercel.app/ | Backend: https://resumeiq-kcnz.onrender.com/ |

---


## 1. Introduction

Campus recruitment and technical internship screening rely heavily on automated resume parsing and structured ATS filtering. College students often submit visually complex two-column templates, omit explicit project evidence for skills listed in summary headers, or tailor resumes blindly without knowing how mandatory role prerequisites are weighted. ResumeIQ is engineered to provide students with transparent, verifiable, and non-fabricated diagnostics from resume creation through role-aligned evaluation.


## 2. Problem Statement

- **Opaque Commercial Checkers:** Existing commercial tools hide score breakdowns behind paid subscriptions or emit single arbitrary percentages.
- **Student & Fresher Bias:** Conventional ATS evaluators penalize undergraduates for lacking multi-year full-time experience rather than crediting academic projects, internships, hackathons, and certifications.
- **Tokenization & Parsing Blind Spots:** Standard regex extractors strip punctuation from C++, C#, .NET, or misclassify prose words like 'go' and 'r', while failing to warn candidates about scanned PDFs or floating text boxes.
- **Hallucination Risk in AI Tools:** Unconstrained LLM wrappers invent unverified job metrics or fabricate candidate competencies, risking academic and professional dishonesty.


## 3. Project Objectives

1. Implement safe, non-persistent PDF and DOCX resume upload, multi-layer security validation, text extraction, sectioning, and PII masking (Module 1).
2. Compute an explainable, track-calibrated 0–100 Resume Quality Score alongside an independent ATS Compatibility Estimate and Structure Score (Module 2).
3. Compare extracted resume evidence against four core SkillOrbit roles (Data Analyst, Web Developer, AI Engineer, Cloud Engineer) and custom Job Descriptions with weighted mandatory vs. preferred skill scoring (Module 3).
4. Deliver evidence-linked, non-fabricated improvement recommendations, skill-proof audits, consistency findings, and a grounded Q&A assistant backed by a cited ATS knowledge base (Module 4).
5. Provide an accessible interactive analytics dashboard, versioned history comparison, Guided A4 Resume Builder, and downloadable ReportLab PDF reports (Module 5).


## 4. Scope & Five Mandatory SkillOrbit Modules

**Table 2.1 — Mandatory Module Alignment Matrix**

| Module | Academic Scope | Implemented Components |
| :--- | :--- | :--- |
| Module 1: Upload & Parsing | PDF/DOCX ingestion, validation, extraction, storage | detector.py, storage.py, pdf_parser.py, docx_parser.py, sectioner.py, entities.py |
| Module 2: Score Analyzer | 0–100 Quality evaluation across 6 rubric facets | scoring_service.py (Structure 20, Skills 20, Edu 15, Projects 15, Contact 10, Complete 20) |
| Module 3: ATS Keyword Checker | 4 required roles + missing keywords + gap weights | roles_seed.json (4×14 skills), skill_matcher.py (73 skills), jd_analyzer.py, hybrid_semantic.py |
| Module 4: Smart Feedback | Formatting, projects, certs, actionable advice | resume_auditor.py, scoring_service.py recommendations, assistant_service.py (ATS-KB-2026.1) |
| Module 5: Dashboard & Reports | Scores, ATS estimate, gaps, charts, PDF export | ResultsPage.tsx, HistoryPage.tsx, analysis_pdf_exporter.py (ReportLab) |
| Companion: Resume Builder | Guided ATS-safe authoring, versioning, PDF export | BuilderPage.tsx, swiss-technical & academic-editorial templates, resume_pdf_exporter.py |


## 5. System Context & Methodology

ResumeIQ employs a strict deterministic NLP and rule-based methodology so every score and deduction can be reproduced byte-for-byte and traced to exact source text. Punctuation-sensitive regex guards preserve languages like C++, C#, and .NET; contextual disambiguation prevents false positives; and lexical TF-IDF unigram/bigram cosine similarity (deterministic-tfidf-cosine-v1) supplements target-role comparison. Optional HuggingFace embeddings (BAAI/bge-small-en-v1.5) are disabled by default (ENABLE_HF_EMBEDDINGS=false), and zero external paid LLM APIs are required or invoked.

![Figure 2.1 — ResumeIQ System Context Diagram (Actors, Core Platform & External Boundaries)](../diagrams/01_system_context.png)
*Figure 2.1 — ResumeIQ System Context Diagram (Actors, Core Platform & External Boundaries)*


## 6. Proposed Technology Stack

**Table 2.2 — Verified Technology Stack Summary**

| Layer | Technology Choices Verified in Repository |
| :--- | :--- |
| Frontend SPA | React 18.3.1, TypeScript 5.7.2, Vite 8.4.0, Tailwind CSS 4.0, React Router 7, Framer Motion, Three.js 0.170 + R3F |
| Dev/Edge Runtime | Node.js + Express 4.21 (server.ts) in dev/unified runtime; Vercel Static Edge CDN in production |
| Backend API | Python 3.11+ / 3.13, Flask 3.1+, Pydantic v2.10+, SQLAlchemy 2.0+, Alembic 1.14+, Gunicorn 23 |
| Document & PDF | PyMuPDF (fitz >= 1.25), python-docx >= 1.1, ReportLab >= 4.2 |
| Database | SQLite 3 (dev/test WAL + FK pragma) & Neon PostgreSQL via psycopg[binary] >= 3.2 (production) |
| QA & Verification | pytest (62 tests), Vitest + Testing Library (28 tests), Node tsx --test (19 tests), 18-resume benchmark |


## 7. Expected Outcomes & Project Milestones

Deliverables completed ahead of the 28 December 2026 SkillOrbit deadline encompass: (1) full-stack verified application with 109 passing automated tests; (2) polished 1080p product demonstration video; (3) complete 12-document technical & academic documentation suite with 14 architectural diagrams; (4) 22-slide academic defense presentation; and (5) clean deployment on Vercel, Render, and Neon PostgreSQL.
