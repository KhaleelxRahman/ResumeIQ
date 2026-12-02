# ResumeIQ — Source Code Inventory (`ResumeIQ_Source_Code.zip`)

This inventory describes the canonical source-code packaging manifest for **ResumeIQ** (*Smart Resume Analyzer with AI-Based Feedback*, SkillOrbit AI Capstone Project, Submission Deadline: **28 December 2026**).

The clean submission archive **`ResumeIQ_Source_Code.zip`** packages all application source code, Alembic migrations, automated test suites, safe `.env.example` templates, and academic documentation while excluding all local databases, real `.env` files, personal uploads, virtual environments, dependency caches, and temporary artifacts.

---

## 1. Main Project Folders

| Path | Classification | Role in Canonical Architecture |
|---|---|---|
| `backend/` | Core Backend (Python / Flask 3) | Authoritative REST API, file validation/sanitization, PDF/DOCX extraction, deterministic scoring, ATS keyword matching, grounded assistant, ReportLab PDF export, SQLAlchemy 2 ORM, and Alembic migrations. |
| `frontend/` | Core Frontend (React 18 / Vite / TS) | Single-page React application deployed on Vercel providing Landing (with lazy Three.js Prism + SVG fallback), Upload Studio, Results & Feedback Dashboard, Workspace History, Student Resume Builder, and Methodology pages. |
| `docs/` | Capstone & Design Documentation | Final academic documentation (`.md` and `.pdf`), Student User Guide, Testing & Verification report, Deployment Guide, Documentation Completion Report, OpenAPI draft (`docs/api/`), visual HTML prototypes (`docs/design/`), and Phase 6 reconciliation report (`docs/reports/`). |
| `markdown/` | Architecture & Engineering Specs | Detailed PRD, TRD, Architecture, Database, API, Security, and specialist phase-completion records prepared during development. |
| `server/` & `server.ts` | Local Port-3000 Dev Proxy & Runtime Helper | Express server used in unified local development (`npm run dev`) to execute `alembic upgrade head`, spawn Flask on `127.0.0.1:5000`, proxy `/api/*`, and serve Vite middlewares; retains lightweight TypeScript fallback modules. |
| `scripts/` | Verification Shell Scripts | Reproducible local QA check script (`scripts/verify_phase6.sh`). |
| `/` (Root files) | Workspace & Deploy Manifests | `README.md`, `SOURCE_CODE_INVENTORY.md`, `package.json`, `.env.example`, `.gitignore`, `.python-version`, `pytest.ini`, `render.yaml`, `build.sh`, `tsconfig.server.json`, `vite.config.ts`, `walkthrough.md`. |

---

## 2. Frontend Responsibilities (`frontend/`)

- **Entry & Routing (`frontend/src/main.tsx`, `frontend/src/App.tsx`, `frontend/index.html`):** Mounts `<MotionConfig reducedMotion="user">`, global skip-to-main navigation (`AppLayout.tsx`), and React Router routes `/`, `/analyze`, `/results`, `/results/:analysisId`, `/history`, `/builder`, and `/about`.
- **Centralized API & In-Memory Auth (`frontend/src/services/apiClient.ts`, `frontend/src/types/api.ts`):** Normalizes `VITE_API_BASE_URL` via `resolveApiBase()`, keeps `X-Workspace-Token` strictly in JS memory (`localStorage` is explicitly cleared), sends `credentials: "include"` plus `X-Requested-With: ResumeIQ-SPA`, and maps backend `ErrorEnvelope` responses into user-friendly `ApiError` states.
- **Pages (`frontend/src/pages/`):**
  - `LandingPage.tsx`: Editorial studio hero, lazy-loaded `HeroVisualStage` (`HeroPrismCanvas.tsx` + `StaticPrismFallback.tsx` + `WebGLErrorBoundary.tsx`), live `/api/job-roles` preview, and CTA links.
  - `AnalyzePage.tsx`: 5 MB PDF/DOCX drag-and-drop uploader (`ResumeDropzone.tsx`), workspace/sample selector, `EditableParsePreview.tsx` with section editing and 1-click Builder handoff.
  - `BuilderPage.tsx`: Complete guided builder with `BuilderHeader.tsx`, `SectionSidebar.tsx`, `PersonalInfoForm.tsx`, `StructuredSectionEditor.tsx`, `ResumePaperPreview.tsx` (*Swiss Technical* & *Academic Editorial*), and pure model utilities in `builderModel.ts`.
  - `ResultsPage.tsx`: Evaluation modes (*Career Role*, *Job Description*, *Custom Skills*, *General Audit*), 6 candidate tracks, 8 independent score dimensions, skill status filters, priority recommendations, Grounded Q&A Assistant, and ReportLab PDF downloads.
  - `HistoryPage.tsx` & `AboutPage.tsx`: Workspace KPI history deltas, `ConfirmDialog.tsx` delete actions, and transparent methodology documentation.
