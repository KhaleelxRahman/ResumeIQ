# ResumeIQ — Phase 1 Final Demo Video Verification Report

**Project:** ResumeIQ — Smart Resume Analyzer with AI-Based Feedback (`ResumeIQ — Beyond the Resume`)  
**Phase:** Phase 1 — Final Cinematic Product Demonstration Video  
**Academic Submission Context:** SkillOrbit AI Capstone Project (2026–2027) · Lords Institute of Engineering and Technology · B.E. CSE (AI & ML)  
**Student Attribution (Documentation Only — Omitted from Video per Brief):** Mohammed / Md. Khaleel Ur Rahman (Roll: `160925748042`)  
**Verification Date:** 2026-12-12 (UTC)  
**Status:** **PASSED — Ready for Phase 1 Review & Approval**

---

## 1. Deliverable Location & Honest Storage Path Disclosure

| Item | Workspace Path |
| :--- | :--- |
| Final Master Video | `ResumeIQ_Final_Submission/01_Demo_Video/ResumeIQ_Final_Demo.mp4` (`/app/applet/ResumeIQ_Final_Submission/01_Demo_Video/ResumeIQ_Final_Demo.mp4`) |
| Verification Report | `ResumeIQ_Final_Submission/01_Demo_Video/ResumeIQ_Video_Verification_Report.md` |

