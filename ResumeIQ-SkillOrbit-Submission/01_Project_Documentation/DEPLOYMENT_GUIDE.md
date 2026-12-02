# ResumeIQ — Production & Local Deployment Guide

This guide documents the verified production deployment architecture (**Vercel Frontend → Render Flask Backend → Neon PostgreSQL**) using safe placeholder configuration values. **Never commit real credentials, database URLs, or signing keys.**

---

## 1. Architecture Overview

- **Frontend Hosting (Vercel):** Builds `frontend/` via Vite into static assets served globally over HTTPS with SPA fallback routing (`frontend/vercel.json`).
- **Backend Hosting (Render):** Runs Python Flask 3 via Gunicorn (`backend/`, defined in `render.yaml` and `backend/build.sh`), handling uploads, parsing, deterministic NLP/scoring, workspace cookies, and ReportLab PDF streaming.
- **Database Hosting (Neon PostgreSQL):** Serverless managed PostgreSQL 15+ connected via `psycopg` v3 over TLS (`sslmode=require`) with connection pooling configured in `backend/app/extensions.py`.

---

## 2. Neon PostgreSQL Setup

1. Create a Neon project and database in your Neon dashboard (region aligned closely with your Render web service).
2. Copy the PostgreSQL connection URI using safe placeholder format:
   ```text
   postgresql+psycopg://<db_user>:<db_password>@<neon-host>.aws.neon.tech/<db_name>?sslmode=require
   ```
   *(Note: `normalize_database_url()` in `backend/app/extensions.py` also automatically converts standard `postgres://` or `postgresql://` prefixes to `postgresql+psycopg://`, and enforces `sslmode=require` automatically for non-local hosts.)*
3. **Alembic Migrations:** Migrations execute automatically during Render's `build.sh` (`alembic upgrade head`). To run migrations manually against Neon from your workstation:
   ```bash
   cd backend
   export DATABASE_URL="postgresql+psycopg://<db_user>:<db_password>@<neon-host>/<db_name>?sslmode=require"
   alembic upgrade head
   flask --app run.py seed-db
   ```
4. **Connection Verification:** Once the Render backend boots, `GET /api/health` executes `SELECT 1` and returns `"db": "ok"` when Neon PostgreSQL is reachable. Because Neon free-tier compute auto-suspends after ~5 minutes of inactivity, `extensions.py` enables `pool_pre_ping=True`, `pool_recycle=240`, `pool_size=5`, and `connect_timeout=10`.

---

## 3. Render Backend Deployment (`backend/`)

Configured directly by `render.yaml` and `backend/build.sh`:

- **Service Type:** Web Service (`runtime: python`)
- **Root Directory:** `backend` *(Note: root `/build.sh` also exists as a fallback wrapper calling `backend/build.sh` if root directory is left blank)*
- **Python Version:** `3.13.2` (`PYTHON_VERSION` in `render.yaml` and `.python-version`)
- **Build Command (`backend/build.sh`):**
  ```bash
  pip install -r requirements.txt
  alembic upgrade head
  flask --app run.py seed-db
  ```
- **Start Command:**
  ```bash
  gunicorn "app:create_app()" --workers 1 --threads 4 --worker-class gthread --preload --bind 0.0.0.0:$PORT --timeout 120
  ```
  *(Single worker with 4 threads preserves consistency for the in-memory `SlidingWindowRateLimiter` and shares preloaded `skill_aliases.json` taxonomy across threads.)*
- **Health Check Path:** `/api/health/live` (fast liveness check returning `{"status": "ok"}`), while `/api/health` validates DB connectivity and NLP readiness.

### Required Production Safeguards (`backend/app/config.py`)
When `FLASK_ENV=production` and `TESTING=false`:
- Backend refuses to start if `DATABASE_URL` is missing or points to `sqlite://` (preventing accidental ephemeral file DB usage on Render).
- `CORS_ORIGINS` rejects wildcard `*` when credentials (`HttpOnly` cookies) are enabled.
- `TRUST_PROXY_HEADERS=true` enables `Werkzeug ProxyFix` so Render's TLS terminator headers (`X-Forwarded-Proto`, `X-Forwarded-Host`) govern `Secure` cookies and `HSTS`.

