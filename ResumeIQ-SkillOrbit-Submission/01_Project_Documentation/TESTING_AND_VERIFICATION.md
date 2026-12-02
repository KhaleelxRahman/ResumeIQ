# ResumeIQ — Testing and Verification Report

This document records verified software quality checks, test strategies, build checks, and live deployment verification for **ResumeIQ**.

> **Honesty & Reproducibility Rule:** Newly executed results from **1 December 2026 (`14:14–14:16 UTC`)** are explicitly separated from historical reports, unmeasured metrics, and known testing gaps.

---

## 1. Executive Summary of Newly Verified Checks (`2026-12-01`)

All automated test suites, static type checks, production builds, and live production readiness checks below were independently executed inside the workspace on **1 December 2026**:

| Check Category | Exact Command Executed | Execution Time (UTC) | Verified Result | Status |
|---|---|---|---|---|
| **Backend Pytest Suite** | `./backend/.venv/bin/pytest backend/tests -q --tb=short` | `2026-12-01T14:15:29Z` | **61 passed, 0 failed** (`8.13s`) across 15 test files | **PASS** |
| **Frontend Component & Integration Tests (Vitest)** | `npm --prefix frontend test` (`vitest run`) | `2026-12-01T14:14:49Z` | **7 files, 25 tests passed** (`9.54s`) in `jsdom` | **PASS** |
| **Builder Pure Logic Unit Tests (`node:test`)** | `npx tsx --test frontend/src/features/builder/builderModel.test.ts` | `2026-12-01T14:15:46Z` | **5 subtests passed, 0 failed** (`456ms`) | **PASS** |
| **TypeScript Strict Type Checks** | `npm run lint` (`tsc -p frontend/tsconfig.json --noEmit && tsc -p tsconfig.server.json --noEmit`) | `2026-12-01T14:15:00Z` | **0 compiler errors** | **PASS** |
| **Frontend Production Build** | `npm --prefix frontend run build` (`tsc -b && vite build`) | `2026-12-01T14:15:05Z` | **1,975 modules transformed, built cleanly (`930ms`)** | **PASS** |
| **Live Production Frontend (Vercel)** | `curl -sI https://resume-iq-xi-two.vercel.app/` | `2026-12-01T14:14:39Z` | **HTTP/2 200**, HTML response, security headers present | **PASS** |
| **Live Production Backend Health (Render)** | `curl -si https://resumeiq-kcnz.onrender.com/api/health` | `2026-12-01T14:15:27Z` | **HTTP/2 200**, `"status":"ok"`, `"db":"ok"`, `"nlp_ready":true`, `"hf_mode":"disabled"` *(~48s initial wake delay)* | **PASS** |
| **Live CORS Preflight Check (Render)** | `curl -si -X OPTIONS https://resumeiq-kcnz.onrender.com/api/health -H "Origin: https://resume-iq-xi-two.vercel.app" -H "Access-Control-Request-Method: GET"` | `2026-12-01T14:15:28Z` | **HTTP/2 200**, `Access-Control-Allow-Origin: https://resume-iq-xi-two.vercel.app`, `Access-Control-Allow-Credentials: true` | **PASS** |

---

## 2. Test Strategy

ResumeIQ follows a multi-layered deterministic verification strategy using synthetic, anonymized fixtures (zero personal resumes or production credentials are stored in tests):

1. **Backend Integration & Domain Unit Testing (`pytest` + Flask `test_client()` + SQLite):** Validates file-signature sanitization, temporary directory deletion, PyMuPDF/python-docx extraction, 6-category quality rubric scoring, ATS estimation, skill matching disambiguation, 18-resume benchmark calibration, ReportLab PDF generation, Alembic schema creation, and security/rate-limit enforcement.
2. **Frontend Unit & Component Testing (`Vitest` + `@testing-library/react` + `node:test`):** Validates pure TypeScript Builder logic (`builderModel.ts`), route rendering, 3D Hero SVG/reduced-motion fallbacks, studio upload & parse preview editing, Builder versioning & PDF export triggers, Results filtering, Grounded Assistant UI, and History KPI calculations.
3. **Static Verification & Packaging:** Strict TypeScript compilation (`--noEmit` + `tsc -b`) and Rollup/Vite production bundling (`frontend/dist/`).

