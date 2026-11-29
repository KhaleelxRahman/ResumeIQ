# Phase 13 — Production Deployment & Verification Report

**Product:** ResumeIQ (*Smart Resume Analyzer with AI-Based Feedback* — SkillOrbit)  
**Report Date:** 2026-11-28  
**External Cloud Deployment Status:** **CONFIGURED, NOT DEPLOYED** *(Blocked on external Neon PostgreSQL credentials, Render Web Service authorization, and Vercel project deployment credentials in this environment)*  
**Local Production-Mode Build & Runtime Verification:** **VERIFIED** (`NODE_ENV=production`, compiled `dist/` bundle + Gunicorn `1 worker / 4 gthread` + canonical Flask 3 + Alembic)

---

## 1. Deployment Architecture

ResumeIQ preserves its canonical decoupled architecture:

- **Frontend (`frontend/`):** React 18 + Vite 8 + TypeScript + Tailwind CSS v4 + Framer Motion + lazy-loaded Three.js/R3F hero prism compiled into static assets (`dist/`) and configured for SPA routing.
- **Backend (`backend/`):** Python 3.11 + Flask 3.1 + Pydantic v2 + SQLAlchemy 2.1 + Alembic + PyMuPDF + python-docx + ReportLab + deterministic NLP `skill_matcher`, served in production via Gunicorn (`--workers 1 --threads 4 --worker-class gthread --preload --timeout 120`).
- **Database:** Neon PostgreSQL (`postgresql+psycopg://...` via `psycopg[binary]` v3 with `sslmode=require`, `pool_pre_ping=True`, `pool_recycle=240`, `pool_size=5`, `max_overflow=5`, `connect_timeout=10`) for production; SQLite for local dev/testing.
- **Container Unified Entrypoint (`server.ts`):** When run as a single-service deployment (`npm start`), runs `alembic -c alembic.ini upgrade head`, spawns Gunicorn (`1 worker / 4 threads`), proxies `/api/*` directly to Flask, and serves the static `dist/` SPA.

---

## 2. Hosting Providers Configured

| Layer | Configured Provider | Configuration Artifacts | Status in This Environment |
|---|---|---|---|
| **Frontend** | Vercel | `frontend/vercel.json`, `frontend/package.json`, `vite.config.ts` | Ready; CLI/account token not present in container |
| **Backend** | Render Web Service (Python) | `render.yaml`, `backend/build.sh`, `backend/requirements.txt` | Ready; Render account/API key not present in container |
| **Database** | Neon PostgreSQL | `backend/app/extensions.py`, `backend/alembic/env.py` | URL normalization, TLS, timeouts & pool ready; live Neon `DATABASE_URL` secret not configured in container |

---

## 3. Frontend Production URL

- **Intended Vercel URL:** Not yet provisioned (no Vercel deployment executed from this container; must be deployed by user via Vercel dashboard/CLI).
- **AI Studio Preview / Runtime URL (Environment Metadata):** `https://ais-dev-zdz5xnczcayxs6ywvizqn2-112680868351.asia-southeast1.run.app` (dev preview) / `https://ais-pre-zdz5xnczcayxs6ywvizqn2-112680868351.asia-southeast1.run.app` (shared runtime).

---

## 4. Backend Production URL

- **Intended Render API URL:** Not yet provisioned (no Render Web Service deployed from this container; must be provisioned by user via `render.yaml` or Render dashboard).
- **Unified Local/Preview `/api` Proxy Target:** Proxied through `server.ts` (`/api/*` -> `127.0.0.1:5000` running Gunicorn in `NODE_ENV=production`).

---

## 5. Database Provider & Connection Verification Status

- **Target Provider:** Neon PostgreSQL (`psycopg` v3 driver).
- **Driver & URL Normalization:** `backend/app/extensions.py` (`normalize_database_url`) and `backend/alembic/env.py` automatically rewrite `postgres://` and `postgresql://` connection strings to `postgresql+psycopg://` so Neon copy-pasted URLs work without `psycopg2`.
- **TLS & Pooling:** Non-SQLite engines enforce `pool_pre_ping=True`, `pool_recycle=240`, `pool_size=5`, `max_overflow=5`, `pool_timeout=15`, `connect_timeout=10`, and default `sslmode=require` on remote hosts.
- **Verification Status:**
  - PostgreSQL dialect compilation (`CreateTable` / `CreateIndex` for all 10 tables) verified in `pytest` (`test_all_expected_tables_created_and_postgres_ddl_valid`).
  - `normalize_database_url` and `build_engine("postgresql://...")` driver/pool verification passed (`test_normalize_database_url_and_postgres_engine_config`).
  - **Live Neon Connectivity:** Pending user-supplied Neon `DATABASE_URL` secret; not executed against external Neon from this container.

