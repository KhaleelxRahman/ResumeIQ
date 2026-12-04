# ResumeIQ — Smart Resume Analyzer with AI-Based Feedback

A free, student-focused resume builder, ATS compatibility analyzer, and career readiness platform built for the **SkillOrbit AI Capstone Project** (*Submission Deadline: 28 December 2026*).

---

## Live Links & Repository

| Resource | URL |
|---|---|
| **Live Web Application (Vercel)** | [https://resume-iq-xi-two.vercel.app/](https://resume-iq-xi-two.vercel.app/) |
| **Backend API Base (Render)** | [https://resumeiq-kcnz.onrender.com](https://resumeiq-kcnz.onrender.com) |
| **Backend Health Endpoint** | [https://resumeiq-kcnz.onrender.com/api/health](https://resumeiq-kcnz.onrender.com/api/health) |
| **Backend Liveness Probe** | [https://resumeiq-kcnz.onrender.com/api/health/live](https://resumeiq-kcnz.onrender.com/api/health/live) |
| **GitHub Repository** | [https://github.com/KhaleelxRahman/ResumeIQ](https://github.com/KhaleelxRahman/ResumeIQ) |

---

## 1. Problem Statement

College students, fresh graduates, and entry-level technical applicants are frequently screened out before human review because existing tools give opaque scores without actionable evidence. Candidates lack clear visibility into:

1. **Parser & Layout Risks:** How automated Applicant Tracking Systems (ATS) read multi-column PDFs, tables, headers, and non-standard section headings.
2. **Role-Specific Skill Gaps:** Which mandatory and preferred technical keywords for entry-level roles are missing or insufficiently evidenced in project and internship bullets.
3. **Fair Fresher Evaluation:** Standard scoring tools penalize students for lacking multi-year full-time experience instead of weighing academic projects, internships, and certifications fairly.
4. **Honest, Explainable Feedback:** Generic or generative tools risk fabricating metrics or claiming guaranteed ATS passage instead of tracing feedback to actual extracted resume text.

---

## 2. Project Objectives

- Provide a **free-first, privacy-conscious** platform requiring no forced signup, using server-issued anonymous workspace sessions (`HttpOnly` cookie + `X-Workspace-Token`).
- Parse `.pdf` and `.docx` resumes safely in ephemeral storage with strict size/signature validation and immediate binary cleanup.
- Deliver **deterministic, explainable scoring** (`0–100` Resume Quality Score and separate ATS Compatibility Estimate) grounded in verifiable text evidence.
- Compare candidate resumes against the four mandatory SkillOrbit target roles (**Data Analyst**, **Web Developer**, **AI Engineer**, **Cloud Engineer**) as well as custom job descriptions.
- Empower students to author, version, and export clean, single-column ATS-friendly resumes directly inside the **Student Resume Builder**.

---

## 3. Core SkillOrbit Modules & Resume Builder

### Mandatory SkillOrbit Capstone Modules

1. **Module 1 — Resume Upload & Parsing**
   - Supports `.pdf` and `.docx` uploads up to `5 MB` with magic-byte verification, OOXML ZIP-bomb/XXE checks, and ephemeral temp-file cleanup.
   - Extracts raw text, layout warnings (multi-column PDFs, DOCX tables), contact links, and structured sections using `PyMuPDF` and `python-docx`.
   - Detects image-only scanned PDFs (`422 SCANNED_PDF_DETECTED`), computes extraction confidence, and provides an editable parse preview that preserves immutable `raw_text`.
2. **Module 2 — Resume Score Analyzer**
   - Computes a transparent, student-fair `0–100` **Resume Quality Score** across six weighted categories:
     - Structure & Linear Order (`20`)
     - Technical & Role Skills (`20`)
     - Education & Academic Record (`15`)
     - Projects & Practical Work (`15`)
     - Contact & Portfolio Links (`10`)
     - Completeness, Internships & Achievements (`20`)
   - Computes a separate **ATS Compatibility Estimate** (`0–100`) weighted by Parseability (`30%`), Standard Headings (`20%`), Skill Match (`35%`), and Readability (`15%`), explicitly labeled as an estimate rather than an employer guarantee.
3. **Module 3 — ATS Keyword Checker**
   - Punctuation-aware, case-insensitive deterministic skill extraction (accurately distinguishing `C`, `C++`, `C#`, `R`, `Go`, `Node.js`, `CI/CD`, and `DSA`).
   - Evaluates **Data Analyst**, **Web Developer**, **AI Engineer**, and **Cloud Engineer** benchmarks plus arbitrary custom job descriptions.
   - Classifies each skill as `Matched` (exact), `Synonym`, `Uncertain`, or `Missing from extracted text` with section evidence.
4. **Module 4 — Smart Feedback System**
   - Produces priority-ranked (`High` / `Medium` / `Low`) recommendations covering formatting risks, technical project suggestions, certification alignment, and internship/experience bullet improvements.
   - Uses template-based rewrite examples (`[metric]` placeholders) without inventing candidate skills, employers, or numbers.
5. **Module 5 — Dashboard & Report Generation**
   - Visualizes Quality Score, ATS Compatibility Estimate, role skill gaps, audit findings, version-over-version deltas, and workspace history.
   - Exports clean, downloadable PDF audit reports generated server-side with `ReportLab`.

### Student Resume Builder

- Supports starting from a **Student Starter** resume or a blank draft across Personal Info, Summary, Education, Skills, Projects, Internships, Experience, Certifications, Achievements, and Languages.
- Interactive editing, skill deduplication, section reordering, live paper preview, and form validation.
- Two single-column, ATS-friendly templates: **Swiss Technical** and **Academic Editorial**.
- Numbered version snapshots (`v1, v2, ...`), autosave recovery, ReportLab PDF export, and 1-click handoff to the Analyzer.

---

## 4. Architecture & Data Flow

### Production Architecture

```text
React 18 + Vite + TypeScript (Vercel)
        │  HTTPS REST JSON / Multipart Upload (/api/*)
        │  Credentials + X-Workspace-Token + CORS
        ▼
Python Flask 3 API + Gunicorn (Render)
        │  SQLAlchemy 2 + Alembic Migrations + psycopg
        ▼
Neon PostgreSQL (SSL / sslmode=require)
```

- **Frontend (`frontend/`, Vercel):** Single-page React application served via CDN (`vercel.json` SPA rewrites and security headers), communicating with the backend URL configured via `VITE_API_BASE_URL`.
- **Backend (`backend/`, Render):** Canonical Flask application factory (`app:create_app()`) hosting REST endpoints under `/api/*`, PDF/DOCX parsers, deterministic NLP/scoring engines, `ReportLab` PDF exporter, sliding-window rate limiter, and `SHA-256` hashed workspace session validation.
- **Database (Neon PostgreSQL / SQLite):** Stores workspaces, resumes, immutable/edited resume versions, target job roles, custom job descriptions, and analysis reports. Production enforces a PostgreSQL `DATABASE_URL` with `pool_pre_ping=True` and rejects missing or SQLite URLs on startup.

### Local Development Architecture

- **Unified Port `3000` Mode (`server.ts`):** Express runs on `http://localhost:3000`, runs `alembic upgrade head` in `backend/`, launches Flask on `127.0.0.1:5000`, proxies `/api/*` to Flask, and serves the Vite frontend.
- **Standalone Mode:** Run Flask on `http://127.0.0.1:5000` (using SQLite `resumeiq_dev.db` by default) and the Vite dev server (`frontend/`) on `http://localhost:5173`.

---

## 5. Technology Stack

| Layer | Technologies | Notes |
|---|---|---|
| **Frontend** | React `18.3`, TypeScript `5.7`, Vite `8`, Tailwind CSS `v4`, React Router `v7`, Framer Motion, Three.js / React Three Fiber, Lucide | Lazy-loaded 3D Hero Prism on desktop Landing with static SVG fallback on mobile and `prefers-reduced-motion`. |
| **Backend** | Python (`3.13.2` target / `3.11+`), Flask `3.1+`, Flask-CORS, Pydantic `v2`, SQLAlchemy `2.0+`, Alembic, Gunicorn (`gthread`) | Thin API routes, service-layer business logic, strict input validation, security headers (`0.6.0-phase6`). |
| **Database** | Neon PostgreSQL (`psycopg[binary]`), SQLite (local dev & tests) | Managed via Alembic migrations (`96cd3747957a` → `e5f6a7b8c9d0`). |
| **Parsing, NLP & PDF** | `PyMuPDF`, `python-docx`, deterministic `skill_matcher`, `ReportLab` | 100% deterministic CPU execution; no mandatory paid AI APIs or runtime `spaCy`/`NLTK` packages required. |
| **Hosting** | Vercel (Frontend), Render (Backend), Neon (PostgreSQL) | Configured via `frontend/vercel.json`, `render.yaml`, and `backend/build.sh`. |
| **Testing** | `pytest`, Flask `test_client()`, `Vitest`, `@testing-library/react`, `node:test` | Synthetic test fixtures only; zero real personal resumes in Git. |

---

## 6. Repository Structure

```text
ResumeIQ/
├── README.md                  # Project overview, architecture, setup & QA guide
├── package.json               # Root workspace scripts (dev, build, lint, test)
├── server.ts                  # Local port-3000 Express proxy + Flask launcher
├── render.yaml                # Render deployment blueprint for Flask API
├── backend/                   # Canonical Flask 3 API, Alembic, parsers, NLP, ReportLab, pytest
│   ├── app/                   # Application factory, API blueprints, models, services, NLP
│   ├── alembic/               # Database migration scripts
│   ├── tests/                 # 70 backend pytest tests
│   ├── build.sh               # Render build script (pip install, migrate, seed)
│   ├── requirements.txt       # Python dependencies
│   └── .env.example           # Backend environment template
├── frontend/                  # React + Vite + TypeScript SPA
│   ├── src/                   # Pages, components, builder, services, Vitest suite
│   ├── package.json           # Frontend scripts (dev, build, preview, test)
│   └── vercel.json            # Vercel SPA rewrites & security headers
├── docs/                      # OpenAPI draft & visual prototypes
└── markdown/                  # Detailed PRD, TRD, Architecture, API & QA specs
```

- **Reference Specs:** [PRD.md](markdown/PRD.md) | [TRD.md](markdown/TRD.md) | [ARCHITECTURE.md](markdown/ARCHITECTURE.md) | [DATABASE.md](markdown/DATABASE.md) | [API.md](markdown/API.md) | [AUTHENTICATION_AND_SECURITY.md](markdown/AUTHENTICATION_AND_SECURITY.md)

---

## 7. Environment Variables (Placeholders Only)

Never commit `.env` files, database passwords, or signing keys. Copy `backend/.env.example` to `backend/.env` for local backend configuration.

### Backend Variables (`backend/.env` / Render)

| Variable | Scope | Example Placeholder | Purpose |
|---|---|---|---|
| `FLASK_ENV` | Backend | `development` or `production` | Controls runtime mode; `production` enforces PostgreSQL and strict CORS. |
| `SECRET_KEY` | Backend | `replace-with-random-64-char-hex-secret` | Flask signing key for session/security operations. |
| `DATABASE_URL` | Backend | `sqlite:///./resumeiq_dev.db` (local) or `postgresql+psycopg://<user>:<password>@<host>/<db>?sslmode=require` (Neon) | SQLAlchemy / Alembic database connection URI. |
| `FRONTEND_URL` | Backend | `https://your-frontend-domain.vercel.app` | Primary allowed frontend origin fallback when `CORS_ORIGINS` is unset. |
| `CORS_ORIGINS` | Backend | `http://localhost:5173,https://your-frontend-domain.vercel.app` | Comma-separated allowed browser origins (`*` is rejected). |

### Frontend Variables (`frontend/.env` / Vercel)

| Variable | Scope | Example Placeholder | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | Frontend | `https://your-backend-service.onrender.com` | Public base URL of the Flask API for production builds. Leave unset in local port-3000 mode to use `/api`. |

---

## 8. Local Installation & Setup

### Prerequisites

- **Python:** `3.11+` (`3.13.2` specified in `.python-version` / `backend/.python-version` and Render; verified locally with `Python 3.11.2`)
- **Node.js & npm:** `Node.js 22+` and `npm 10+` (verified locally with `Node v22.23.5` and `npm 10.9.9`)

### Option A — Full-Stack Local Server (Recommended, Port `3000`)

From the repository root:

```bash
npm install
npm run dev
```

This runs Alembic migrations in `backend/`, starts Flask on `127.0.0.1:5000`, proxies `/api/*`, and serves the frontend at `http://localhost:3000`.

- **Windows PowerShell note:** If using a backend virtual environment with `npm run dev`, set `$env:PYTHON_BIN="$PWD\backend\.venv\Scripts\python.exe"` before running `npm run dev`, or use **Option B** below.

### Option B — Separate Backend & Frontend Servers

**1. Backend (`backend/` → `http://127.0.0.1:5000`)**

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment and install/run:

- **macOS / Linux (`bash`/`zsh`):**
  ```bash
  source .venv/bin/activate
  pip install -r requirements.txt
  cp .env.example .env
  alembic upgrade head
  flask --app run.py seed-db
  python run.py
  ```
- **Windows (PowerShell):**
  ```powershell
  .\.venv\Scripts\Activate.ps1
  pip install -r requirements.txt
  Copy-Item .env.example .env
  alembic upgrade head
  flask --app run.py seed-db
  python run.py
  ```

**2. Frontend (`frontend/` → `http://localhost:5173`)**

`frontend/vite.config.ts` does not define a dev proxy, so standalone mode requires `VITE_API_BASE_URL` to point to the local Flask server (`http://127.0.0.1:5000/api` or via `frontend/.env`).

- **macOS / Linux (`bash`/`zsh`):**
  ```bash
  cd frontend
  npm install
  VITE_API_BASE_URL=http://127.0.0.1:5000/api npm run dev
  ```
- **Windows (PowerShell):**
  ```powershell
  cd frontend
  npm install
  $env:VITE_API_BASE_URL="http://127.0.0.1:5000/api"; npm run dev
  ```

---

## 9. Automated Testing & Build Verification

### Verified Commands & Results (Executed `2026-12-02`)

| Check | Command (macOS/Linux & Windows PowerShell) | Scope | Verified Result (`2026-12-02`) |
|---|---|---|---|
| **Backend Test Suite** | `./backend/.venv/bin/pytest backend/tests -q --tb=short` *(macOS/Linux)*<br>`.\backend\.venv\Scripts\pytest backend\tests -q --tb=short` *(PowerShell)* | API routes, Alembic/DB DDL, PDF/DOCX parsing, security/rate-limits, scoring, skill matcher, 18-resume benchmark, production config | **62 passed, 0 failed** |
| **Frontend & Logic Test Suite** | `npm test` *(Vitest + `tsx --test`)* | Landing/3D fallback, Upload & Preview, Resume Builder & local draft recovery, Results & History, Security & QA UI, pure TS logic | **7 Vitest files / 26 passed + 11 `node:test` passed** |
| **TypeScript Type Check** | `npm run lint` *(runs `tsc -p frontend/tsconfig.json --noEmit && tsc -p tsconfig.server.json --noEmit`)* | Frontend & local server TypeScript strict checks | **Passed (0 errors)** |
| **Frontend Production Build** | `npm run build` *(runs `tsc -p frontend/tsconfig.json --noEmit && vite build`)* | Production TypeScript + Vite bundle check (`dist/`) | **Passed** |

---

## 10. Privacy & Scope Notes

- Uploaded resume binaries are processed strictly in memory / ephemeral temp directories and deleted immediately after text extraction.
- Workspace tokens are stored server-side only as `SHA-256` hashes; raw resume text is never written to logs.
- ATS Compatibility Estimates and Role Skill Coverage metrics are deterministic analytical aids and never guarantee employer ATS passage or job placement.

---

## 11. Capstone Documentation & Submission Package

| Document | Path | Purpose |
|---|---|---|
| **Final Academic Project Report (Markdown)** | [docs/FINAL_PROJECT_DOCUMENTATION.md](docs/FINAL_PROJECT_DOCUMENTATION.md) | Complete 25-chapter SkillOrbit technical report with 7 Mermaid diagrams and worked mathematical scoring verification |
| **Final Academic Project Report (PDF)** | [docs/FINAL_PROJECT_DOCUMENTATION.pdf](docs/FINAL_PROJECT_DOCUMENTATION.pdf) | Formatted academic PDF with cover page, dynamic table of contents, headers/footers, and rendered figures |
| **Student User Guide** | [docs/USER_GUIDE.md](docs/USER_GUIDE.md) | Step-by-step student workflow across Upload Studio, Resume Builder, Analysis Results, History, and PDF Export |
| **Testing & Verification Report** | [docs/TESTING_AND_VERIFICATION.md](docs/TESTING_AND_VERIFICATION.md) | Executed backend `pytest` (`61`), frontend `Vitest` (`25`), pure `node:test` (`5`), TypeScript, build, and live production checks |
| **Deployment Guide** | [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Vercel + Render + Neon PostgreSQL setup, full 22-variable placeholder configuration table, and troubleshooting |
| **Documentation Completion Report** | [docs/DOCUMENTATION_COMPLETION_REPORT.md](docs/DOCUMENTATION_COMPLETION_REPORT.md) | 18-point verification audit covering requirements, source fidelity, secrets, links, and remaining submission items |
| **Source Code Inventory** | [SOURCE_CODE_INVENTORY.md](SOURCE_CODE_INVENTORY.md) | Canonical source-tree manifest, build instructions, and excluded sensitive/generated artifacts for `ResumeIQ_Source_Code.zip` |

