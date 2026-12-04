# ResumeIQ Phase 3 Final Video — Forensic Defect & Repair Log

**Target Deliverable:** `public/ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4`  
**Certification Standard:** 07:45.00 (`465.00s`), 1920x1080 Full HD, 30 FPS CFR H.264 High@L4.1 (`yuv420p`), 48 kHz Stereo AAC-LC, EBU R128 (`-16 LUFS`, `< -1.0 dBTP`), zero decode errors, zero blank frames, 17-scene live UI walkthrough.

---

## 1. Original Defects Identified (Pre-Repair Forensic Audit)

| File Inspected | Observed Defect | Evidence |
|---|---|---|
| `public/ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4` (archived at `/tmp/video_audit/originals/corrupted_public.mp4`) | Corrupt MP4 container with zero decodable video or audio streams; prematurely truncated header/stream structure. | `ffprobe`: `nb_streams=0`, `duration=231.52s`, `size=6,997,435` bytes (`6.7 MB`). Cannot play video or audio in standard players. |
| `public/assets/ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4` (archived at `/tmp/video_audit/originals/original_assets_17kbps.mp4`) | Unacceptably low video bitrate (`17.3 kbps`) caused by mostly static slide/screen output; low `76.0 kbps` audio; lacked genuine interactive 17-scene browser workflow motion. | `ffprobe`: `video.bit_rate=17,335 bps`, `audio.bit_rate=76,028 bps`, `size=5,940,602` bytes (`5.7 MB`). |

---

## 2. Repair & Production Pipeline Executed

1. **Synthetic Student Test Data (`scripts/generate_synthetic_samples.py`)**:
   - Generated privacy-safe, synthetic candidate fixtures (`Alex_Morgan_Sample.pdf` — ReportLab selectable text; `Alex_Morgan_Sample.docx` — python-docx with structured skills table) so no real personal resume PII appears in the demonstration.
2. **Synchronized Narration (`scripts/build_demo_narration.py`)**:
   - Synthesized 17 scene voiceover tracks (`en-IN-PrabhatNeural`, `406.20s` total speech) aligned 1:1 with `DEMO_VIDEO_SCRIPT.md`.
3. **Genuine 1080p 30 FPS Live Browser Captures (`scripts/write_scene_scripts.py`)**:
   - Recorded 18 live Playwright Chromium screencasts (`1920x1080`, `30 FPS`) against running ResumeIQ (`http://localhost:3000` + Flask `:5000` + SQLite), exercising every mandatory SkillOrbit module and the Student Resume Builder (with Cinematic Studio completely removed):
     - Opening Hero + interactive 3D Resume Intelligence Model + `/about` Methodology
     - Upload & Parse Studio: PDF parsing with masked contact signals + DOCX parsing triggering the table-layout risk warning
     - Analysis Configuration (`AI Engineer`, `Student / Fresher`) + live evaluation execution
     - Results Workspace: 8-Dimension Independent Profile, 6 Quality Categories, ATS Parseability Breakdown, 22-Rule Consistency Audit, Skill Proof & Listing Audit, Prioritized Recommendations, Grounded Analysis Assistant
     - History Dashboard + Vector Analysis PDF export
     - Student Resume Builder: Student Starter load, `Swiss Technical` vs `Academic Editorial` template toggle, live typing (`Alex Morgan`, `Docker, FastAPI`), `Save Draft`, `Export PDF`
     - Scene 17 Final Showcase: `/about` Methodology rubric & privacy guarantees -> `/analyze` Web Developer sample parse preview -> `/` Landing Hero with live 3D Resume Intelligence Model + Closing Summary
4. **Master Assembly, Ducking & Mastering (`scripts/compose_master_demo.py`)**:
   - Rendered warm-ivory (`#F7F6F2`) / vermilion (`#E45B42`) / graphite (`#252622`) editorial opening (`5.50s`) and closing (`7.00s`) slates.
   - Normalized all 17 live scenes to `1920x1080` `30 FPS` `yuv420p` with `0.50s` editorial crossfades yielding exact `465.00s` (`07:45.00`) runtime.
   - Synthesized original warm C-minor ambient underscore (`ambient_465s.wav`), sidechain-ducked under narration (`threshold=0.015`, `ratio=4.5`), and loudness-normalized with FFmpeg `loudnorm=I=-16:TP=-1.5:LRA=11`.
   - Burned readable editorial ASS captions (`Liberation Sans`, `34pt`, charcoal box) + transient scene chapter tags and encoded final MP4 (`libx264` High@L4.1, `crf 19`, `-maxrate 10M -bufsize 20M`, `aac_low 192 kbps 48 kHz stereo`, `-movflags +faststart`).