- **Styling & Vercel Config (`frontend/src/styles/tokens.css`, `frontend/src/index.css`, `frontend/vercel.json`):** Warm editorial palette (`#F7F6F2` ivory, `#252622` graphite, `#E45B42` vermilion), Tailwind v4 tokens, SPA fallback rewrites, and HTTP security headers.

---

## 3. Backend Responsibilities (`backend/`)

- **Application Factory & Config (`backend/app/__init__.py`, `backend/app/config.py`, `backend/app/extensions.py`, `backend/run.py`):** Loads environment config (enforcing PostgreSQL and rejecting wildcard CORS in production), configures SQLAlchemy engine pooling (`pool_pre_ping=True`, `pool_recycle=240` for Neon SSL), injects security/cache headers, and registers CLI commands (`seed-db`, `purge-expired-workspaces`).
- **REST API Blueprints (`backend/app/api/`):** `health.py`, `workspaces.py`, `roles.py`, `samples.py`, `resumes.py`, `analyses.py`, plus `auth_workspace.py` (CSPRNG + `SHA-256` workspace auth, CSRF checks, ownership enforcement) and `rate_limit.py` (thread-safe sliding-window throttling).
- **Binary Sanitization & Parsing (`backend/app/parsers/`):**
  - `detector.py`: Magic bytes, `5 MB` cap, executable/HTML/SVG rejection, ZIP-bomb ratio (`120x`) / entry (`250`) / `25 MB` uncompressed checks, symlink & `<!ENTITY` XML guards.
  - `pdf_parser.py` & `docx_parser.py`: Linear PyMuPDF & python-docx extraction, scanned-PDF detection (`422 SCANNED_PDF_DETECTED`), table/column layout warnings, hyperlinks, `50`-page & `250k`-char caps.
  - `normalizer.py`, `sectioner.py`, `entities.py`, `storage.py`: Canonical sectioning, masked contacts, weighted Extraction Confidence (`0.15–0.98`), and guaranteed `ephemeral_upload_path` temp cleanup.
- **Deterministic NLP, Scoring & Feedback (`backend/app/nlp/`, `backend/app/services/`, `backend/app/data/`, `backend/app/benchmarks/`):**
  - `scoring_service.py`: 100-point Quality rubric across 6 weighted categories (`20/20/15/15/10/20`), ATS Compatibility Estimate (`30%/20%/35%/15%`), 8 independent dimensions, priority recommendations.
  - `skill_matcher.py` & `jd_analyzer.py`: Longest-alias canonical matching across 73 skill taxonomies (`skill_aliases.json`), 4 mandatory SkillOrbit career roles (`roles_seed.json`), weighted `mandatory=2.0`/`preferred=1.0` match calculation (`ELIGIBLE`/`PARTIAL_GAPS`/`GAPS_DETECTED`), and custom JD requirement parsing.
  - `resume_auditor.py`, `ats_rules_kb.py`, `hybrid_semantic.py`, `assistant_service.py`: Consistency/date/GPA/typo auditing backed by `resumeiq_ats_rules.json` (`ResumeIQ-ATS-KB-2026.1`: 22 rules, 21 categories), TF-IDF similarity (`deterministic-tfidf-cosine-v1`) with optional gated HF mode, and evidence-grounded Q&A replies.
  - `corpus_18.json` & `evaluator.py`: 18 synthetic calibration resumes across 6 candidate tracks.
- **Data Models, Contracts & Reports (`backend/app/models/entities.py`, `backend/app/schemas/contracts.py`, `backend/app/reports/`):** 10 SQLAlchemy 2 ORM entities, strict `extra="forbid"` Pydantic v2 schemas, and ReportLab generators (`resume_pdf_exporter.py` and `analysis_pdf_exporter.py`).

---

## 4. Database Migrations (`backend/alembic/`)

Managed via Alembic (`backend/alembic.ini`, `backend/alembic/env.py`, `backend/alembic/script.py.mako`) with 4 linear revisions:
1. `96cd3747957a_initial_schema.py` — Creates initial 10 tables, foreign keys (`ON DELETE CASCADE` / `SET NULL`), check constraints, and indexes.
2. `a1b2c3d4e5f6_phase10_analysis_fidelity.py` — Adds `analyses.experience_track` and `analyses.structure_score`.
3. `b2c3d4e5f6a7_ultimate_ats_intelligence.py` — Adds `analyses.findings_json`, `skill_evidence_summary_json`, `job_match_breakdown_json`, and `rule_set_version`.
4. `c3d4e5f6a7b8_expand_experience_tracks.py` — Expands `ck_analyses_experience_track` across all 6 tracks (`student_fresher`, `internship`, `research`, `career_change`, `junior`, `mid`).

---

## 5. Automated Tests

