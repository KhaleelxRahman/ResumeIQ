# 07. REST API Documentation
**Complete Live Contract Specification for All 24 Flask 3 Endpoints & Pydantic v2 DTOs**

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


## 1. API Architecture, Authentication & Error Contract

All ResumeIQ backend endpoints are served under `/api` across six Flask 3 blueprints registered in `backend/app/api/__init__.py`. Client requests pass through `frontend/src/lib/apiClient.ts` (proxied locally by `server.ts` on port 3000 to Flask on 127.0.0.1:5000, or directly to Render in split production).

![Figure 7.1 — API Communication, Cookie/Token Auth & CSRF Guard Flow](../diagrams/03_frontend_backend_communication.png)
*Figure 7.1 — API Communication, Cookie/Token Auth & CSRF Guard Flow*


### 1.1 Authentication, CSRF Protection & Rate Limiting

- **Session Issuance:** POST /api/workspaces/session generates a CSPRNG token (`secrets.token_urlsafe(32)`), sets the `resumeiq_ws_session` HttpOnly cookie plus a non-sensitive `resumeiq_ws_active` presence indicator cookie, and stores only its SHA-256 hex digest.
- **Header Fallback:** Clients may also supply `X-Workspace-Token` alongside cookie authentication. Read-only endpoints (`/api/health*`, `/api/job-roles*`, `/api/samples*`) do not require a workspace session.
- **CSRF Guard (`_enforce_cookie_csrf`):** State-mutating cookie-authenticated requests require `X-Requested-With` (or a trusted CORS `Origin`/`Referer` header).
- **Rate Limits (`rate_limit.py`):** Sliding-window per-minute limits keyed by workspace ID / token hash / remote IP: session=20/min, upload/analyze/builder/assistant=15/min, delete=20/min, export=20/min. Exceeding limits returns HTTP 429 with `Retry-After`.
- **Unified Error Envelope:** All 4xx/5xx responses serialize `{"error": {"code": "...", "message": "...", "details": {...}}}` without stack traces or internal file paths.


## 2. Complete Endpoint Inventory (24 Live Endpoints)

**Table 7.1 — Verified Live REST API Endpoints (24 Routes)**