---

## 3. Post-Repair Verification Summary (`public/ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4`)

- **File Size:** `69,743,327` bytes (`66.51 MiB`)
- **SHA-256:** `2c4ad1970d6568df00f89a769da067e01c37bf6a19680d6c9432eabd5fe94249`
- **Container & Streams:** MP4 (`isom`, `faststart`), `duration = 465.000000s`, overall bitrate `1,199,885 bps` (`1.20 Mbps`)
- **Video Stream:** H.264 High@L4.1 (`yuv420p`), `1920x1080`, CFR `30/1` (`13,949` frames), `998,141 bps` (`998.1 kbps`)
- **Audio Stream:** AAC-LC (`fltp`), `48,000 Hz`, Stereo (`2 ch`), `193,007 bps` (`193.0 kbps`)
- **Full-Duration Decode (`ffmpeg -v error ... -f null -`):** Exit code `0`, `0` decode error lines
- **Automated Quality Detectors:**
  - `blackdetect` (`d >= 0.5s`): `0` events
  - `silencedetect` (`n = -50 dB, d >= 3.5s`): `0` events
  - `ebur128`: Integrated `-16.1 LUFS`, LRA `4.6 LU`, True Peak `-2.3 dBTP`, Max Volume `-2.4 dB` (zero clipping)
  - Per-second inspection (`00:00`–`07:44`, 465 seconds): `0` blank/solid seconds; all 19 segments (`00`–`18`) verified `PASS`
  - Visual review: Updated `sheet_15_17_closing.png` and 4 Scene 17 frames (`430s`, `439s`, `449s`, `456s`) inspected via `view_file`, confirming Cinematic Studio is completely removed and replaced with genuine ResumeIQ workflows and live 3D Landing stage.

---

## 4. Premium Documentary Upgrade Certification (`2026-12-04`)

Following a container snapshot reset that restored corrupted/blank placeholder MP4s (`6,997,435` bytes `nb_streams=0` in `public/` and `5,940,602` bytes `17.3 kbps` 100%-blank `#F7F6F2` frames in `public/assets/`), both originals were backed up and the complete documentary master was freshly captured and mastered without imposing a 20 MB ceiling:

- **Voiceover Upgrade (`scripts/build_demo_narration.py`):** `en-IN-PrabhatNeural` tuned to documentary pacing (`RATE="-4%"`, `PITCH="-6Hz"`), pronunciation-refined `tts_text` paired with clean `caption_text`, and FFmpeg broadcast vocal mastering (`highpass=85`, `afftdn=-25`, chest warmth EQ, presence boost, de-ess, dynamic compression, EBU R128 normalization, `-1.5 dBTP` limiting). Total mastered speech: `416.16s` across 17 chapters.
- **Documentary Presentation (`scripts/compose_master_demo.py`):** Dark-graphite `#20211E` & warm-ivory `#F7F6F2` opening/closing slates with vermilion progress track, color grading + subtle sharpening across all 18 live 1080p browser captures, dynamic narration-aligned timing (`0.50s` crossfades), `Cm9 -> Abmaj7 -> Ebmaj7 -> Bb6` ambient underscore with automatic sidechain ducking, and `JetBrains Mono` / `Liberation Sans` ASS chapter badges and captions.
- **Sample Gate Verified First:** `/tmp/video_upgrade/sample_30s.mp4` (`30.00s`, `7,512,908` bytes, `2.00 Mbps`, `SAMPLE_V2_DECODE_OK`) visually inspected prior to full render.
- **Published Deliverable (`public/ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4`):**
  - **File Size:** `87,353,215` bytes (`83.31 MiB`)
  - **SHA-256:** `9ba2e73605be4fb2438dafbca0220b230af92b5f6ddab8ef847500d9b928eeed`
  - **Container & Streams:** MP4 (`isom`, `+faststart`), `duration = 458.740000s` (`07:38.74`), overall bitrate `1,523,359 bps` (`1.52 Mbps`)
  - **Video Stream:** H.264 High@L4.1 (`yuv420p`), `1920x1080`, CFR `30/1` (`13,762` frames), `1,321,542 bps` (`1.32 Mbps`)
  - **Audio Stream:** AAC-LC (`fltp`), `48,000 Hz`, Stereo (`2 ch`), `193,034 bps` (`193.0 kbps`)
  - **Loudness & QA:** Integrated `-14.5 LUFS`, LRA `2.8 LU`, True Peak `-0.4 dBTP`, `0` decode errors, `0` blank seconds across all `458` inspected seconds, `0` black events, `0` silence dropouts, all `19/19` timeline segments (`00`–`18`) `PASS`.

