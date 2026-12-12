# ResumeIQ — Original Demo Video Audit Report (Prompt 2)

**Audit Target:** `ResumeIQ_Final_Submission/01_DEMO_VIDEO/ResumeIQ_Final_Demo.mp4` (hardlinked inode `20572` with `01_Demo_Video/ResumeIQ_Final_Demo.mp4`)  
**Audit Date (UTC):** 2026-12-12  
**Audit Scope:** Container/atom verification, stream metadata (`ffprobe`), full bitstream decode (`ffmpeg`), EBU R128 loudness & silence scan, freeze-frame detection, embedded subtitle extraction (`49` SRT cues), and 27-frame visual inspection across all `9` chapters (`START` / `MID` / `END`).

---

## 1. Executive Verdict

**VERDICT: GENUINE WORKING APPLICATION DEMONSTRATION — READY FOR TARGETED PROMPT 3 POLISH**

1. **Authenticity Confirmed:** The MP4 is a **100% genuine, live-recorded 1920×1080 @ 30 FPS demonstration** of the running ResumeIQ application across every mandatory module and the Resume Builder — **not** narration-only, **not** static screenshots, and **not** looped filler.
2. **Integrity Preserved:** Exact file size remains **`64,671,712` bytes** (`64.67 MB` / `61.68 MiB`) and SHA-256 remains **`34606dbbf5de3d4336fce5856e080da6a0a1eec629a25843a2845d6f5cf635b1`** (verified identical before and after audit; `0` bytes modified).
3. **Minor Polish Opportunities Identified:** Six concrete, non-critical audiovisual polish items were discovered (notably a `2.67 s` chapter/subtitle tail overshoot past `357.47 s`, a `5.37 s` static pause at the end of Chapter 2, Chapter 5 mid-scene visual-vs-narration timing drift when transitioning from `AI Engineer` to `Cloud Engineer`, tight loudness range `LRA 2.3 LU` / brisk `1.36×` narration pace, and minor lower-third overlap). These are cleanly addressable in **Prompt 3**.

---

## 2. File Integrity & Container Metrics

