# ResumeIQ

A free, student-focused resume builder, ATS analyzer and career readiness platform.

> **Project Status (Phases 0–12 Complete):** Full-stack ResumeIQ implementation covering secure PDF/DOCX parsing (`backend/` Flask `3.1` + `PyMuPDF` + `python-docx` + SQLAlchemy `2.1` + Alembic), Student Resume Builder (`swiss-technical` & `academic-editorial` templates + ReportLab PDF export + versioning), deterministic `0–100` Resume Quality Score, separate ATS Compatibility Estimate, NLP Skill Extraction & Role/JD Matching, explainable Smart Feedback, Analytics Dashboard & Audit PDF Reports, security hardening (`HttpOnly` session cookies + CSRF + rate limiting), and automated backend/frontend QA suites.

---

## 1. Product Overview

ResumeIQ helps college students, fresh graduates, and entry-level job seekers understand how automated parsers read their resumes, identify role-specific and custom job-description skill gaps, and improve structure transparently. Aligned with the **SkillOrbit AI Capstone Project** (*Smart Resume Analyzer with AI-Based Feedback*), ResumeIQ implements all five mandatory academic modules plus a full Student Resume Builder:

- **Resume Upload & Parsing:** Secure `.pdf` / `.docx` upload (`<= 5 MB`), magic-byte & OOXML ZIP-bomb/XXE protection, `PyMuPDF` multi-column detection, `python-docx` paragraph/table/header extraction, scanned-PDF detection (`422 SCANNED_PDF_DETECTED`), confidence scoring, and an editable parse preview preserving immutable source text.
- **Student Resume Builder:** Guided onboarding (starter & blank options), structured editable sections, section reordering, live paper preview, **2 ATS-safe templates** (*Swiss Technical Single-Column* & *Academic Editorial Crisp*), ReportLab PDF export, and numbered resume versioning (`v1, v2, ...`).
- **Deterministic Resume Quality Score (`0–100`):** Student-fair rubric evaluating Structure (`20`), Skills (`20`), Education (`15`), Projects (`15`), Contact (`10`), and Completeness/Experience/Achievements (`20`) with category deductions and strengths.
- **ATS Compatibility Estimate (`0–100`):** Separate heuristic evaluation weighting Parseability (`30%`), Standard Headings (`20%`), Skill Match (`35%`), and Readability (`15%`), including layout notes for multi-column PDFs and DOCX tables. *Always labeled as an estimate, never an employer guarantee.*
- **NLP Skill Extraction & Role / Custom JD Matching:** Case-insensitive, punctuation-aware (`C`, `C++`, `C#`, `R`, `Go`, `Node.js`, `CI/CD`) deterministic matcher with synonym normalization and section evidence for **Data Analyst**, **Web Developer**, **AI Engineer**, **Cloud Engineer**, plus arbitrary custom job descriptions and configurable skill criteria.
- **Smart Feedback, Analytics Dashboard & PDF Reports:** Prioritized explainable recommendations (never fabricating metrics or claims), database-backed score & history dashboard, workspace delete/cascade controls, and downloadable ReportLab audit reports.

---

## 2. Honesty, Privacy & Scope Commitments

- **No Deep Learning in Core / Zero Fake AI:** Scoring, ATS estimation, skill matching, and feedback are 100% deterministic and rule-based without mandatory paid APIs.
- **No Guaranteed Outcomes:** Never guarantees ATS passage, interviews, internships, stipends, or job offers; missing keywords strictly mean not found in the supplied resume text.
- **Privacy-First Resume Handling:** Uploaded binaries are parsed inside ephemeral temporary directories and deleted immediately; server-issued workspace sessions (`HttpOnly` cookie + in-memory `X-Workspace-Token`, stored server-side only as SHA-256 hashes, protected with CSRF header/origin checks) isolate workspaces without forced signup; raw resume text is never logged.
- **Free-First Student Access:** Core resume creation, upload, analysis, ATS check, role matching, feedback, history, and PDF export stay free.

---

## 3. Technology Stack

| Layer | Stack | Notes |
|---|---|---|
| **Frontend** | React `18.3`, TypeScript, Vite `8`, Tailwind CSS `v4`, React Router `v7`, Framer Motion, Three.js / R3F, Lucide | 3D Hero Prism lazy-loaded on desktop Landing with automatic static SVG fallback on mobile and `prefers-reduced-motion`; WCAG 2.1 AA contrast tokens. |
| **Backend** | Python Flask `3.1+`, Flask-CORS, Pydantic `v2`, SQLAlchemy `2.1`, Alembic, Gunicorn (`gthread`) | Canonical Flask API under `backend/app/`; thin port-3000 Express entrypoint (`server.ts`) automatically runs Alembic migrations, boots Flask/Gunicorn, and proxies `/api/*`. |
| **Database** | Neon PostgreSQL (production target), SQLite (local dev & `pytest`) | `pool_pre_ping=True` for Neon recovery; SQLite `PRAGMA foreign_keys=ON` across runtime and Alembic. |
| **Parsing, NLP & PDF** | `PyMuPDF`, `python-docx`, bounded OOXML ZIP/XXE scanner, deterministic `skill_matcher`, `ReportLab` | 100% deterministic offline/CPU execution. |
| **Testing** | `pytest`, Flask `test_client()`, `Vitest`, `@testing-library/react` | Synthetic fixtures only; zero real personal resumes in Git. |

---

## 4. Repository Structure

```text
ResumeIQ/
├── README.md                   # Repository landing guide & quickstart
├── server.ts                   # Port 3000 entrypoint: Alembic + Flask/Gunicorn launcher & /api proxy + Vite/dist host
├── backend/                    # Canonical Flask app factory, Alembic migrations, parsers, NLP, scoring, PDF export, pytest suite
├── frontend/                   # React 18.3 + Vite + TypeScript UI & Vitest suite
├── docs/                       # OpenAPI draft (docs/api/) and Phase 3 HTML prototypes (docs/design/prototypes/)
└── markdown/                   # Project Markdown (.md) specifications, ADRs, diagrams & agent guides
```

- **Key Docs:** [PRD.md](markdown/PRD.md) | [TRD.md](markdown/TRD.md) | [ARCHITECTURE.md](markdown/ARCHITECTURE.md) | [DATABASE.md](markdown/DATABASE.md) | [API.md](markdown/API.md) | [AUTHENTICATION_AND_SECURITY.md](markdown/AUTHENTICATION_AND_SECURITY.md) | [PROJECT_IMPLEMENTATION.md](markdown/PROJECT_IMPLEMENTATION.md)
- **Phase 3 Visual Prototypes:** [docs/design/prototypes/index.html](docs/design/prototypes/index.html)

---

## 5. Local Development & Verification

### Full-Stack (Recommended — Port 3000 -> Canonical Flask)
From the repository root:
```bash
npm install
npm run dev
```
`server.ts` runs `alembic -c alembic.ini upgrade head` in `backend/`, launches the canonical Flask backend on `127.0.0.1:5000`, proxies `/api/*` directly to Flask, and serves the Vite React app on `http://localhost:3000`.

### Backend Standalone (`backend/`)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
flask --app run.py seed-db
flask --app run.py purge-expired-workspaces
python run.py
```
Run backend tests:
```bash
cd backend && pytest -v
```

### Frontend Tests, Type Checks & Production Build (Repository Root)
```bash
npm test
npm run lint
npm run build
npm start
```

