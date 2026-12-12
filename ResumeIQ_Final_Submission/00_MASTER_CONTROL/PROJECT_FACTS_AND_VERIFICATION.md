# ResumeIQ — Project Facts and Verification Ledger

**Verification Date (UTC):** 2026-12-12  
**Verification Method:** Direct inspection of files in `/app/applet`, `git ls-remote`, `curl` endpoint probes, `backend/.venv` import probes, `ffprobe`, and `ffmpeg` decode.

---

## 1. Official Academic & Identity Facts (User-Supplied Specification)

| Field | Value | Verification Basis |
| :--- | :--- | :--- |
| Project Title | ResumeIQ — Smart Resume Analyzer with AI-Based Feedback | User Master Prompt + project specs |
| Brand Identity | ResumeIQ — Beyond the Resume | Verified in `frontend/` UI title & copy |
| Program | SkillOrbit AI Capstone | User Master Prompt |
| Student | Mohammed / Md. Khaleel Ur Rahman | User Master Prompt |
| Roll Number | `160925748042` | User Master Prompt |
| Institution | Lords Institute of Engineering and Technology | User Master Prompt |
| Degree & Specialization | B.E. Computer Science and Engineering (AI & ML) | User Master Prompt |
| Academic Year | 2026–2027 | User Master Prompt |
| Mentor | No Mentor Assigned | User Master Prompt |
| Submission Deadline | 28 December 2026 | User Master Prompt |

---

## 2. Technical Architecture Verification Matrix

| Component | Reference Claim | Status | Empirical Evidence Observed |
| :--- | :--- | :--- | :--- |
| Frontend Framework | React 18, Vite, TypeScript | **Verified** | `package.json`: `react ^18.3.1`, `vite ^8.4.0`, `typescript ^5.7.2` |
| 3D & Motion Libraries | Three.js, R3F, GSAP, Lenis, Framer Motion | **Verified** | `package.json`: `three ^0.170.0`, `@react-three/fiber ^8.17.10`, `gsap ^3.15.1`, `lenis ^1.3.29`, `framer-motion ^11.15.0` |
| Backend Framework | Python, Flask 3, SQLAlchemy 2, Alembic | **Verified** | `backend/requirements.txt` + `backend/.venv` imports (`flask`, `sqlalchemy`, `alembic`, `pydantic` all `OK`) |
| Document Processing | PyMuPDF, python-docx, ReportLab | **Verified** | `backend/.venv` imports (`fitz`/`pymupdf`, `docx`, `reportlab` all `OK`); exporters in `backend/app/reports/` |
| Production Database | Neon PostgreSQL | **Partially Verified (Config)** | `psycopg[binary]>=3.2,<4.0` in `requirements.txt`; `DATABASE_URL` configured via env (`render.yaml`); actual live Neon DB connection string is external/secret and **not directly verified** |
| Dev/Test Database | SQLite | **Verified** | `backend/resumeiq_dev.db` present; `/api/health` returns `"db":"ok"` |
| GitHub Repository | `https://github.com/KhaleelxRahman/ResumeIQ` (`main`) | **Verified Accessible (Remote)** | `git ls-remote https://github.com/KhaleelxRahman/ResumeIQ.git HEAD` returned commit `857f5c9013061cc1da3f568da0b1c954e22ce6f9`; local `.git/` directory is absent in `/app/applet` |
| Frontend Deployment | `https://resume-iq-xi-two.vercel.app/` | **Verified Accessible** | `curl -sS -I` returned `HTTP/2 200` |
| Backend Deployment | `https://resumeiq-kcnz.onrender.com/` | **Unverified / Timed Out** | `curl -sS -m 8 https://resumeiq-kcnz.onrender.com/api/health` timed out after `8001 ms` (likely Render cold sleep or unreachable within 8 s) |
| Local Runtime App | `http://127.0.0.1:3000` + `:5000` | **Verified Running** | `/api/health` returned `{"db":"ok","engine_version":"1.0.0-deterministic","hf_mode":"disabled","nlp_ready":true,"status":"ok","version":"0.6.0-phase6"}` |
| AI / NLP Implementation | TF-IDF, Regex, HF embeddings disabled | **Verified (Deterministic Only)** | `backend/app/nlp/hybrid_semantic.py` uses `deterministic-tfidf-cosine-v1` (`compute_lexical_semantic_similarity`) and `deterministic_tfidf_cosine_fallback`; `render.yaml` sets `ENABLE_HF_EMBEDDINGS="false"`; `/api/health` reports `"hf_mode":"disabled"` |
| spaCy / NLTK Libraries | Optional NLP libraries | **Not Installed in Runtime** | `spacy` and `nltk` are **not** in `backend/requirements.txt` and fail import in `backend/.venv`. They appear only as candidate skill entries inside `backend/app/data/skill_aliases.json` and `roles_seed.json`. Never claim active spaCy/NLTK execution in code. |
| LLM / Generative AI | Active LLM, deep learning, generative AI | **Verified Absent** | Zero active LLM API calls, generative pipelines, or deep learning inference executed in runtime scoring (`engine_version: 1.0.0-deterministic`). |
| Existing Demo MP4 | `ResumeIQ_Final_Demo.mp4` | **Verified Valid & Intact** | `64,671,712` bytes, SHA-256 `34606dbbf5de3d4336fce5856e080da6a0a1eec629a25843a2845d6f5cf635b1`, `1920x1080` H.264 30fps, AAC 48kHz stereo, `ffmpeg` decode exit `0`. |

---

## 3. Accuracy & Claims Guardrails for Prompts 2–8

1. Describe the analysis engine accurately as **deterministic NLP**, **lexical TF-IDF cosine similarity (`deterministic-tfidf-cosine-v1`)**, **weighted skill taxonomy & synonym matching**, and **rule-based ATS rubric auditing** (`ResumeIQ-Hybrid-2.1`, `hf_mode: disabled`).
2. Do **not** claim active LLM integration, OpenAI/Gemini runtime scoring, generative AI bullet rewriting, or active runtime `spaCy`/`NLTK` model inference.
3. Describe Neon PostgreSQL as the **intended production PostgreSQL target** (`psycopg` + Alembic migrations) alongside SQLite for development/testing, without claiming access to private production credentials.
4. Distinguish clearly between verified local workspace checks and the timed-out external Render health probe (`https://resumeiq-kcnz.onrender.com/api/health`).
