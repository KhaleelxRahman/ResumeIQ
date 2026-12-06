# 01 — Repository Inventory

**Status:** `PASS`  
**Workspace Root:** `/app/applet`

---

## 1. Top-Level Directory & Manifest Layout

| Path | Purpose | Status |
|---|---|---|
| `frontend/` | React 18 + Vite + TypeScript SPA (`src/`, `index.html`, `package.json`, `vite.config.ts`, `tsconfig.json`, `vercel.json`) | Active |
| `backend/` | Python Flask 3 REST API, PyMuPDF/python-docx parsers, deterministic NLP/scoring, SQLAlchemy 2 ORM, Alembic migrations, ReportLab PDF exporters, `pytest` suite (`62` tests) | Active |
| `server.ts` | Unified local/production port-3000 Express orchestrator (spawns Alembic + Flask/Gunicorn on `127.0.0.1:5000`, proxies `/api/*`, serves `/demo-video` & Vite/dist SPA) | Active |
| `package.json` & `vite.config.ts` | Root orchestration scripts (`dev`, `build`, `start`, `lint`, `test`), Vite build (`dist/`), and Vitest config | Active |
| `tsconfig.server.json` | Strict TypeScript compiler configuration for `server.ts` | Active |
| `build.sh`, `render.yaml`, `.python-version`, `pytest.ini` | Build & Render deployment manifests (`backend/build.sh` also present) | Active |
| `docs/` | Canonical project documentation (`FINAL_PROJECT_DOCUMENTATION.md`, `DEPLOYMENT_GUIDE.md`, `api/openapi-draft.yaml`, `design/diag_1.png..diag_7.png`) | Active Reference |
| `markdown/` | 24 architectural & engineering markdown specifications (`PRD.md`, `TRD.md`, `API.md`, `DATABASE.md`, `DESIGN.md`, etc.) | Active Reference |
| `scripts/generate_synthetic_samples.py` | Synthetic student PDF/DOCX generator for QA/demo workflows | Active Tooling |
| `public/assets/aistudio/` | AI Studio workspace attachment PDFs and paste archives (`6` files) | Preserved (Excluded from packaging per `SOURCE_CODE_INVENTORY.md`) |
| `INTEGRATION_AUDIT/` | Complete verification reports and fresh Playwright screenshots (`evidence/01..10.png`) | Current Audit Output |

---

## 2. Frontend Architecture (`frontend/src/`)

| Module Group | Files | Responsibility |
|---|---|---|
| **App & Routing** | `main.tsx`, `App.tsx`, `index.css`, `styles/tokens.css`, `vite-env.d.ts` | `<MotionConfig reducedMotion="user">`, Obsidian/Amber Gate 1 tokens, routes `/`, `/analyze`, `/builder`, `/results`, `/results/:analysisId`, `/history`, `/about` |
| **Layout & Motion** | `components/AppLayout.tsx`, `components/ConfirmDialog.tsx`, `components/MotionTypography.tsx`, `components/motionUtils.ts` | Sticky 3-zone header, accessible skip link, footer, Lenis smooth-scroll bridge, kinetic headlines |
| **3D Engine & Scroll Story** | `three/HeroVisualStage.tsx`, `three/Resume3DEngine.tsx`, `three/FloatingResumeModel.tsx`, `three/CinematicEnvironment.tsx`, `three/resumeSheetGeometry.ts`, `three/scrollChoreography.ts`, `three/StaticPrismFallback.tsx`, `three/WebGLErrorBoundary.tsx`, `three/HeroPrismCanvas.tsx` (test shim) | Curled physical A4 sheet (`2048×2896` canvas typography + cotton fiber grain), 6-scene scroll choreography, 3 interactive inspection modes (`Document`, `ATS Scan`, `Layers`), context-loss & reduced-motion SVG fallback |
| **Pages** | `pages/LandingPage.tsx`, `pages/AnalyzePage.tsx`, `pages/BuilderPage.tsx`, `pages/ResultsPage.tsx`, `pages/HistoryPage.tsx`, `pages/AboutPage.tsx` | Complete user workflows for all 5 SkillOrbit modules + Resume Builder |
| **Feature Modules** | `features/studio/` (`ResumeDropzone.tsx`, `EditableParsePreview.tsx`), `features/builder/` (`BuilderHeader.tsx`, `PersonalInfoForm.tsx`, `ResumePaperPreview.tsx`, `SectionSidebar.tsx`, `StructuredSectionEditor.tsx`, `builderModel.ts`, `draftStorage.ts`) | Drag-and-drop 5 MB PDF/DOCX uploader, parsed section editor, *Swiss Technical* & *Academic Editorial* live preview & draft storage |
| **API & Contracts** | `services/apiClient.ts`, `types/api.ts` | Centralized `fetch` client, in-memory `X-Workspace-Token` + `credentials: 'include'`, CSRF `X-Requested-With: ResumeIQ-SPA` |
| **Test Suites** | `test/setup.ts`, `test/App.test.tsx`, `test/UploadAndPreview.test.tsx`, `test/Builder.test.tsx`, `test/ResultsAndHistory.test.tsx`, `test/UltimateIntelligence.test.tsx`, `test/Phase12Qa.test.tsx`, `test/SecurityHardening.test.tsx`, plus 5 `*.test.ts` pure unit suites | `28` Vitest tests + `19` `node:test` subtests |

---

## 3. Backend Architecture (`backend/app/`)

| Package | Files | Responsibility |
|---|---|---|
| **Core & Config** | `__init__.py`, `config.py`, `extensions.py`, `run.py` | Flask 3 app factory, Neon SSL engine pooling, CORS/CSP/HSTS security headers, CLI commands (`seed-db`, `purge-expired-workspaces`) |
| **REST Blueprints** | `api/__init__.py`, `health.py`, `workspaces.py`, `roles.py`, `samples.py`, `resumes.py`, `analyses.py`, `auth_workspace.py`, `rate_limit.py` | `/api/*` endpoints, CSPRNG SHA-256 workspace tokens + HttpOnly cookies, thread-safe sliding-window rate limits |
| **Document Parsers** | `parsers/detector.py`, `pdf_parser.py`, `docx_parser.py`, `normalizer.py`, `sectioner.py`, `entities.py`, `storage.py` | Magic-byte & ZIP-bomb guards (`120x` ratio, XML entity block), PyMuPDF/python-docx linear extraction, temp file wipe |
| **NLP & Scoring** | `nlp/skill_matcher.py`, `jd_analyzer.py`, `resume_auditor.py`, `ats_rules_kb.py`, `hybrid_semantic.py`, `services/scoring_service.py`, `services/resume_service.py`, `services/assistant_service.py`, `benchmarks/evaluator.py` | Deterministic 100-pt rubric, ATS compatibility estimate (`30/20/35/15`), 73 canonical skills across 4 roles, grounded Q&A |
| **Persistence & PDF** | `models/entities.py`, `schemas/contracts.py`, `db/seed.py`, `reports/analysis_pdf_exporter.py`, `reports/resume_pdf_exporter.py`, `alembic/versions/*` (`6` revisions to `e5f6a7b8c9d0`) | 10 ORM tables, strict `extra="forbid"` Pydantic v2 DTOs, ReportLab vector PDF exports |