---

## 6. Build Configuration

- **Frontend Build (`package.json`):** `tsc -p frontend/tsconfig.json --noEmit && vite build` -> outputs optimized static bundle into `dist/` (`2.0M` assets, chunked `vendor-react`, `vendor-motion`, `vendor-three`, zero `localhost:5000` references).
- **Frontend Standalone (`frontend/package.json`):** `tsc -b && vite build`.
- **Backend Build (`backend/build.sh`):**
  ```bash
  pip install -r requirements.txt
  alembic upgrade head
  flask --app run.py seed-db
  ```
- **Backend Production WSGI (`render.yaml` & `server.ts`):**
  ```bash
  gunicorn "app:create_app()" --workers 1 --threads 4 --worker-class gthread --preload --bind 0.0.0.0:$PORT --timeout 120
  ```

---

## 7. Environment Variables (Names & Descriptions Only — Zero Secret Values)

### Backend (`backend/.env.example` / Render)
| Variable | Purpose | Production Value / Requirement |
|---|---|---|
| `FLASK_ENV` | Controls Flask runtime mode & production safeguards | `production` |
| `SECRET_KEY` | Flask application key (CSPRNG fallback if unset) | High-entropy random secret set in Render |
| `DATABASE_URL` | PostgreSQL connection string (`postgresql+psycopg://...`) | Neon PostgreSQL URL with `sslmode=require` (secret) |
| `FRONTEND_URL` | Canonical frontend HTTPS origin fallback for CORS | `https://<your-vercel-domain>` |
| `CORS_ORIGINS` | Comma-separated allowed CORS origins (wildcard `*` rejected) | `https://<your-vercel-domain>` |
| `TRUST_PROXY_HEADERS` | Enables `ProxyFix` & `X-Forwarded-Proto` HTTPS detection | `true` behind Render / `server.ts` |
| `SESSION_COOKIE_SECURE` | Forces `Secure` flag on session cookies | `true` |
| `SESSION_COOKIE_HTTPONLY` | Keeps `resumeiq_ws_session` unreadable to JS | `true` |
| `SESSION_COOKIE_SAMESITE` | Cross-origin (`None`) vs same-origin (`Lax`) cookie mode | `None` (Vercel+Render) / `Lax` (same-origin) |
| `MAX_UPLOAD_BYTES` | Maximum accepted resume file size | `5242880` (5 MB) |
| `MULTIPART_OVERHEAD_BYTES` | Multipart boundary allowance above upload limit | `262144` |
| `WORKSPACE_TTL_DAYS` | Anonymous workspace expiration window | `30` |
| `MAX_RESUMES_PER_WORKSPACE` | Per-workspace resume cap | `25` |
| `RATE_LIMIT_ENABLED` | Enables sliding-window rate limiting | `true` |
| `RATE_LIMIT_SESSION_PER_MIN` | Session creation limit per IP/minute | `20` |
| `RATE_LIMIT_UPLOAD_PER_MIN` | Upload/builder mutation limit per workspace/minute | `15` |
| `RATE_LIMIT_DELETE_PER_MIN` | Delete limit per workspace/minute | `20` |
| `RATE_LIMIT_EXPORT_PER_MIN` | PDF export limit per workspace/minute | `20` |
| `AUTO_SEED_CORE` | Idempotently seeds 4 SkillOrbit roles + 2 synthetic samples | `true` |
| `ENABLE_HF_EMBEDDINGS` | Optional embedding flag (disabled for core deterministic mode) | `false` |
| `ENABLE_DOCX_BUILDER_EXPORT` | Deferred DOCX export flag | `false` |

### Frontend (`/.env.example` / Vercel)
| Variable | Purpose | Production Value / Requirement |
|---|---|---|
| `VITE_API_BASE_URL` | Public HTTPS API base URL (`resolveApiBase()` rejects localhost in `PROD`) | `https://<your-render-service>.onrender.com/api` (or unset for same-origin `/api`) |

---

## 8. Alembic Migration Status

- **Current Migrations:**
  1. `96cd3747957a_initial_schema.py` (creates `job_roles`, `role_skills`, `workspaces`, `job_descriptions`, `resumes`, `resume_versions`, `resume_sections`, `analyses`, `analysis_skill_matches`, `recommendations` + indexes/FKs)
  2. `a1b2c3d4e5f6_phase10_analysis_fidelity.py` (nullable `skill_match_pct`, `target_label`, `canonical_key`, `status_note`)