---

## 3. Backend Test Inventory (`backend/tests/` — 61 Tests Passed)

Environment: Python `3.11.2` (`backend/.venv/bin/python`), `pytest` (`testpaths = backend/tests` in `pytest.ini`), SQLite in-memory/temp test databases via `conftest.py`.

| Test Module | Covered Capabilities |
|---|---|
| `test_health_and_db.py` | `/api/health`, `/api/health/live`, Alembic schema/migrations & core SkillOrbit seeding (`job_roles`, `samples`). |
| `test_workspace_auth.py` | Server-issued CSPRNG workspace session creation, `SHA-256` token storage, `HttpOnly` cookie & header auth, workspace isolation (`404`), cascade purge. |
| `test_security_phase11.py` | Disguised executables/HTML/SVG rejection, ZIP-bomb & XXE limits, CSRF `Origin`/`X-Requested-With` enforcement, sliding-window `429` rate limits, security headers. |
| `test_temp_cleanup.py` | Guaranteed deletion of uploaded `.pdf`/`.docx` binaries inside `ephemeral_upload_path` on both success and failure paths. |
| `test_resume_upload_and_parsing.py` | `.pdf` and `.docx` parsing, scanned PDF `422 SCANNED_PDF_DETECTED`, contact masking, hyperlink extraction, section editing while preserving immutable `raw_text`. |
| `test_scoring.py` | 6-category 100-point rubric bounds, student/fresher fairness reallocation, completeness deductions, ATS estimate breakdown, priority recommendations. |
| `test_skill_matcher.py` | Boundary-safe canonical detection (`C`, `C++`, `C#`, `R`, `Go`, `JavaScript` vs `Java`, `DSA`), character-span exclusion, synonym weights (`0.75`). |
| `test_analyses_api_and_reports.py` | End-to-end role/JD/custom-skill evaluation, history listing, analysis deletion, ReportLab analysis PDF generation & readability verification. |
| `test_resume_builder.py` | Builder `POST /resumes/builder`, `PATCH`, `POST /versions` snapshotting, template selection, ReportLab Builder PDF export & PyMuPDF self-parse check, sample read-only protection. |
| `test_hybrid_engine.py` | TF-IDF semantic cosine similarity (`deterministic-tfidf-cosine-v1`), `ENABLE_HF_EMBEDDINGS=false` fallback behavior. |
| `test_ultimate_engines.py` | Consistent date chronology audit, conflicting GPA detection, 8 independent score dimensions, Rule KB citations, Grounded Assistant replies. |
| `test_benchmark_18_resumes.py` & `test_benchmark_accuracy.py` | 18-resume calibration corpus across all 6 experience tracks and expected skill/score ranges. |
| `test_phase12_qa.py` & `test_phase13_production.py` | Regression checks, production config enforcement (rejecting SQLite or missing `DATABASE_URL` when `FLASK_ENV=production`). |

### Engine Calculation Spot-Check (`2026-12-01`)
In addition to the pytest suite, direct execution against `app.services.scoring_service` verified exact outputs for the worked mathematical example documented in Chapter 13 of `FINAL_PROJECT_DOCUMENTATION.md`:
- Input: 165-word resume (`education`, `skills` with 7 recognized terms, `projects` >120 chars without numbers, `0.90` extraction confidence, 1 action verb, email+phone+linkedin).
- Verified Engine Result: **Quality Score = `66 / 100`** (`11 + 15 + 10 + 12 + 8 + 10`) and **ATS Compatibility Estimate = `74 / 100`** (`27 + 12 + 20 + 15`).

---

## 4. Frontend Test Inventory (`Vitest` + `node:test` — 30 Total Passed)