| Check | Measured Result | Status |
| :--- | :--- | :--- |
| File Size | `64,671,712` bytes (`64.67 MB` / `61.68 MiB`) | Pass (Zero artificial padding) |
| SHA-256 Checksum | `34606dbbf5de3d4336fce5856e080da6a0a1eec629a25843a2845d6f5cf635b1` | Pass (Untouched) |
| Format | `mov,mp4,m4a,3gp,3g2,mj2` | Pass |
| Container Duration | `360.133 s` (`06:00.13`) | Note (see Finding #1) |
| Overall Bitrate | `1,436,618 bps` (`1,436.6 kbps`) | Pass |
| Streams | `4` (`h264`, `aac`, `mov_text`, `bin_data` chapters) | Pass |
| Full Decode (`ffmpeg -v error -f null -`) | Exit code `0` (`0` decode errors) | Pass |

---

## 3. Video Stream & Visual Inspection Results

| Metric / Check | Measured Result | Notes |
| :--- | :--- | :--- |
| Video Codec / Resolution / FPS | `h264` High Profile L4.1, `1920×1080` (`16:9`), `30/1` CFR | Clean crisp UI text & typography |
| Video Stream Duration | `357.467 s` (`05:57.47`) | Ends `2.67 s` before Chapter 9 marker |
| `blackdetect` (`d>=0.6s, pix_th=0.05`) | **0 detections** | Only intentional `0.45 s` fadeblack transitions |
| `freezedetect` (`n=0.0005, d>=2.5s`) | `20` holds detected (`2.57 s – 5.37 s`) | 19 are `2.57–3.90 s` reading holds in CH1/3/4/5/6/7/8/9; **1 excessive `5.37 s` freeze** in CH2 (`48.73–54.10 s`) |
| Debug Artifacts / Tooltips | **None visible** across all 27 sampled frames | Clean vermilion cursor circle only; zero Playwright debug overlays |
| Personal Intro / Thank-You Rule | **Compliant** | CH1 opens directly on `ResumeIQ — Beyond the Resume`; CH9 closes on `"Analyze. Improve. Build. Succeed."` |

### Demonstrated Application Evidence (Verified in Extracted Frames)
- **CH1 (`0.00–23.22 s`):** Animated Obsidian intro (`#090B0D`), layered A4 wireframe, `#FF7138` scanline sweep, counters (`100`, `99`, `95%`).
- **CH2 (`23.22–56.23 s`):** Live `/` landing page, A4 preview (`Document`, `ATS Scan`, `Layers` tabs), 6-scene scroll story (`04 Explode: Skills and gaps` verified at `39.72 s`), 4 Target Role cards (`AI Engineer`, `Cloud Engineer`, `Data Analyst`, `Web Developer`).
- **CH3 (`56.23–94.25 s`):** Live `/analyze`, upload & Flask PyMuPDF parse of `Alex_Morgan_Sample.pdf` (`274 words`, `97%` confidence, `24` canonical skills), segmented sections (`SUMMARY`, `EDUCATION`, `TECHNICAL SKILLS`, `PROJECTS`, `INTERNSHIPS`, `CERTIFICATIONS`).
- **CH4 (`94.25–141.90 s`):** Live `/results` for `AI Engineer` (`student_fresher`): `100/100` Quality, `100/100` Structure, `99/100` ATS Compatibility, `95%` Job Match (`ELIGIBLE · 7/7`), 8-Dimension Profile (`ResumeIQ-Hybrid-2.1 · TF-IDF Cosine`), 6-category 100-pt rubric (`20/20`, `20/20`, `15/15`, `15/15`, `10/10`, `20/20`), Consistency & Writing Audit.
- **CH5 (`141.90–193.12 s`):** Live ATS Parseability Breakdown (`29/30`, `20/20`, `35/35`, `15/15`), `Skill Proof & Listing Audit`, `Run New Evaluation` switching live to `Cloud Engineer` (`62%` Job Match, `PARTIAL_GAPS · 4/7`).
- **CH6 (`193.12–239.03 s`):** Live `Prioritized Recommendations` (`HIGH`: `Machine Learning, NLP, React` omitted from Skills section; `LOW`: `TensorFlow`) + character-by-character query in `Grounded Analysis Assistant` returning verified rule citations (`ATS-SKL-001`, `ATS-KWD-001`, `ATS-JDM-001`, `ATS-EXP-001`).
- **CH7 (`239.03–279.72 s`):** Genuine 3-page ReportLab `Alex_Morgan_Sample_v1_AI_Engineer_report.pdf` viewer (`CH7 MID @ 259.38s`) + live `/history` dashboard (`2 Saved Analyses`, `100/100` Highest, `99/100` Latest ATS, `79%` Average Match).
- **CH8 (`279.73–332.93 s`):** Live `/builder` (`Student Starter`, populated `Alex Morgan` sections, `Academic Editorial` & `Swiss Technical` live A4 switch, `Save Draft` `v1 (116 words)`, green toast `PDF exported (Alex_Morgan___AI_Engineer_Resume_v1.pdf).`).
- **CH9 (`332.93–360.13 s`):** Clean Obsidian outro (`ResumeIQ` / `BEYOND THE RESUME` / `Analyze. Improve. Build. Succeed.`).

---

## 4. Audio & Subtitle Stream Inspection Results

| Metric | Measured Result | Assessment |
| :--- | :--- | :--- |
| Audio Format | `aac` (LC), `48,000 Hz`, Stereo (`2` ch), `194.3 kbps` | Pass |
| Audio Duration | `357.397 s` | Slight `2.74 s` mismatch vs `360.133 s` chapter container |
| EBU R128 Integrated Loudness | **`-15.0 LUFS`** | Good broadcast target (`-14` to `-16 LUFS`) |
| EBU R128 Loudness Range (`LRA`) | **`2.3 LU`** | Slightly over-compressed/flat dynamics |
| Mean / True Peak Volume | **`-18.1 dB` / `-1.5 dBFS`** | **Zero clipping** |
| Silences (`>= 1.0 s`, `< -40 dB`) | `5` brief transition gaps (`1.02–1.31 s`) at scene cuts + opening `0–1.02 s` | Natural chapter breathing room; no accidental mid-scene dropouts |
| Subtitles (`mov_text`, `49` cues) | Accurate phrasing matching UI + audio (`00:00:00.937` to `00:05:58.085`) | **Cue #49 ends `0.62 s` after video/audio stream ends (`357.47 s`)** |

---

## 5. Specific Polish Recommendations for Prompt 3

| ID | Severity | Finding | Exact Prompt 3 Remediation |
| :---: | :---: | :--- | :--- |
| **P3-1** | Medium | Container (`360.133 s`) & Cue #49 (`358.085 s`) extend past video (`357.467 s`) and audio (`357.397 s`) due to `8 × 0.45 s` crossfade overlap shortening the muxed streams | Append `2.7 s` clean outro fade-to-black tail or calculate chapter/subtitle/audio lengths after `xfade` so video == audio == container (`0.00 s` tail delta) and `"Succeed."` finishes cleanly inside the outro. |
| **P3-2** | Medium | `5.37 s` static freeze in CH2 (`48.73–54.10 s`) on the Role Benchmark cards | Trim hold or add subtle hover/scroll motion across the 4 role cards so no UI section freezes for `> 4 s`. |
| **P3-3** | Medium | CH5 mid-segment (`162–172 s`) shows top summary cards during Cue 23 (`Skill Evidence & Keyword Gaps` / `TensorFlow`) before switching to Cloud Engineer | Adjust CH5 scroll timing so `Skill Evidence & Keyword Gaps (TensorFlow)` remains centered during Cue 23 before scrolling up to click `Run New Evaluation`. |
| **P3-4** | Low | Brisk `1.36×` narration speed and tight `LRA 2.3 LU` | Relax tempo slightly (`~1.24–1.28×` if staying under 6.5 min, or gentler compression ratio `2.0:1`) for more natural, relaxed delivery (`LRA ~4–5 LU`, `-15.5 LUFS`). |
| **P3-5** | Low | Brief lower-third title card occlusion over bottom UI rows in CH2/CH3/CH4/CH7 (`t = 0.65–5.25 s`) | Use a sleek compact top-right or translucent floating pill-free corner badge positioned cleanly clear of action buttons/tables, or shorter `3.5 s` reveal. |
| **P3-6** | Low | Optional subtle audio crossfade smoothing between ambient pad & outro fade-out | Extend clean outro ambient tail `2.0 s` past final word `"Succeed."` for a gentle, theatrical finish. |
