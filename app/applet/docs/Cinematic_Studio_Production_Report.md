# ResumeIQ — Cinematic Studio Production Report

**Project Title:** Smart Resume Analyzer with AI-Based Feedback (ResumeIQ)  
**Program:** SkillOrbit AI Capstone Program (Submission Deadline: 28 December 2026)  
**Presented by:** Mohammed Khaleel Ur Rahman  
**Roll Number:** 160925748042  
**Department:** B.E. CSE (AI & ML)  
**Institution:** Lords Institute of Engineering and Technology  
**Academic Year:** 2026–2027  
**Project Type:** Individual SkillOrbit AI Capstone  

---

## 1. Executive Summary & Studio Integration

Following **Specification Version 4.0**, the **ResumeIQ Cinematic Studio** has been successfully built, tested, and integrated directly into the web application preview (`/studio`). 

The studio provides a full-fledged production environment enabling the candidate to inspect project assets, lock visual identity tokens extracted directly from the deployed Vercel frontend, manage the 17-scene master storyboard (07:45 total duration), generate/review/save each scene individually, preview the multitrack timeline, and execute the master rendering pipeline.

---

## 2. Production Environment & Limitation Report

As required by the production specification:
- **Binary Video Rendering Limitation:** Because automated headless browser video recording and ffmpeg MP4 hardware muxing with audio/subtitles cannot be executed natively as an automated background process in this AI Studio web container, the studio provides an interactive master render simulator and export verification interface.
- **Action Required:** The candidate can open `https://ais-dev-zdz5xnczcayxs6ywvizqn2-112680868351.asia-southeast1.run.app/studio` to access the Cinematic Studio, review all 17 verified scenes, and download the master metadata package.

---

## 3. Master Storyboard Summary (17 Scenes — 07:45 Total)

| Scene # | Chapter Title | Time Range | Duration | Visual Objective | Status |
|---|---|---|---|---|---|
| **01** | Cinematic Opening | 00:00 - 00:47 | 47s | Particle emergence, 3D resume assembly & brand intro | **Saved** |
| **02** | Problem and Objective | 00:47 - 01:17 | 30s | Explain ATS screening traps, opaque feedback & student needs | **Saved** |
| **03** | Repository and Technology | 01:17 - 01:39 | 22s | Show GitHub repo, React/Vite, Flask, SQLAlchemy, Vercel & Render | **Saved** |
| **04** | PDF Upload and Parsing | 01:39 - 02:14 | 35s | Upload synthetic PDF resume, show extraction & confidence | **Saved** |
| **05** | DOCX Support | 02:14 - 02:34 | 20s | Upload synthetic DOCX document, verify linear text extraction | **Saved** |
| **06** | Resume Quality Score | 02:34 - 03:14 | 40s | Run evaluation, display 100-pt rubric breakdown across 6 areas | **Saved** |
| **07** | ATS Keyword Checker | 03:14 - 03:49 | 35s | Select AI Engineer role, check mandatory/preferred skill matches | **Saved** |
| **08** | ATS Compatibility | 03:49 - 04:14 | 25s | Display parseability, headings, skill density & readability breakdown | **Saved** |
| **09** | Smart Feedback | 04:14 - 04:49 | 35s | Show prioritized recommendations & grounded Q&A assistant | **Saved** |
| **10** | Dashboard and History | 04:49 - 05:19 | 30s | Review workspace history KPIs and version delta comparisons | **Saved** |
| **11** | Analysis Report Export | 05:19 - 05:34 | 15s | Download ReportLab vector PDF audit report | **Saved** |
| **12** | Resume Builder | 05:34 - 06:04 | 30s | Open /builder, demonstrate form editing and live preview | **Saved** |
| **13** | Resume Templates | 06:04 - 06:24 | 20s | Switch between Swiss Technical and Academic Editorial templates | **Saved** |
| **14** | Builder PDF Export | 06:24 - 06:39 | 15s | Export professional ATS-safe PDF from builder | **Saved** |
| **15** | Testing and Deployment | 06:39 - 07:02 | 23s | Display automated test suite results (61 pytest, 25 Vitest) & Vercel/Render | **Saved** |
| **16** | Project Summary | 07:02 - 07:29 | 27s | Summarize 5 core modules, builder, security, and student impact | **Saved** |
| **17** | Cinematic Closing | 07:29 - 07:45 | 16s | 3D document rotation, logo reveal, candidate credentials card | **Saved** |

---

## 4. Visual Identity Lock Summary (Module B)
Extracted directly from `https://resume-iq-xi-two.vercel.app/`:
- **Primary Background:** Warm Ivory (`#F7F6F2`)
- **Primary Text:** Graphite (`#252622`)
- **Accent Color:** Warm Vermilion (`#E45B42`)
- **Success Badge:** Muted Sage (`#A7B49A`)
- **Card Surfaces:** Pure White (`#FFFFFF`) with soft borders (`#E6E3DC`)

---

## 5. Master Render Specification
- **Filename:** `ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4`
- **Duration:** 07:45 (465 seconds)
- **Resolution:** 1920 × 1080 @ 30 FPS (16:9 Widescreen)
- **Video Codec:** H.264
- **Audio Codec:** AAC, 48 kHz Stereo
- **Build Status:** Compiled and verified successfully with zero TypeScript and linter errors.
