# 05. System Architecture & Design
**Multi-Tier Software Architecture, Subsystem Decomposition, 3D Engine & Runtime Design**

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


## 1. Architectural Overview

ResumeIQ follows a clean four-tier architecture designed to keep user experience responsive while isolating all document parsing, deterministic NLP scoring, security validation, and PDF generation inside a testable Python backend.

![Figure 5.1 — ResumeIQ Multi-Tier System Architecture](../diagrams/02_high_level_architecture.png)
*Figure 5.1 — ResumeIQ Multi-Tier System Architecture*


## 2. Communication & Proxy Architecture

In unified local and AI Studio environments, server.ts (Express 4 on port 3000) manages the lifecycle of the canonical Flask service on 127.0.0.1:5000, runs Alembic migrations (`alembic upgrade head`) on startup, mounts Vite middleware in development (or serves `dist/` in production), and streams `/api/*` requests raw without body buffering. In split cloud production, Vercel serves the static SPA and communicates cross-origin with Render Gunicorn using strict CORS allowlists and `SameSite=None; Secure; HttpOnly` session cookies.

![Figure 5.2 — Frontend/Backend Communication & Middleware Pipeline](../diagrams/03_frontend_backend_communication.png)
*Figure 5.2 — Frontend/Backend Communication & Middleware Pipeline*


## 3. Backend Subsystem Design (`backend/app/`)

**Table 5.1 — Backend Package & Module Decomposition**

| Package | Key Modules | Architectural Responsibility |
| :--- | :--- | :--- |
| app/api/ | __init__.py, auth_workspace.py, rate_limit.py, health.py, workspaces.py, roles.py, samples.py, resumes.py, analyses.py | Thin HTTP controllers, ErrorEnvelope global handling, SHA-256 cookie/header auth, CSRF & sliding-window rate limits |
| app/parsers/ | detector.py, storage.py, pdf_parser.py, docx_parser.py, normalizer.py, sectioner.py, entities.py | Magic-byte/ZIP-bomb/XXE defense, TemporaryDirectory lifecycle, PyMuPDF & python-docx extraction, 12-type sectioning, PII masking |
| app/nlp/ | skill_matcher.py, jd_analyzer.py, resume_auditor.py, hybrid_semantic.py, ats_rules_kb.py | 73-skill punctuation-safe matcher, JD parser, 6-severity consistency auditor, deterministic TF-IDF cosine, 22-rule ATS KB |
| app/services/ | resume_service.py, scoring_service.py, assistant_service.py | Transaction-safe CRUD/versioning, 0–100 Quality & ATS rubric scoring, deterministic evidence-cited Assistant Q&A |
| app/reports/ | resume_pdf_exporter.py, analysis_pdf_exporter.py | ReportLab A4 resume PDF generation (2 templates) and multi-section analysis report export |
| app/models & schemas/ | entities.py, contracts.py | 10 SQLAlchemy 2 ORM entities with cascade FKs and Pydantic v2 strict DTO contracts |


## 4. Core Processing Pipelines

![Figure 5.3 — Module 1 Secure Upload & Parsing Pipeline](../diagrams/04_upload_and_parsing_flowchart.png)
*Figure 5.3 — Module 1 Secure Upload & Parsing Pipeline*

![Figure 5.4 — Module 2 & 4 Deterministic Scoring & Audit Workflow](../diagrams/05_resume_analysis_workflow.png)
*Figure 5.4 — Module 2 & 4 Deterministic Scoring & Audit Workflow*

![Figure 5.5 — Module 3 Weighted Role & JD Comparison Pipeline](../diagrams/06_ats_role_comparison_workflow.png)
*Figure 5.5 — Module 3 Weighted Role & JD Comparison Pipeline*

![Figure 5.6 — Grounded Analysis Assistant Evidence & Citation Flow](../diagrams/08_grounded_assistant_workflow.png)
*Figure 5.6 — Grounded Analysis Assistant Evidence & Citation Flow*


## 5. Frontend Architecture & 3D Hero Subsystem (`frontend/src/`)

The React 18 SPA centralizes all network calls in `frontend/src/lib/apiClient.ts` with strong TypeScript DTO contracts in `types/api.ts`. Design tokens in `styles/tokens.css` define an editorial obsidian palette (`#090B0D` canvas, `#F4F1E9` ivory, `#FF7138` vermilion, `#F0A35A` hero amber, `#FFFFFF/#F4F0E8` physical resume paper) using strictly two font families: `Plus Jakarta Sans` and `JetBrains Mono`.

On the landing page, `HeroVisualStage.tsx` and `Resume3DEngine.tsx` lazy-load a Three.js / R3F A4 curled resume scene (`FloatingResumeModel.tsx`, `resumeSheetGeometry.ts`, `scrollChoreography.ts`) synchronized with six editorial scroll beats (Reveal, Inspect, Scan, Explode, Rebuild, Action). Mobile viewports (<768px), `prefers-reduced-motion: reduce`, software WebGL renderers, or WebGL error boundaries automatically degrade cleanly to `StaticPrismFallback.tsx`.


## 6. Runtime Sequence Design

![Figure 5.7 — End-to-End UML Sequence Diagram for Upload, Analysis, Assistant & Export](../diagrams/14_sequence_resume_analysis.png)
*Figure 5.7 — End-to-End UML Sequence Diagram for Upload, Analysis, Assistant & Export*
