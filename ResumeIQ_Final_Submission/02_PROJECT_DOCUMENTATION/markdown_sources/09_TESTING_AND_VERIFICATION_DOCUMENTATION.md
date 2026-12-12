# 09. Testing & Verification Documentation
**Empirical Automated Test Results, 18-Resume Benchmark Metrics & Security Verification**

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


## 1. Verification Summary (Live Execution — 2026-12-12)

Every test suite, TypeScript compiler check, and benchmark evaluation reported in this document was executed directly against the `/app/applet` codebase on 2026-12-12 with zero mocked outcomes.

**Table 9.1 — Live Empirical Verification Ledger (109 Total Automated Tests Passing)**

| Verification Suite | Command Executed | Measured Result | Status |
| :--- | :--- | :--- | :--- |
| Backend Pytest Suite (15 files) | `backend/.venv/bin/pytest backend/tests -v` | 62 passed, 0 failed in 9.46s | VERIFIED PASS |
| Frontend Vitest Component Suite (7 files) | `npm test` (`vitest run`) | 7 files, 28 tests passed (9.21s) | VERIFIED PASS |
| Pure TypeScript Engine Unit Tests (5 files) | `npm test` (`tsx --test ...`) | 19 tests, 2 suites passed, 0 failed | VERIFIED PASS |
| TypeScript Compiler Checks (`npm run lint`) | `tsc -p frontend/tsconfig.json --noEmit && tsc -p tsconfig.server.json --noEmit` | 0 compiler errors (exit 0) | VERIFIED PASS |
| 18-Resume Ground-Truth Benchmark | `run_benchmark_evaluation()` on `corpus_18.json` | P=1.0000, R=0.9902, F1=0.9951, Cal=18/18 | VERIFIED PASS |
| Local Full-Stack Health Endpoint | `curl -sS http://127.0.0.1:3000/api/health` | HTTP 200 OK (db=ok, nlp_ready=true, hf=disabled) | VERIFIED PASS |
| External Vercel Frontend Probe | `curl -sS -I https://resume-iq-xi-two.vercel.app/` | HTTP/2 200 OK | VERIFIED PASS |
| External Render Backend Probe | `curl -sS -m 8 https://resumeiq-kcnz.onrender.com/api/health` | Timed out at 8001 ms (likely cold sleep) | [NOT VERIFIED LIVE] |


## 2. Backend Test Coverage (`backend/tests/` — 62 Tests)

**Table 9.2 — Backend Pytest Suite Inventory (Total: 62 Passed)**

| Test Module | Count | Verified Scope |
| :--- | :--- | :--- |
| test_analyses_api_and_reports.py | 3 | General audit null match, JD/custom skills persistence, PDF export, workspace isolation & DELETE |
| test_benchmark_18_resumes.py | 1 | 18-resume corpus precision >=0.96, recall >=0.96, section/error accuracy, strong vs weak separation |
| test_benchmark_accuracy.py | 3 | 12-case precision/recall F1, confidence monotonicity (clean > multi-col > corrupt), JD mandatory vs preferred |
| test_health_and_db.py | 5 | Health endpoint, removed studio endpoints, 10-table Postgres DDL, 4 seeded roles, 2 synthetic samples |
| test_hybrid_engine.py | 2 | TF-IDF fallback without HF weights, 6 tracks, 8 independent scores, 6 audit severities |
| test_phase12_qa.py | 3 | Cookie lifecycle & CSRF block, multi-column -8 ATS penalty, full E2E upload->builder->version->analyze->PDF->delete |
| test_phase13_production.py | 4 | Postgres URL normalization, CORS wildcard block, HSTS/Secure cookies, startup fails without Postgres URL in prod |
| test_resume_builder.py | 3 | Builder CRUD/PATCH/versioning, both PDF templates self-parse cleanly in PyMuPDF, optional headline persistence |
| test_resume_upload_and_parsing.py | 10 | PDF/DOCX parsing, tables/headers, two-column warnings, scanned/encrypted reject, 5 MB exact boundary, ZIP-bomb/XXE |
| test_scoring.py | 3 | Deterministic Quality/ATS math, custom JD scoring, fresher/student project depth reallocation |
| test_security_phase11.py | 8 | Security headers, hash-only tokens, cross-workspace isolation, 403 sample block, rate limit & XFF spoof guard, PII-free logs |
| test_skill_matcher.py | 5 | C/C++/C#/.NET boundaries, prose false-positive guards, synonym credit, absence disclaimer |
| test_temp_cleanup.py | 2 | TemporaryDirectory deletion verified on both parse success and exception paths |
| test_ultimate_engines.py | 4 | 21-category ATS KB validation, strict DSA disambiguation, hidden text/CGPA conflict/assistant API |
| test_workspace_auth.py | 6 | CSPRNG token validation, expiry purge cascades, resume quota (max 25) enforcement |