---

## 4. Vercel Frontend Deployment (`frontend/`)

1. Import `https://github.com/KhaleelxRahman/ResumeIQ` in Vercel.
2. **Root Directory:** `frontend`
3. **Framework Preset:** `Vite`
4. **Build Command:** `npm run build` (`tsc -b && vite build`)
5. **Output Directory:** `dist` (relative to `frontend/`)
6. **Frontend Environment Variable:** Set `VITE_API_BASE_URL=https://resumeiq-kcnz.onrender.com` (using your Render service base URL; `resolveApiBase()` in `frontend/src/services/apiClient.ts` automatically appends `/api` when no path is given).
7. **Security & Routing (`frontend/vercel.json`):** Rewrites all routes to `/index.html` for React Router SPA navigation and sets `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.

### Deployment Verification Checklist
1. Open Vercel URL -> Verify `/`, `/analyze`, `/builder`, `/history`, and `/about` load without 404 on hard refresh.
2. Open `https://<your-backend>.onrender.com/api/health` -> Verify HTTP 200 with `"status": "ok"`, `"db": "ok"`, `"nlp_ready": true`.
3. Confirm in browser DevTools Network tab that `OPTIONS` and `POST /api/workspaces/session` return `Access-Control-Allow-Origin` matching your exact Vercel origin (without trailing slash) and `Access-Control-Allow-Credentials: true`.

---

## 5. Complete Environment Variable Reference (Placeholders Only)

Derived directly from `backend/app/config.py`, `backend/.env.example`, `render.yaml`, and `frontend/src/services/apiClient.ts`.

| Variable | Purpose | Required | Example |
|---|---|---|---|
| `FLASK_ENV` | Backend runtime mode (`development` or `production`) | Yes (Prod) | `production` |
| `SECRET_KEY` | Flask application cryptographic signing key | Yes (Prod) | `replace-with-64-char-random-hex-string` |
| `DATABASE_URL` | SQLAlchemy / Alembic database URI (PostgreSQL in prod; SQLite local default) | Yes (Prod) | `postgresql+psycopg://<user>:<password>@<host>/<db>?sslmode=require` |
| `FRONTEND_URL` | Fallback allowed origin when `CORS_ORIGINS` is omitted | Recommended | `https://your-frontend.vercel.app` |
| `CORS_ORIGINS` | Comma-separated exact browser origins allowed with cookies (`*` stripped) | Yes (Prod) | `https://your-frontend.vercel.app,http://localhost:5173` |
| `TRUST_PROXY_HEADERS` | Enables `ProxyFix` behind Render/Vercel reverse proxies | Yes (Render) | `true` |
| `SESSION_COOKIE_HTTPONLY` | Marks workspace cookie inaccessible to JS | Recommended (`true`) | `true` |
| `SESSION_COOKIE_SECURE` | Requires HTTPS transmission for session cookies | Yes (Cross-origin Prod) | `true` |
| `SESSION_COOKIE_SAMESITE` | Cross-origin cookie policy (`None` required for Vercel -> Render cookies) | Yes (Cross-origin Prod) | `None` |
| `AUTO_SEED_CORE` | Auto-seeds the 4 Career Roles & synthetic samples at boot | Optional (`true`) | `true` |
| `ENABLE_HF_EMBEDDINGS` | Enables optional local Hugging Face `BAAI/bge-small-en-v1.5` model (`false` saves memory on Render free tier) | Optional (`false`) | `false` |
| `ENABLE_DOCX_BUILDER_EXPORT` | Gates deferred Builder DOCX export (`false` enforces PDF-only export) | Optional (`false`) | `false` |
| `MAX_UPLOAD_BYTES` | Maximum allowed resume file upload size in bytes | Optional (`5242880`) | `5242880` |
| `MULTIPART_OVERHEAD_BYTES` | Headroom added to `MAX_CONTENT_LENGTH` for multipart boundaries | Optional (`262144`) | `262144` |
| `WORKSPACE_TTL_DAYS` | Anonymous workspace expiration lifetime in days | Optional (`30`) | `30` |
| `MAX_RESUMES_PER_WORKSPACE` | Cap on saved resumes per anonymous workspace | Optional (`25`) | `25` |
| `RATE_LIMIT_ENABLED` | Toggles in-memory sliding-window throttling | Optional (`true`) | `true` |
| `RATE_LIMIT_SESSION_PER_MIN` | Max workspace session creations per minute | Optional (`20`) | `20` |
| `RATE_LIMIT_UPLOAD_PER_MIN` | Max uploads/analyses/builder mutations/assistant requests per minute | Optional (`15`) | `15` |
| `RATE_LIMIT_DELETE_PER_MIN` | Max deletes per minute | Optional (`20`) | `20` |
| `RATE_LIMIT_EXPORT_PER_MIN` | Max PDF exports per minute | Optional (`20`) | `20` |
| `VITE_API_BASE_URL` | **Frontend (Vercel)** public URL to Flask backend (`unset` in local port-3000 mode) | Yes (Vercel) | `https://your-backend.onrender.com` |

