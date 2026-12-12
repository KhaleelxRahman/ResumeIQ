# ResumeIQ — Master Project Inventory

**Audit Timestamp (UTC):** 2026-12-12  
**Workspace Root:** `/app/applet`  
**Project:** ResumeIQ — Smart Resume Analyzer with AI-Based Feedback (`ResumeIQ — Beyond the Resume`)  
**Submission Target:** SkillOrbit AI Capstone Project (Deadline: 28 December 2026)

---

## 1. Storage & Host Environment

| Metric | Measured Value |
| :--- | :--- |
| Host Kernel / Architecture | `Linux localhost 4.19.0-gvisor #1 SMP x86_64 GNU/Linux` (Cloud Run container) |
| Workspace Root (`/app/applet`) Disk | `252G` total, `751M` used, `252G` available (`1%` used) |
| Scratch Space (`/tmp`) Disk | `252G` total, `573M` used, `252G` available (`1%` used) |
| Local Git Metadata (`.git/`) | **Not present** in `/app/applet` (files exist directly; remote verified separately) |

---

## 2. Existing Workspace Directories & Key Files

| Path | Category | Count / Size | Notes |
| :--- | :--- | :--- | :--- |
| `frontend/` | Source Code (React/Vite/TS) | 88 files | Pages, features (`builder/`, `studio/`), `three/` 3D hero, `test/` (8 test files) |
| `backend/` | Source Code (Flask/SQLAlchemy) | 79 files | `app/` (`api/`, `nlp/`, `parsers/`, `reports/`, `services/`, `benchmarks/`), `alembic/` (6 migrations), `tests/` (15 test files), `resumeiq_dev.db` |
| `server.ts` | Dev/Prod Node Proxy Entry | 14,575 bytes | Express server on `:3000`, spawns Flask on `:5000`, mounts Vite middlewares in dev |
| `package.json`, `vite.config.ts`, `tsconfig.server.json` | Frontend/Server Config | 3 files | Scripts (`dev`, `build`, `start`, `lint`, `test`) and dependencies |
| `render.yaml`, `.env.example`, `build.sh`, `pytest.ini`, `.python-version` | Deployment & Build Config | 5 files | Render production config (`gunicorn`, `ENABLE_HF_EMBEDDINGS=false`) |
| `docs/` | Existing Docs | 10 files | Includes `FINAL_PROJECT_DOCUMENTATION.md` (`82,045` bytes), `DEPLOYMENT_GUIDE.md`, `api/`, `design/` |
| `markdown/` | Reference Specs & Audits | 76 files | Architecture, API, Database, TRD, PRD, Testing, Workflows, Phase docs |
| `INTEGRATION_AUDIT/` | Prior Audit Records | 45 files | Historical phase integration checks |
| `PHASE_0_AUDIT_REPORT.md` – `PHASE_6_REPORT.md`, `README.md`, `walkthrough.md`, `SOURCE_CODE_INVENTORY.md`, `PRE_FRONTEND_REDESIGN_CLEANUP_REPORT.md` | Root Reports & Guides | 11 files | Pre-existing project documentation and verification logs |
| `scripts/generate_synthetic_samples.py` | Utility Script | 8,694 bytes | Synthetic resume generator for testing/demo |
| `public/__demo_dl/` | Temporary Delivery Folder | 2 files (`64.67 MB`) | Isolated temporary chunked downloader (`index.html` + `ResumeIQ_Final_Demo.mp4`) awaiting user confirmation before removal |
| `ResumeIQ_Final_Submission/01_Demo_Video/` | Prior Phase 1 Output | 2 files | `ResumeIQ_Final_Demo.mp4` (`64,671,712` bytes) + `ResumeIQ_Video_Verification_Report.md` (`14,032` bytes) |
| `ResumeIQ_Final_Submission/01_DEMO_VIDEO/` | Standard Folder Structure | 1 hardlink | `ResumeIQ_Final_Demo.mp4` (hardlinked to inode `20572`, identical `64,671,712` bytes / SHA-256, zero extra space) |
| `ResumeIQ_Final_Submission/00_MASTER_CONTROL/` | Master Control Structure | 6 files | Control, inventory, verification, plan, tracker, checklist, changelog |
| `ResumeIQ_Final_Submission/02_PROJECT_DOCUMENTATION/` through `07_FINAL_VERIFICATION/` | Pending Submission Folders | Empty (awaiting Prompts 2–8) | No empty placeholder files created |