- **Verified Roundtrip:** `upgrade head -> downgrade base -> upgrade head` passed cleanly; `alembic upgrade head` executed successfully inside production-mode startup (`server.ts`).

---

## 9. CORS & HTTPS Configuration

- Wildcard `*` CORS origins are stripped; in `FLASK_ENV=production`, `AppConfig` never silently falls back to `localhost` defaults (uses explicit `CORS_ORIGINS` or `FRONTEND_URL`, else `[]`).
- Allowed methods: `GET`, `POST`, `PATCH`, `DELETE`, `OPTIONS`; allowed headers: `Content-Type`, `X-Workspace-Token`, `X-Requested-With`; exposed header: `Content-Disposition`; `supports_credentials=True`.
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` emitted on confirmed HTTPS production responses in Flask (`backend/app/__init__.py`), `server.ts`, and `frontend/vercel.json`.
- Cross-origin HTTPS responses set `HttpOnly; Secure; SameSite=None` on `resumeiq_ws_session` (`Path=/api`) and require `X-Requested-With` or trusted `Origin` on cookie-authenticated mutations.

---

## 10. Health-Check Endpoints

- **`GET /api/health/live`:** Fast liveness probe returning `200 {"status": "ok"}` without opening DB connections or exposing config/secrets.
- **`GET /api/health`:** Readiness probe verifying database connectivity (`SELECT 1`) and preloaded deterministic NLP taxonomy (`200` healthy / `503` degraded; no credentials or hostnames exposed).

---

## 11. Deployment Steps (Manual Completion Checklist for External Providers)

Because Vercel, Render, and Neon credentials are not present in this environment, complete these steps to finish external hosting:

1. **Neon PostgreSQL:** Create a Neon project/database, copy the PostgreSQL connection string (`?sslmode=require`), and keep it only in Render secrets.
2. **Render Web Service (`render.yaml`):** Connect the GitHub repository (`KhaleelxRahman/ResumeIQ`) on Render, select Blueprint / Web Service (`rootDir: backend`), set `DATABASE_URL`, generate `SECRET_KEY`, and set `FRONTEND_URL` + `CORS_ORIGINS` to your Vercel `https://` origin. Deploy and verify `alembic upgrade head` + `flask --app run.py seed-db` in build logs.
3. **Vercel Frontend (`frontend/`):** Connect the GitHub repository on Vercel with root directory `frontend` (using `frontend/vercel.json`), set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`, and deploy.
4. **Post-Deploy Sync:** Confirm `CORS_ORIGINS` on Render matches the exact Vercel production domain (`https://...`), then execute the smoke checks below against the live HTTPS URLs.

---

## 12. Production Smoke-Test Commands (Executed Against Local `NODE_ENV=production` + Gunicorn + `dist/`)

- `npm run build` (`tsc -p frontend/tsconfig.json --noEmit && vite build`)
- `npm run lint` (`tsc -p frontend/tsconfig.json --noEmit && tsc -p tsconfig.server.json --noEmit`)
- `cd backend && /root/.local/bin/pytest -v` (`48 passed`)
- `npx vitest run` (`6 files, 22 passed`)
- Production server runtime smoke test (`NODE_ENV=production FLASK_ENV=production TRUST_PROXY_HEADERS=true PORT=3055 FLASK_PORT=5055 npx tsx server.ts` serving `dist/` + Gunicorn `1 worker / 4 gthread` + Alembic on isolated temp DB).

---

## 13. Actual HTTP Responses & Test Results

| Check | Endpoint / Flow | Observed Result |
|---|---|---|
| Frontend SPA & Rewrite | `GET /`, `/builder`, `/upload`, `/history` | `200 OK`, HTML contains ResumeIQ, `X-Content-Type-Options: nosniff` |
| Liveness & HSTS | `GET /api/health/live` (`X-Forwarded-Proto: https`) | `200 OK`, `{"status": "ok"}`, `Strict-Transport-Security: max-age=31536000; includeSubDomains` |
| Readiness & DB/NLP | `GET /api/health` | `200 OK`, `{"status": "ok", "db": "ok", "nlp_ready": true, ...}` |
| CORS Allowlist | `GET /api/job-roles` (`Origin: https://resumeiq.vercel.app` vs `https://evil.example.com`) | Allowed origin echoed with `Access-Control-Allow-Credentials: true`; disallowed origin omitted |
| Session & Reload | `POST /api/workspaces/session` -> `GET /api/workspaces/session` (cookie only) | `201 Created`, `HttpOnly` cookie restored matching `workspace_id` |
| CSRF Guard | Cookie-authenticated `POST` without `X-Requested-With` / trusted `Origin` | `403 Forbidden` (`CSRF_VALIDATION_FAILED`) |
| Cross-Workspace Isolation | Workspace B reading Workspace A analysis | `404 Not Found` (`RESOURCE_NOT_FOUND`) |
| Workspace Cleanup | `DELETE /api/workspaces/current` -> `GET /api/workspaces/session` | `204 No Content`, followed by `401 Unauthorized` |