---

## 6. Production & Local Troubleshooting Guide

| Issue | Likely Cause Verified in Code | Resolution |
|---|---|---|
| **CORS Preflight Blocked (`No 'Access-Control-Allow-Origin'`)** | `CORS_ORIGINS` missing the exact Vercel origin, contains a trailing slash mismatch, or uses wildcard `*` with `supports_credentials=True`. | Set `CORS_ORIGINS=https://your-app.vercel.app` cleanly on Render (no wildcard, no path) and redeploy. |
| **Workspace Cookie Not Persisting Across Reloads** | Cross-origin cookies from Vercel to Render require `SESSION_COOKIE_SAMESITE=None`, `SESSION_COOKIE_SECURE=true`, and `TRUST_PROXY_HEADERS=true`. | Verify all three env vars in Render; browsers block `SameSite=None` without `Secure=true` over HTTPS. |
| **Frontend Calling Wrong API URL (`/api` returns HTML 200 or 404 on Vercel)** | `VITE_API_BASE_URL` was not configured in Vercel Project Environment Variables before build. | Set `VITE_API_BASE_URL=https://your-backend.onrender.com` in Vercel and trigger a **fresh production redeploy** (`Vite` bakes `VITE_*` at build time). |
| **Production Startup Crash (`DATABASE_URL is missing or points to SQLite`)** | `AppConfig.__post_init__` intentionally aborts startup when `FLASK_ENV=production` lacks a non-SQLite PostgreSQL URI. | Add valid Neon `DATABASE_URL` with `?sslmode=require` in Render environment settings. |
| **403 `CSRF_VALIDATION_FAILED`** | Custom client or script calling state-changing endpoints with cookie auth without `X-Requested-With` or matching `Origin`. | Ensure `apiClient.ts` headers (`X-Requested-With: ResumeIQ-SPA`) or send bearer `X-Workspace-Token`. |
| **422 `SCANNED_PDF_DETECTED` or Unreadable File** | PDF is an image scan (`alnum < 60` + images), password-protected, or exceeds OOXML security limits (`>25 MB` uncompressed / macros). | Export a clean text-based PDF/DOCX without password encryption or macros and retry under 5 MB. |
| **413 `FILE_TOO_LARGE`** | File exceeds `5 MB` (`5,242,880` bytes) + `256 KB` multipart ceiling. | Compress images or re-export resume concisely under 5 MB. |
| **Render Build Failure / Migration Error** | `Root Directory` not set to `backend` or Python version mismatch. | Verify Render `rootDir: backend` (`build.sh` runs `alembic upgrade head`) and `PYTHON_VERSION=3.13.2`. |
| **Slow First Response (~30–60s Cold Start)** | Render free-tier web instances and Neon free-tier databases suspend after idle periods (verified empirically at ~48s during live health check). | Allow initial wakeup request to complete; subsequent warm requests respond within milliseconds. |