| Method & Path | Blueprint | Auth / Rate | Purpose & Status Codes |
| :--- | :--- | :--- | :--- |
| GET /api/health/live | health | Public | Lightweight liveness probe for Render/load balancers (200) |
| GET /api/health | health | Public | DB connectivity check, taxonomy status, hf_mode, engine_version (200) |
| POST /api/workspaces/session | workspaces | Public · 20/m | Create workspace session & HttpOnly cookie (201) |
| GET /api/workspaces/session | workspaces | Cookie/Hdr | Check current active session metadata without throwing 401 (200) |
| GET /api/workspaces/current | workspaces | Auth Req | Return authenticated WorkspaceSessionStatusResponse (200 / 401) |
| DELETE /api/workspaces/current | workspaces | Auth+CSRF · 20/m | Purge workspace & cascade-delete all owned resumes/analyses (204) |
| GET /api/job-roles | roles | Public | List 4 seeded SkillOrbit target roles with mandatory/preferred counts (200) |
| GET /api/job-roles/<slug> | roles | Public | Fetch role detail and all 14 RoleSkill items (200 / 404) |
| GET /api/samples | samples | Public | List 2 curated synthetic student samples (200) |
| GET /api/samples/<sample_id> | samples | Public | Fetch read-only synthetic sample ResumeDetailDTO (200 / 400 / 404) |
| POST /api/resumes/upload | resumes | Auth+CSRF · 15/m | Upload PDF/DOCX <=5 MB; validate, parse, mask PII, cleanup temp (201) |
| GET /api/resumes | resumes | Auth Req | List workspace resumes; ?include_samples=true\|false (200) |
| GET /api/resumes/<resume_id> | resumes | Auth + Owner | Fetch resume & active or ?version_id= snapshot + version list (200 / 403 / 404) |
| POST /api/resumes/builder | resumes | Auth+CSRF · 15/m | Create new builder resume v1 from BuilderDocumentPayloadDTO (201) |
| POST /api/resumes/<id>/versions | resumes | Auth+CSRF · 15/m | Save incremented ResumeVersion v2..vN & update active_version_id (201) |
| GET /api/resumes/<id>/versions/<vid>/export | resumes | Auth · 20/m | Stream ReportLab A4 PDF (?format=pdf -> 200; docx -> 400 FORMAT_DEFERRED) |
| PATCH /api/resumes/<id>/versions/<vid> | resumes | Auth+CSRF · 15/m | Edit parsed contact/sections/title; blocks sample mutation (403) & recomputes derived fields (200) |
| DELETE /api/resumes/<id> | resumes | Auth+CSRF · 20/m | Delete workspace resume & cascade versions/analyses; blocks samples (204 / 403) |
| POST /api/resumes/<id>/versions/<vid>/analyze | analyses | Auth+CSRF · 15/m | Run deterministic scoring, role/JD match & audit; persist snapshot (201) |
| GET /api/analyses | analyses | Auth Req | List chronological AnalysisSummaryDTO items for workspace (200) |
| GET /api/analyses/<analysis_id> | analyses | Auth + Owner | Fetch complete AnalysisDetailDTO with findings, matches & recs (200 / 404) |
| POST /api/analyses/<analysis_id>/assistant | analyses | Auth+CSRF · 15/m | Ask Grounded Analysis Assistant citing DB & ATS-KB-2026.1 (200) |
| DELETE /api/analyses/<analysis_id> | analyses | Auth+CSRF · 20/m | Delete persisted analysis record owned by workspace (204) |
| GET /api/analyses/<analysis_id>/export | analyses | Auth · 20/m | Stream ReportLab analysis evaluation PDF (?format=pdf -> 200) |

> **Superseding Early OpenAPI Draft Notice**  
> An early repository draft (`docs/api/openapi-draft.yaml`) referenced provisional endpoints such as `POST /api/analyses` and `GET /api/analyses/{id}/report`. Those early draft paths do NOT exist in the live Flask runtime; the canonical implemented endpoints are `POST /api/resumes/<resume_id>/versions/<version_id>/analyze` and `GET /api/analyses/<analysis_id>/export?format=pdf`, plus the builder, version, sample, and assistant routes documented above.


## 3. Key Request & Response Payloads


### 3.1 Run Analysis Request (`RunAnalysisRequestDTO`)

```json
{
  "job_role_slug": "ai-engineer",
  "experience_track": "student_fresher",
  "job_description_title": null,
  "job_description_text": null,
  "custom_skill_requirements": null
}
```

Note: `experience_track` accepts one of `student_fresher`, `internship`, `research`, `career_change`, `junior`, or `mid`. Pydantic enforces `extra='forbid'` across all DTOs, returning HTTP 400 `VALIDATION_ERROR` on unknown keys or unsafe URLs (`javascript:`, `data:`, etc.).


### 3.2 Example Verification `curl` Flow

```bash
# 1. Health Check
curl -sS http://127.0.0.1:3000/api/health

# 2. Initialize Workspace Session (saves HttpOnly cookie jar)
curl -sS -c cookies.txt -X POST http://127.0.0.1:3000/api/workspaces/session \
  -H "X-Requested-With: XMLHttpRequest"

# 3. Upload Resume & Run AI Engineer Analysis
curl -sS -b cookies.txt -X POST http://127.0.0.1:3000/api/resumes/upload \
  -H "X-Requested-With: XMLHttpRequest" -F "file=@sample_resume.pdf"
curl -sS -b cookies.txt -X POST http://127.0.0.1:3000/api/resumes/<RESUME_ID>/versions/<VER_ID>/analyze \
  -H "Content-Type: application/json" -H "X-Requested-With: XMLHttpRequest" \
  -d '{"job_role_slug":"ai-engineer","experience_track":"student_fresher"}'
```