### Vitest (`frontend/src/test/` — 7 Files, 25 Tests Passed)
- `App.test.tsx` (5 tests): Landing page rendering, static SVG fallback under reduced motion/mobile, and route resolution across all 6 documented routes.
- `UploadAndPreview.test.tsx` (5 tests): PDF upload, warning display, skill chips, editable section saving preserving `raw_text`, delete & workspace purge confirmations.
- `Builder.test.tsx` (3 tests): Parsed resume handoff into Builder, section editing, skill deduplication, reordering, template switching without loss, draft validation, PDF download, and failure recovery copy.
- `ResultsAndHistory.test.tsx` (3 tests): Hiding Job Match Score in General Audit mode, skill status filters, History table analytics.
- `UltimateIntelligence.test.tsx` (2 tests): Structure Score, 8 independent dimensions, 6 severity filters, hybrid metadata, 6 candidate tracks, Grounded Assistant citations.
- `Phase12Qa.test.tsx` (5 tests): Cross-component QA and accessibility regressions.
- `SecurityHardening.test.tsx` (2 tests): In-memory token handling (verifying tokens are never written to `localStorage`/`sessionStorage`) and API base URL normalization (`resolveApiBase()`).

*(Note: Expected `jsdom` stderr notices for unimplemented `HTMLCanvasElement.prototype.getContext` and link click navigation in headless `jsdom` occurred during Vitest runs; all 25 test assertions passed cleanly.)*

### Pure Logic Unit Suite (`node:test`)
- `frontend/src/features/builder/builderModel.test.ts` (5 passed): Non-invention on blank & Student Starter presets, case-insensitive skill deduplication, email/URL/date validation, parsed PDF hydration and section reordering.

---

## 5. Production & Historical Verification Distinction

### Live Endpoint Checks Executed `2026-12-01T14:14:39Z–14:15:28Z`
- **Frontend (`https://resume-iq-xi-two.vercel.app/`):** Served `HTTP/2 200` with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.
- **Backend Health (`https://resumeiq-kcnz.onrender.com/api/health`):** Returned `HTTP/2 200` JSON `{"db":"ok","engine_version":"1.0.0-deterministic","hf_mode":"disabled","nlp_ready":true,"status":"ok","version":"0.6.0-phase6"}`. Notice that Render free-tier instances enter sleep after inactivity; the cold health probe completed ~48 seconds after the first request.
- **CORS Preflight (`OPTIONS /api/health`):** Returned `HTTP/2 200` echoing `Access-Control-Allow-Origin: https://resume-iq-xi-two.vercel.app`, `Access-Control-Allow-Credentials: true`, and allowed methods `DELETE, GET, OPTIONS, PATCH, POST`.

### Previously Reported / Historical Records (Not Re-Executed Here)
- Prior `2026-11-27` Phase 6 Playwright visual viewport sweep (`1440x900`, `768x1024`, `375x812`) recorded in `docs/reports/phase-6-reconciliation-package.md` — **historical report**, not re-run in a live browser during this documentation pass.
- Prior README test run (`2026-12-01` earlier session: `61` pytest, `25` Vitest) — **independently reproduced and confirmed** in Section 1 above.

---

## 6. Known Testing Gaps

1. **Automated Code Coverage Percentage:** Line/branch coverage metrics (`pytest --cov` or `vitest --coverage`) were not executed and therefore are not reported.
2. **Automated End-to-End Browser Suite:** While `playwright-cli` exists in the container environment, there is no automated multi-route browser E2E test suite (`playwright-report/` / GitHub Actions workflow) asserting live Neon PostgreSQL writes across Vercel + Render in CI.
3. **Production Database Mutation Testing:** Intentionally skipped on Neon PostgreSQL so production data and rate limits remain undisturbed; schema DDL compatibility for PostgreSQL is verified via migration inspection (`c3d4e5f6a7b8`) and Render's live `"db":"ok"` probe.