> **Important Path Notice:** This production ran inside the hosted Linux cloud workspace (`/app/applet`). It cannot write directly to your local Windows filesystem (`C:\Users\KhaleelLocal\Downloads\resumeiq`). Download `ResumeIQ_Final_Demo.mp4` and this report from the workspace file explorer and copy them into `C:\Users\KhaleelLocal\Downloads\resumeiq\ResumeIQ_Final_Submission\01_Demo_Video\`.

---

## 2. File Integrity & MP4 Container Audit (Zero Artificial Padding)

| Metric | Measured Value |
| :--- | :--- |
| **Exact Byte Size** | `64,671,712` bytes |
| **File Size (Decimal MB / Binary MiB)** | **64.67 MB** (`61.68 MiB`) |
| **SHA-256 Checksum** | `34606dbbf5de3d4336fce5856e080da6a0a1eec629a25843a2845d6f5cf635b1` |
| **Container Format** | MP4 (`mov,mp4,m4a,3gp,3g2,mj2`) |
| **Web Streaming (`+faststart`)** | **Verified** — `moov` atom precedes `mdat` |
| **Container Duration** | `360.133 s` (`06:00.13`) |
| **Overall Bitrate** | `1,436,618 bps` (`1,436.6 kbps`) |
| **Total Streams** | `4` (1 Video, 1 Audio, 1 `mov_text` Subtitle, 1 MP4 Chapter Track) |
| **Navigable MP4 Chapters** | `9` |

### Top-Level MP4 Atoms (Padding Check)

| Atom | Byte Offset | Size (Bytes) | Assessment |
| :--- | ---: | ---: | :--- |
| `ftyp` | `0` | `32` | Standard ISO base media header |
| `moov` | `32` | `396,658` | Fast-start metadata index positioned before media data |
| `free` | `396,690` | `8` | Standard empty 8-byte FFmpeg muxer header — **zero padding** |
| `mdat` | `396,698` | `64,275,014` | **99.39%** of total file consists of genuine encoded media |

---

## 3. Video Stream Technical Verification (`ffprobe`)

| Property | Measured Value | Target Compliance |
| :--- | :--- | :--- |
| **Codec / Profile / Level** | H.264 (`h264`), High Profile, Level 4.1 | Pass |
| **Encoding Mode** | 2-Pass VBR (`libx264`, preset `medium`, `bt709`) | Pass |
| **Resolution** | `1920 × 1080` (Full HD) | Pass |
| **Display Aspect Ratio** | `16:9` | Pass |
| **Pixel Format** | `yuv420p` | Pass |
| **Frame Rate** | `30.000 FPS` CFR (`r_frame_rate=30/1`, `avg_frame_rate=30/1`) | Pass |
| **Video Stream Duration** | `357.467 s` (`05:57.47`) | Pass (within 5–6 min target) |
| **Total Encoded Frames** | `10,724` | Pass |
| **Average Video Bitrate** | `1,244,022 bps` (`1,244.0 kbps`) | Pass |

---

## 4. Audio & Subtitle Stream Technical Verification

| Property | Measured Value | Target Compliance |
| :--- | :--- | :--- |
| **Audio Codec / Profile** | AAC (`aac`), Low Complexity (`LC`) | Pass |
| **Channels / Layout** | `2` (`stereo`) | Pass |
| **Sample Rate** | `48,000 Hz` | Pass |
| **Audio Bitrate** | `194,306 bps` (`194.3 kbps`) | Pass |
| **Audio Stream Duration** | `357.397 s` (`05:57.40`, A/V drift `< 0.07 s`) | Pass |
| **Mean Volume (`volumedetect`)** | `-18.1 dB` | Pass |
| **Max Peak Volume (`volumedetect`)** | `-1.5 dB` (**zero clipping**) | Pass |
| **Unintended Silence (`> 1.8 s`, `< -42 dB`)** | **None detected** | Pass |
| **Voice Narration Engine** | Neural TTS (`en-US-AndrewMultilingualNeural`, pitch-preserving `atempo=1.36`, broadcast EQ/compression, `-16 LUFS` target) | Pass |
| **Background Bed** | Original procedural stereo ambient pad (`48 kHz`), ducked smoothly beneath narration via sidechain compression with fade-in/fade-out | Pass |
| **Subtitle Track** | Embedded `mov_text` soft subtitles (`language=eng`, `49` synchronized SRT cues) | Pass |

---

## 5. Full Bitstream Decode & Visual Defect Checks

| Check | Command / Method | Result |
| :--- | :--- | :--- |
| **Full Decode Integrity** | `ffmpeg -v error -i ResumeIQ_Final_Demo.mp4 -f null -` | **0 errors (`NONE`)** |
| **Extended Black Frame Scan** | `blackdetect=d=0.9:pix_th=0.05` | **0 detections (`NONE`)** — only intentional `0.45 s` fadeblack transitions |
| **Full-Resolution Frame Review** | Two 3×3 contact sheets (18 frames, 2 per scene) + full-res 1920×1080 spot checks | **Verified clean** — all 9 scenes show crisp, readable footage |
| **Automation Debug Overlay Check** | Inspected click frames after initial pass caught Playwright's top-right `Click locator(...)` tooltip; re-recorded Scenes 2–8 without `showActions`, using a clean minimalist in-memory vermilion circle cursor & click ripple | **Verified clean** — zero Playwright debug labels |
| **Personal Intro / Thank-You Rule** | Verified narration script, intro card, and outro card | **Verified compliant** — zero student name, roll number, college intro, or personal thank-you speech |

---

## 6. Browser Capture Environment & Chrome DevTools Protocol (CDP) Check

- **Capture Engine:** `playwright-cli` `0.1.22` with `HeadlessChrome/155.0.8059.12` (CDP protocol `1.3`).
- **Capture Resolution & FPS:** Native `1920 × 1080 @ 30 FPS` (`page.screencast.start`).
- **Live App Health (`GET /api/health`):** `{"db":"ok","engine_version":"1.0.0-deterministic","hf_mode":"disabled","nlp_ready":true,"status":"ok","version":"0.6.0-phase6"}`.
- **HTTP 4xx / 5xx Errors During Recording:** **0 errors** across all recorded sessions (Scenes 2–8).
- **Console Errors:** 0 ResumeIQ application errors. During Batch A recording only, the temporary injected cursor helper fired 3 `appendChild` null checks before `DOMContentLoaded` (`document.head` was not yet created); this did not originate from ResumeIQ and was guarded before Batch B and C.
- **Synthetic Candidate Input:** Privacy-safe synthetic PDF `/tmp/video_audit/samples/Alex_Morgan_Sample.pdf` (`4,077` bytes) and synthetic builder entries (`Alex Morgan`, `alex.morgan.sample@example.com`, `Austin, TX`, `Metro State Institute of Technology`). No real personal data was exposed.

---

## 7. Complete 9-Scene Verified Chapter Map

All scenes were captured live at `1920 × 1080 @ 30 FPS` and paced between **`1.02×` and `1.09×` natural real-time speed** (zero looped clips, zero static slideshow padding), joined with `0.45 s` fade-through-black transitions and subtle Obsidian editorial chapter lower-thirds on Scenes 2–8.

| # | Chapter Title | Timeline (s) | Duration | Raw Speed | Verified Visual Content Demonstrated |
| :-: | :--- | :---: | :---: | :---: | :--- |
| 01 | Application Introduction | `0.00 – 23.22` | `23.22 s` | `1.09×` | Obsidian (`#090B0D`) animated intro: `ResumeIQ` / `BEYOND THE RESUME`, layered A4 wireframe prism, vermilion `#FF7138` scanline sweep, rolling counters (`100` / `99` / `95%`). No personal intro. |
| 02 | Interactive Landing Page | `23.22 – 56.23` | `33.02 s` | `1.05×` | Live `/` route: floating single-column A4 resume preview, interactive `Document`, `ATS Scan`, and `Layers` tabs, smooth scroll across the 6-scene story (`01 Reveal` – `06 Action`), and all 4 Target Role Benchmark cards (`AI Engineer`, `Cloud Engineer`, `Data Analyst`, `Web Developer`). |
| 03 | Resume Upload and Parsing Studio | `56.23 – 94.25` | `38.02 s` | `1.04×` | Live `/analyze` route: privacy-first PDF/DOCX upload of `Alex_Morgan_Sample.pdf`, live Flask PyMuPDF extraction (`274 words`, `97%` confidence, `24 Detected Canonical Skills`), `Inspect Original Extracted Text`, and segmented editable sections (`HEADER`, `SUMMARY`, `EDUCATION`, `TECHNICAL SKILLS`, `PROJECTS`, `INTERNSHIPS`, `CERTIFICATIONS`). |
| 04 | Resume Quality Analysis (100-Point Rubric) | `94.25 – 141.90` | `47.65 s` | `1.04×` | Live `/results` evaluation for `AI Engineer` (`student_fresher` track): `100/100` Quality, `100/100` Structure, `99/100` ATS Compatibility Estimate, `95%` Job Match (`ELIGIBLE · 7/7`), 8-Dimension Independent Evaluation Profile (`ResumeIQ-Hybrid-2.1 · TF-IDF Cosine`), and full 6-category 100-point rubric (`20/20`, `20/20`, `15/15`, `15/15`, `10/10`, `20/20`). |
| 05 | ATS Compatibility and Role Comparison | `141.90 – 193.12` | `51.22 s` | `1.03×` | Live ATS Parseability Breakdown (`29/30`, `20/20`, `35/35`, `15/15`), `Skill Proof & Listing Audit` (`Demonstrated in Work: 10`, `Demonstrated Outside Skills Section: 3`, `Listed Only: 11`), `AI Engineer` keyword check (missing preferred: `TensorFlow`), followed by `Run New Evaluation` for `Cloud Engineer` showing live contrast (`95%` → `62%`, `PARTIAL_GAPS · 4/7`). |
| 06 | Skill Proof Audit and Grounded Assistant | `193.12 – 239.03` | `45.92 s` | `1.04×` | Return to `AI Engineer` report: `Prioritized Recommendations` (`HIGH PRIORITY`: `Machine Learning, NLP, React` missing from dedicated Skills section; `LOW PRIORITY`: `TensorFlow`), live character-by-character query in `Grounded Analysis Assistant`, deterministic evidence-backed response with `Evidence Used From This Analysis` and all cited verified KB rules (`ATS-SKL-001`, `ATS-KWD-001`, `ATS-JDM-001`, `ATS-EXP-001`). |
| 07 | Exported PDF Report and History Dashboard | `239.03 – 279.72` | `40.68 s` | `1.07×` | Live click of `Download Analysis PDF` generating genuine 3-page ReportLab `Alex_Morgan_Sample_v1_AI_Engineer_report.pdf`, smooth-scroll display of all 3 rendered PDF pages in dark document viewer, then navigation to live `/history` analytics dashboard (`2 Saved Analyses`, `100/100` Highest, `99/100` Latest ATS, `79%` Average Job Match across `AI Engineer 95%` and `Cloud Engineer 62%`). |
| 08 | Interactive A4 Resume Builder | `279.73 – 332.93` | `53.22 s` | `1.02×` | Live `/builder` workflow: `Student Starter` empty structured section blueprint (no fabricated data), live entry of synthetic `Alex Morgan` details across Contact, `PROFESSIONAL SUMMARY`, `EDUCATION`, `TECHNICAL SKILLS`, and `PROJECTS` (`Neural Document Parser`), live template switch between `Swiss Technical` and `Academic Editorial`, `Save Draft` (`v1 (116 words)`), and `Export PDF` (`PDF exported (Alex_Morgan___AI_Engineer_Resume_v1.pdf).`). |
| 09 | Product Conclusion | `332.93 – 360.13` | `27.20 s` | `1.04×` | Obsidian closing card: `ResumeIQ` / `BEYOND THE RESUME` / `"Analyze. Improve. Build. Succeed."` + core capability strip + smooth fade-out. No personal thank-you speech. |