## 3. Frontend & Pure TypeScript Test Coverage (47 Tests)

**Table 9.3 — Frontend & TypeScript Unit Verification (28 Vitest + 19 Node = 47 Passed)**

| Test Suite | Tests | Verified Behaviors |
| :--- | :--- | :--- |
| Vitest (`frontend/src/test/*.test.tsx`) | 28 | App shell & 6 routes + reduced-motion fallback (7), Builder UI & validation, Phase 12 E2E QA (5), Results & History, Security hardening (2), Ultimate Intelligence UI, Upload & Parse preview |
| Node `tsx --test` (`motionUtils`, `resumeSheetGeometry`, `scrollChoreography`, `builderModel`, `draftStorage`) | 19 | A4 geometry bounds & material groups, 6-scene scroll choreography & mode tabs, pointer parallax clamp, reduced-motion checks, builder serialization & localStorage draft guards |


## 4. 18-Resume Ground-Truth Benchmark Evaluation (`corpus_18.json`)

Macro results measured live: Skill Precision = 1.0000 | Skill Recall = 0.9902 | Skill F1 = 0.9951 | Section Accuracy = 1.0000 | Error Precision = 1.0000 | Error Recall = 1.0000 | Track Calibration = 18/18 Passed.

**Table 9.4 — Live Measured Scores Across All 18 Benchmark Resumes**

| Case ID | Track | Tier | Tech Skills | Exp Rel. | Edu Rel. | Skill FN |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| bench_01_student_fullstack_strong | student_fresher | strong | 80 | 70 | 100 | None |
| bench_02_ai_research_track_strong | research | strong | 72 | 71 | 100 | None |
| bench_03_internship_data_analyst | internship | strong | 70 | 76 | 100 | None |
| bench_04_gpa_conflict_and_typos | student_fresher | weak | 31 | 22 | 82 | None |
| bench_05_inverted_dates_junior | junior | moderate | 55 | 83 | 90 | None |
| bench_06_career_change_cert_projects | career_change | moderate | 62 | 24 | 90 | None |
| bench_07_mid_level_missing_exp | mid | weak | 50 | 12 | 65 | None |
| bench_08_go_boundary_and_dsa_guard | student_fresher | strong | 61 | 71 | 90 | None |
| bench_09_dotnet_csharp_clean | junior | strong | 50 | 82 | 90 | None |
| bench_10_demonstrated_not_listed | student_fresher | moderate | 76 | 52 | 90 | None |
| bench_11_first_person_and_vague | internship | weak | 38 | 61 | 90 | None |
| bench_12_unlinked_handles_orphan_punct | student_fresher | weak | 40 | 32 | 90 | None |
| bench_13_cloud_security_strong | junior | strong | 53 | 78 | 90 | None |
| bench_14_r_plotly_analytics | student_fresher | moderate | 69 | 57 | 90 | None |
| bench_15_duplicate_lines_weak | junior | weak | 38 | 81 | 65 | Spring Boot |
| bench_16_mid_fullstack_strong | mid | strong | 76 | 83 | 90 | None |
| bench_17_research_ml_publications | research | strong | 58 | 70 | 100 | None |
| bench_18_weak_action_verbs_unsubstantiated | student_fresher | weak | 61 | 50 | 65 | None |