---

## 14. Resume Processing Verification

- Synthetic PDF upload (`POST /api/resumes/upload` multipart `.pdf`): returned `201 Created`, extracted text/sections, and deleted ephemeral temp upload file immediately.
- Synthetic DOCX upload (`POST /api/resumes/upload` multipart `.docx`): returned `201 Created`, scanned OOXML archive safely, extracted sections/skills.
- Multi-column PDF & DOCX table handling verified in `pytest` (`test_multi_column_pdf_triggers_ats_penalty_and_formatting_recommendation`, `test_docx_table_and_header_extraction_with_warnings`).

---

## 15. Scoring Verification

- Builder resume creation (`v1`) -> version snapshot (`v2`) -> analysis (`POST /api/resumes/<id>/versions/<vid>/analyze`) with custom JD (`Python, Flask, PostgreSQL, Docker, Kubernetes, CI/CD`) returned `201 Created`, separate `quality_score` (`0–100`) and `ats_estimate` (`0–100`), `has_job_match=true`, matched/missing skill evidence, and prioritized recommendations without fabricating metrics or claims.
- General audit mode without JD hides Job Match Score (`has_job_match=false`).

---

## 16. PDF Export Verification

- Resume Builder PDF (`GET /api/resumes/<id>/versions/<vid>/export?format=pdf`): returned `200 OK`, `application/pdf`, `Cache-Control: no-store`, valid `%PDF-` binary signature.
- Analysis Audit Report PDF (`GET /api/analyses/<aid>/export?format=pdf`): returned `200 OK`, `application/pdf`, valid `%PDF-` binary signature.

---

## 17. Security Verification

- Server-issued CSPRNG workspace tokens persisted solely as SHA-256 hashes (`token_hash`); tokens never stored in `localStorage`/`sessionStorage` (`frontend/src/services/apiClient.ts`).
- OOXML ZIP-bomb, symlink, UTF-16 XXE, PDF 50-page limit, dangerous contact URL schemes (`javascript:`, `data:`), path-traversal filename sanitization, CRLF `Content-Disposition` protection, sliding-window rate limits, and zero-PII logging verified via `test_security_phase11.py` (`8/8` passed) and `SecurityHardening.test.tsx`.
- Production bundle audit confirmed zero `localhost:5000` references in `dist/assets/` and `0` high-severity vulnerabilities via `npm audit --omit=dev --audit-level=high`.

---

## 18. Redacted Logs Summary

- Gunicorn/Flask startup and production smoke checks ran cleanly with zero unhandled tracebacks, zero exposed secrets, and zero personal resume strings in server output.

---

## 19. Known Limitations

- In-memory sliding-window rate limiter relies on single-worker Gunicorn (`--workers 1 --threads 4` as configured in `render.yaml` and `server.ts`); horizontal multi-instance scaling would require an external store such as Redis in a future milestone.
- External Neon PostgreSQL, Render, and Vercel endpoints could not be contacted or provisioned directly from this isolated container environment because provider CLI credentials and secrets are absent.
- `pip-audit` / `safety` CLI scanners are not installed in this container; Python dependencies were audited manually against `backend/requirements.txt` pins.

---

## 20. Remaining Manual Actions

1. Provision Neon PostgreSQL database and copy its `DATABASE_URL` (`?sslmode=require`) into Render Secrets.
2. Provision Render Web Service from `render.yaml` (setting `DATABASE_URL`, `SECRET_KEY`, `FRONTEND_URL`, `CORS_ORIGINS`).
3. Deploy `frontend/` on Vercel with `VITE_API_BASE_URL` pointing to the Render HTTPS `/api` URL.
4. Run `curl -fsS https://<render-host>/api/health` and verify a full browser upload + analysis + PDF download against the live HTTPS Vercel/Render/Neon URLs.

---

## 21. Final Git Status

- `git status` executed in `/app/applet` returned `fatal: not a git repository (or any of the parent directories): .git` because the AI Studio workspace snapshot omits `.git` history. No Git commit, push, reset, or destructive operation was performed.