- **Backend (`backend/tests/` — 15 Modules + `conftest.py`, 61 Verified Passing Tests):**
  - `test_health_and_db.py`, `test_workspace_auth.py`, `test_security_phase11.py`, `test_temp_cleanup.py`, `test_resume_upload_and_parsing.py`, `test_scoring.py`, `test_skill_matcher.py`, `test_analyses_api_and_reports.py`, `test_resume_builder.py`, `test_hybrid_engine.py`, `test_ultimate_engines.py`, `test_benchmark_18_resumes.py`, `test_benchmark_accuracy.py`, `test_phase12_qa.py`, `test_phase13_production.py`.
- **Frontend (`frontend/src/test/` — 7 Vitest Suites + `setup.ts`, 25 Verified Passing Tests):**
  - `App.test.tsx`, `UploadAndPreview.test.tsx`, `Builder.test.tsx`, `ResultsAndHistory.test.tsx`, `UltimateIntelligence.test.tsx`, `Phase12Qa.test.tsx`, `SecurityHardening.test.tsx`.
- **Frontend Pure Unit Tests (`node:test` — 5 Verified Passing Subtests):**
  - `frontend/src/features/builder/builderModel.test.ts` and `frontend/src/components/motionUtils.test.ts`.

---

## 6. Safe Configuration & Deployment Templates

Only placeholder configuration templates are included in the archive:
- `.env.example` (root local workspace placeholder template)
- `backend/.env.example` (backend placeholder env template)
- `render.yaml` & `backend/build.sh` / `build.sh` (Render service blueprint & build scripts)
- `frontend/vercel.json` (Vercel SPA routing and security headers)
- `package.json`, `frontend/package.json`, `backend/requirements.txt`, `.python-version`, `backend/.python-version`, `pytest.ini`, `backend/pytest.ini`

---

## 7. Documentation Included in Submission Archive

- `README.md`
- `SOURCE_CODE_INVENTORY.md`
- `docs/FINAL_PROJECT_DOCUMENTATION.md`
- `docs/FINAL_PROJECT_DOCUMENTATION.pdf`
- `docs/USER_GUIDE.md`
- `docs/TESTING_AND_VERIFICATION.md`
- `docs/DEPLOYMENT_GUIDE.md`
- `docs/DOCUMENTATION_COMPLETION_REPORT.md`
- `docs/api/openapi-draft.yaml`, `docs/design/prototypes/*.html`, `docs/reports/phase-6-reconciliation-package.md`
- `markdown/` engineering specification tree
- `walkthrough.md` (security audit summary)

---

## 8. Build and Run Instructions (From Extracted Archive)

### Option A — Separate Local Backend + Frontend (Recommended Standalone)
1. **Backend (`backend/`):**
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate        # Windows PowerShell: .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   cp .env.example .env             # PowerShell: Copy-Item .env.example .env
   alembic upgrade head
   flask --app run.py seed-db
   python run.py                    # Starts Flask API at http://127.0.0.1:5000
   ```
2. **Frontend (`frontend/`):**
   ```bash
   cd frontend
   npm install
   VITE_API_BASE_URL=http://127.0.0.1:5000/api npm run dev   # http://localhost:5173
   ```

### Option B — Unified Local Port-3000 Mode
From extracted project root (after setting up `backend/.venv` as above):
```bash
npm install
PYTHON_BIN=backend/.venv/bin/python npm run dev   # Opens full stack at http://localhost:3000
```

### Verification Commands
```bash
./backend/.venv/bin/pytest backend/tests -q --tb=short
npm --prefix frontend test
npx tsx --test frontend/src/features/builder/builderModel.test.ts
npm run lint
npm --prefix frontend run build
```

---

## 9. Strictly Excluded Sensitive, Private & Generated Artifacts

The packaging script explicitly filters out and **never** includes:
- `.git/` (repository history)
- `.env` and `backend/.env` (local runtime environment files; only safe `*.env.example` templates are included)
- `*.db`, `*.sqlite`, `*.sqlite3` (specifically excluding local `backend/resumeiq_dev.db`)
- `public/assets/aistudio/` (excluded private/AI Studio workspace attachments such as `Khaleel_Rahman_ATS_Resume_f852917c.pdf` and session pastes)
- `node_modules/`, `backend/.venv/`, `venv/`, `env/`
- `__pycache__/`, `*.pyc`, `*.pyo`, `.pytest_cache/`, `.ruff_cache/`, `.coverage`, `htmlcov/`
- `frontend/dist/`, `frontend/.vite/`, `*.tsbuildinfo` (`frontend/tsconfig.tsbuildinfo`)
- `.playwright-cli/`, `.aistudio/`, `playwright-report/`, `test-results/`, `bun.lock` temporary caches (`bun.lock` excluded if lock cache unnecessary, or kept—let's keep `bun.lock` or inspect; actually `bun.lock` is a deterministic manifest so check below), and `ResumeIQ_Source_Code.zip` itself (preventing recursive self-inclusion).