---

## 3. Original Video Asset Inventory

- **File Name:** `ResumeIQ_Final_Demo.mp4`
- **Canonical Locations (Hardlinked Inode `20572`):**
  - `ResumeIQ_Final_Submission/01_DEMO_VIDEO/ResumeIQ_Final_Demo.mp4`
  - `ResumeIQ_Final_Submission/01_Demo_Video/ResumeIQ_Final_Demo.mp4`
- **Exact Byte Size:** `64,671,712` bytes (`64.67 MB` decimal / `61.68 MiB`)
- **SHA-256:** `34606dbbf5de3d4336fce5856e080da6a0a1eec629a25843a2845d6f5cf635b1`
- **Streams (`ffprobe`):**
  - Video (`#0`): `h264`, `1920x1080`, `30/1` CFR
  - Audio (`#1`): `aac`, `48000 Hz`, `2` channels (stereo)
  - Subtitle (`#2`): `mov_text`
  - Chapter Data (`#3`): `bin_data` (9 chapters)
- **Container Duration / Bitrate:** `360.133 s` (`06:00.13`) at `1,436,618 bps`
- **Full Decode (`ffmpeg -v error -f null -`):** Exit code `0` (`0` errors)

---

## 4. Available Toolchain & Limitations

### Available Tools
- **Runtimes & Build:** `node`, `npm`, `npx`, `python3`, `backend/.venv/bin/python`, `git`, `curl`
- **Video / Audio:** `ffmpeg`, `ffprobe`, `gs` (Ghostscript)
- **Browser Automation:** `playwright-cli` (`HeadlessChrome` with CDP)
- **Python Libraries (`backend/.venv`):** `flask`, `sqlalchemy`, `alembic`, `pydantic`, `pymupdf` (`fitz`), `python-docx` (`docx`), `reportlab`, `Pillow` (`PIL`), `pytest`
- **Node Libraries (`node_modules`):** React `18.3.1`, Vite `8.4.0`, TypeScript `5.7.2`, Three.js `0.170.0`, `@react-three/fiber` `8.17.10`, `framer-motion` `11.15.0`, `gsap` `3.15.1`, `lenis` `1.3.29`, `vitest` `5.1.2`

### Missing Tools & Practical Limitations
- **Missing CLI Tools:** `pandoc`, `soffice`/`libreoffice`, `pdftoppm` are **not installed**.
- **Missing Python Packages in `backend/.venv`:** `spacy`, `nltk`, `scikit-learn` (`sklearn`), `python-pptx` (`pptx`), `matplotlib` are **not installed** in `backend/.venv`.
- **Impact on Future Phases:**
  - **Prompt 3 (Presentation):** Generating a native `.pptx` will require installing `python-pptx` (or Node `pptxgenjs`) or rendering slides cleanly when authorized; **LibreOffice** is unavailable for `.pptx -> .pdf` conversion, so slide previews/PDF exports will need programmatic rendering (e.g., Chromium/Playwright or ReportLab/PyMuPDF) unless packages are installed.
  - **Prompt 4 (PDF Exports):** High-precision PDF generation is natively supported via `reportlab` and headless Chromium (`playwright-cli` `page.pdf`), and PDF rendering/QA is supported via `pymupdf` (`fitz`) and `gs`.
  - **Cloud Run Proxy Cap:** External HTTPS downloads on `ais-dev-*.run.app` enforce a `32 MiB` HTTP/1.1 response limit.
