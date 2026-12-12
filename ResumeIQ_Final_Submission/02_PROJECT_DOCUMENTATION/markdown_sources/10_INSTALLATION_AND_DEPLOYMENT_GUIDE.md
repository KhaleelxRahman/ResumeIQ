# 10. Installation & Deployment Guide
**Local Development Setup, Environment Configuration & Vercel + Render + Neon Production Topology**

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


## 1. System Prerequisites

- **Python Runtime:** Python 3.11.2+ (development) or 3.13.2 (`render.yaml` target) with `venv`.
- **Node.js Runtime:** Node.js 20+ and npm (for React 18 Vite build and Express `server.ts` runtime).
- **Production Database:** Managed Neon PostgreSQL database URL (SQLite is strictly blocked when `FLASK_ENV=production`).


## 2. Local Development Installation

```bash
# 1. Install Frontend & Express Dependencies
npm install

# 2. Setup Python Virtual Environment & Install Backend Dependencies
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt

# 3. Apply Database Migrations & Seed 4 Mandatory Roles + 2 Samples
cd backend
.venv/bin/alembic -c alembic.ini upgrade head
.venv/bin/flask --app run.py seed-db
cd ..

# 4. Run Unified Fullstack Server (Express :3000 + Flask :5000 + Vite Middleware)
npm run dev
```


## 3. Complete Environment Variable Reference (`backend/.env.example`)

**Table 10.1 — Backend Configuration Variables**

| Variable | Default / Example | Purpose |
| :--- | :--- | :--- |
| FLASK_ENV | development | Set to `production` on Render; enforces Neon PostgreSQL & strict CORS |
| HOST / PORT | 127.0.0.1 / 5000 | Flask bind host/port (Express listens on PORT=3000 externally) |
| SECRET_KEY | (empty -> EPHEMERAL CSPRNG) | Persistent Flask secret key (required in production via Render secret) |
| DATABASE_URL | sqlite:///./resumeiq_dev.db | Must be PostgreSQL (`postgresql+psycopg://` or `postgresql://`) in prod |
| FRONTEND_URL / CORS_ORIGINS | http://localhost:5173,... | Explicit origin allowlist; `*` wildcards are rejected in `config.py` |
| TRUST_PROXY_HEADERS | false (true on Render/server.ts) | Enables Werkzeug `ProxyFix(x_for=1, x_proto=1, x_host=1)` |
| SESSION_COOKIE_SECURE / SAMESITE | None / auto | Set `true` and `None` on cross-origin Vercel->Render HTTPS |
| MAX_UPLOAD_BYTES / OVERHEAD | 5242880 / 262144 | 5 MB upload ceiling + 256 KB multipart overhead |
| WORKSPACE_TTL_DAYS / MAX_RESUMES | 30 / 25 | Workspace expiry window and per-workspace resume cap |
| RATE_LIMIT_* | true; 20 / 15 / 20 / 20 | Sliding-window per-minute limits for session, upload, delete, export |
| ENABLE_HF_EMBEDDINGS | false | Keeps deterministic TF-IDF cosine active; avoids heavy ML downloads |
| ENABLE_DOCX_BUILDER_EXPORT | false | Builder DOCX export gated off; PDF export active via ReportLab |
| AUTO_SEED_CORE | true | Idempotently seeds 4 roles and 2 samples at boot |


## 4. Cloud Production Architecture (Vercel + Render + Neon)

![Figure 10.1 — Production Cloud vs. Local Development Deployment Architecture](../diagrams/11_deployment_architecture.png)
*Figure 10.1 — Production Cloud vs. Local Development Deployment Architecture*

- **Frontend (Vercel):** Builds `frontend/` via Vite (`npm run build`), serves SPA rewrites (`/(.*) -> /index.html`), and sets `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` via `frontend/vercel.json`. Set `VITE_API_BASE_URL` to the Render service origin.
- **Backend (Render `render.yaml`):** Executes `backend/build.sh` (`pip install -r requirements.txt && alembic upgrade head && flask --app run.py seed-db`) and starts `gunicorn "app:create_app()" --workers 1 --threads 4 --worker-class gthread --preload --bind 0.0.0.0:$PORT --timeout 120`. Note: `--workers 1` ensures the in-memory `SlidingWindowRateLimiter` maintains consistent state per instance.
- **Operations CLI:** `flask --app run.py purge-expired-workspaces` safely cascade-deletes expired workspace records.
