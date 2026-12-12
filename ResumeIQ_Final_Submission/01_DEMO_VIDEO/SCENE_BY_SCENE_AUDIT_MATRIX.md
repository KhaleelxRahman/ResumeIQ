# ResumeIQ — Scene-by-Scene Audit Matrix (Prompt 2)

**Audited File:** `ResumeIQ_Final_Submission/01_DEMO_VIDEO/ResumeIQ_Final_Demo.mp4` (`64,671,712` bytes, SHA-256 `34606dbbf5de3d4336fce5856e080da6a0a1eec629a25843a2845d6f5cf635b1`)  
**Audited Streams:** `h264` `1920×1080` `30 fps` (`357.467 s`), `aac` `48 kHz` stereo (`357.397 s`), `mov_text` (`49` cues), `9` chapters (`360.133 s` container).

---

| Ch | Chapter Title | Time Window (s) | Dur (s) | SRT Cues | Verified Visuals Across Start / Mid / End Frames | Freeze Holds (`>=2.5s`) | Sync & Quality Verdict |
| :-: | :--- | :---: | :---: | :---: | :--- | :---: | :--- |
| **1** | Application Introduction | `0.00 – 23.22` | `23.22` | `1 – 5` | Obsidian animated title card (`ResumeIQ / BEYOND THE RESUME`), optical scanline sweep across A4 wireframe, rolling metric counters (`0 -> 84 -> 100 / 99 / 95%`). Zero personal intro. | `15.93–18.50s` (`2.57s`) | **Pass** — Smooth entrance & counter sync |
| **2** | Interactive Landing Page | `23.22 – 56.23` | `33.02` | `6 – 10` | Live `/` hero (`Beyond the Resume.`), `Document / ATS Scan / Layers` tabs (`04 Explode: Skills and gaps`), smooth scroll to `ATS Compatibility Estimate` 4-role benchmarks & 8-Dim preview. | `48.73–54.10s` (**`5.37s`**) | **Minor Polish (P3-2)** — `5.37s` static hold at bottom benchmark section |
| **3** | Resume Upload and Parsing Studio | `56.23 – 94.25` | `38.02` | `11 – 15` | Live `/analyze`, file upload of `Alex_Morgan_Sample.pdf`, PyMuPDF extraction (`274 words`, `97%` confidence, `24` skills), extracted raw text & 7 segmented editable sections. | `69.40–72.30s` (`2.90s`) | **Pass** — Crisp parsing & section walkthrough |
| **4** | Resume Quality Analysis (100-Point Rubric) | `94.25 – 141.90` | `47.65` | `16 – 20` | Live `/results` for `AI Engineer` (`student_fresher`), `100/100` Quality, `100/100` Structure, `99/100` ATS, `95%` Match (`7/7`), 8-Dim Profile (`ResumeIQ-Hybrid-2.1 · TF-IDF Cosine`), 6-category 100-pt rubric, Consistency Audit. | `95.33–98.40s` (`3.07s`), `136.30–139.50s` (`3.20s`) | **Pass** — Deterministic engine & rubric match narration accurately |
| **5** | ATS Compatibility and Role Comparison | `141.90 – 193.12` | `51.22` | `21 – 25` | ATS Parseability Breakdown (`29/30`, `20/20`, `35/35`, `15/15`), `Skill Proof & Listing Audit`, `Run New Evaluation` switching to `Cloud Engineer` (`62%` Match, `PARTIAL_GAPS · 4/7`). | `158.87–162.57s` (`3.70s`), `188.10–191.57s` (`3.47s`) | **Minor Polish (P3-3)** — At `~167.5s` view is back on top hero cards during `TensorFlow` narration before switching to Cloud Engineer |
| **6** | Skill Proof Audit and Grounded Assistant | `193.12 – 239.03` | `45.92` | `26 – 31` | Returned to `AI Engineer`: `Prioritized Recommendations` (`HIGH`: `Machine Learning, NLP, React`; `LOW`: `TensorFlow`) + typed query in `Grounded Analysis Assistant` with cited rules (`ATS-SKL-001`, `ATS-KWD-001`, `ATS-JDM-001`, `ATS-EXP-001`). | `206.30–209.67s` (`3.37s`), `214.30–217.87s` (`3.57s`) | **Pass** — Clear typing, answer reveal, and KB rule citations |
| **7** | Exported PDF Report and History Dashboard | `239.03 – 279.72` | `40.68` | `32 – 36` | Live `Download Analysis PDF` click -> dark viewer scrolling all 3 ReportLab PDF pages -> `/history` analytics dashboard (`2` saved analyses: `100/100`, `99/100`, `79%` avg across `95%` & `62%`). | `240.20–242.93s` (`2.73s`), `267.30–279.07s` (3 brief holds) | **Pass** — Shows genuine exported PDF and persisted workspace history |
| **8** | Interactive A4 Resume Builder | `279.73 – 332.93` | `53.22` | `37 – 42` | Live `/builder`: `Student Starter` empty 5-section load, live `Alex Morgan` entry across Summary/Education/Skills/Projects, live switch (`Academic Editorial` <-> `Swiss Technical`), `Save Draft` (`v1`), `Export PDF` confirmation toast. | `305.63–308.93s` (`3.30s`), `313.63–316.40s` (`2.77s`), `321.70–329.77s` | **Pass** — Clean authoring & real ReportLab PDF confirmation |
| **9** | Product Conclusion | `332.93 – 360.13` | `27.20` | `43 – 49` | Obsidian closing card (`ResumeIQ / BEYOND THE RESUME / Analyze. Improve. Build. Succeed.`). Zero personal thank-you speech. | `342.73–357.47s` (static outro hold after word reveal) | **Minor Polish (P3-1)** — Cue #49 (`Succeed.`) ends at `358.085 s`, slightly past `357.467 s` video end |

---

## Subtitle Timing Spot-Check Summary
- **Cues `1–48` (`00:00:00.937` – `00:05:57.355`):** Synchronized cleanly within each chapter window (`0.5–1.3 s` natural gaps between chapters).
- **Cue `49` (`00:05:57.355 --> 00:05:58.085`, `"Succeed."`):** Overshoots the actual H.264 video (`357.467 s`) and AAC audio (`357.397 s`) streams by `0.62 s` / `0.69 s`; scheduled for exact alignment in **Prompt 3**.
