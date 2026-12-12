# 01. Project Abstract
**Executive Academic Summary — ResumeIQ (SkillOrbit AI Capstone)**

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


## 1. Executive Abstract

Students entering competitive technical recruitment markets routinely face opaque Applicant Tracking System (ATS) screening workflows, commercial resume checkers locked behind paywalls, and black-box generative AI tools that fabricate skills or issue unexplainable numerical scores. ResumeIQ — Smart Resume Analyzer with AI-Based Feedback (branded as "ResumeIQ — Beyond the Resume") addresses this gap as a student-first, free-first, privacy-conscious career readiness platform developed for the SkillOrbit AI Capstone Program at Lords Institute of Engineering and Technology.

Built on a multi-tier decoupled architecture pairing a React 18 + Vite + TypeScript + Three.js/React Three Fiber (R3F) frontend with a Python Flask 3 + SQLAlchemy 2 + Pydantic v2 backend, ResumeIQ implements all five mandatory SkillOrbit modules alongside an integrated Guided A4 Resume Builder. Module 1 executes hardened PDF and DOCX ingestion using PyMuPDF and python-docx with 5 MB upload limits, magic-byte inspection, 25 MB ZIP-bomb/XXE/VBA macro guards, coordinate-aware reading order sorting, deterministic 12-type section segmentation, PII masking, and guaranteed temporary directory cleanup.

Module 2 computes a transparent, student-fair Resume Quality Score (0–100 across Structure 20, Skills 20, Education 15, Projects 15, Contact 10, and Completeness 20) plus an independent Structure Score, four-signal Extraction Confidence rating, and an ATS Compatibility Estimate (0–100 weighted across Parseability 30%, Standard Headings 20%, Skill Density 35%, and Readability 15%), calibrated across six candidate tracks (student_fresher, internship, research, career_change, junior, mid). Module 3 evaluates weighted skill alignment (Mandatory 2.0, Preferred 1.0) against four seeded core roles—Data Analyst, Web Developer, AI Engineer, and Cloud Engineer (14 skills each)—or user-supplied Job Descriptions using punctuation-safe tokenization over 73 canonical skills (preserving C, C++, C#, .NET, Go, R, and DSA disambiguation) and deterministic TF-IDF cosine similarity (deterministic-tfidf-cosine-v1).

Module 4 separates skills demonstrated in project/experience work from skills listed only in summary blocks, detects objective writing/formatting contradictions (conflicting CGPAs, inverted dates, hidden micro/white text, unlinked handles) via a six-severity auditor, and powers a zero-hallucination Grounded Analysis Assistant backed exclusively by the persisted evaluation snapshot and the 22-rule ResumeIQ-ATS-KB-2026.1 knowledge base. Module 5 synthesizes all scores, gap breakdowns, and prioritized recommendations into interactive dashboard visualizations and ReportLab A4 PDF reports.

Empirical automated verification confirms 62/62 backend pytest tests passing, 28/28 frontend Vitest component tests passing, 19/19 pure TypeScript engine unit tests passing, zero TypeScript compiler errors across frontend and server proxy targets, and 100.0% skill precision, 99.02% skill recall (F1 99.51%), 100.0% section accuracy, 100.0% writing-error precision/recall, and 18/18 track calibration accuracy on the 18-resume benchmark corpus.


## 2. Key Architectural & Academic Highlights

**Table 1.1 — ResumeIQ Abstract Verification Summary**

| Dimension | Verified Implementation Summary |
| :--- | :--- |
| Academic Program | SkillOrbit AI Capstone · B.E. CSE (AI & ML) · Submission Deadline: 28 December 2026 |
| Mandatory Modules | 5/5 implemented (Upload & Parse, Quality Score, ATS Role Checker, Smart Feedback, Dashboard & PDF Report) + A4 Builder |
| AI / NLP Paradigm | Deterministic NLP: rule-based disambiguation, 73 canonical skills, 22-rule ATS KB, TF-IDF cosine v1 (0 runtime LLMs) |
| Security & Privacy | SHA-256 hashed HttpOnly workspace cookies, CSRF validation, sliding-window rate limits, zero persistent raw files |
| Database & Migrations | 10 normalized SQLAlchemy 2 tables · 6 Alembic migrations (head e5f6a7b8c9d0) · SQLite dev / Neon PostgreSQL prod |
| Live Verified QA | 62 pytest + 28 Vitest + 19 node:test (109 passing tests) · 18-resume F1 = 0.9951 · 0 TypeScript errors |


## 3. Keywords

Smart Resume Analyzer, Applicant Tracking System (ATS), Deterministic NLP, Skill Gap Analysis, TF-IDF Cosine Similarity, Explainable Scoring, PyMuPDF, python-docx, ReportLab, Flask 3, React 18, PostgreSQL.