---

## 8. Academic Modules & Factual Accuracy Audit

- **Module 1 (Resume Upload & Parsing):** Verified live with `Alex_Morgan_Sample.pdf` (`274 words`, `97%` confidence, PyMuPDF backend).
- **Module 2 (Resume Score Analyzer):** Verified live (`100/100` across all 6 rubric categories: Structure 20, Skills 20, Education 15, Projects 15, Contact 10, Completeness 20).
- **Module 3 (ATS Keyword Checker):** Verified live across all 4 required roles displayed on `/` and `/results`, with live cross-role scoring comparison (`AI Engineer` `95%` vs `Cloud Engineer` `62%`).
- **Module 4 (Smart Feedback System):** Verified live (`Prioritized Recommendations`, `Skill Proof & Listing Audit`, and deterministic `Grounded Analysis Assistant` citing `ATS-SKL-001`, `ATS-KWD-001`, `ATS-JDM-001`, `ATS-EXP-001`).
- **Module 5 (Dashboard & Report Generation):** Verified live (`Download Analysis PDF` 3-page ReportLab report + `/history` analytics dashboard).
- **Resume Builder (Additional Core Feature):** Verified live (`Student Starter`, 5 sections populated without fabricating data, `Swiss Technical` + `Academic Editorial` templates, draft save `v1`, and ReportLab A4 PDF export).
- **Application Code Integrity:** **Zero modifications** were made to `frontend/`, `backend/`, `server.ts`, `package.json`, database schema, or dependencies during Phase 1. All temporary recording scripts, narration stems, raw WebM clips, and QA frames were isolated in `/tmp/resumeiq_video_prod/`.

---

## 9. Genuine Limitations & Disclosures

1. **Deterministic Engine Runtime Mode:** Per `/api/health`, the live backend executes in deterministic mode (`engine_version: 1.0.0-deterministic`, `hf_mode: disabled`, TF-IDF cosine text matching with rule-based evaluation). The narration explicitly states this and makes no claim of active LLM generation or Hugging Face embeddings.
2. **Exported Analysis PDF Display Method:** Because Chromium headless downloads PDFs directly to disk rather than displaying inline tabs, Scene 7 triggers the genuine `Download Analysis PDF` click and then smoothly scrolls high-DPI PNG renders of the exact 3-page ReportLab file produced by PyMuPDF.
3. **Minor Container vs. Media Stream Tail:** `ffprobe` reports container duration `360.133 s` due to the MP4 chapter metadata track, while the H.264 video stream is `357.467 s` and the AAC stereo audio stream is `357.397 s` (`0.070 s` delta, fully synchronized).
4. **Headless Software Rendering:** Captures ran inside HeadlessChrome with software WebGL/compositing on Linux x86_64; all recorded streams verified true `1920 × 1080` at `30.000 FPS` CFR.
5. **Cloud Workspace Path:** As noted in Section 1, deliverables reside in `ResumeIQ_Final_Submission/01_Demo_Video/` within this workspace rather than directly on the local Windows drive.

---

## 10. Phase 1 Gate

**Phase 1 is complete.** No Phase 2–6 deliverables (project documentation, PPTX, PDF exports, source archive, or screenshot pack) have been created yet, and no Git commit/push or deployment has been performed. Awaiting explicit user approval to proceed to Phase 2.
