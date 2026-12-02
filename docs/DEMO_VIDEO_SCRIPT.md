# ResumeIQ — Capstone Demonstration Video Script

**Target Duration:** `6:30` (within `5–8 minutes`)  
**Target Environment:** Live Production Web App — [`https://resume-iq-xi-two.vercel.app/`](https://resume-iq-xi-two.vercel.app/)  
**Resolution & Aspect Ratio:** `1920x1080` or `1440x900` (`16:9`), Zoom `100%`, crisp microphone audio  
**Production Warm-Up Check:** Open [`https://resumeiq-kcnz.onrender.com/api/health`](https://resumeiq-kcnz.onrender.com/api/health) 60 seconds **before hitting Record** so the free-tier Render instance is awake and returns HTTP `200` instantaneously during the demo.

> **Privacy & Safety Rule:** Use **only** built-in synthetic samples (`Synthetic Fresher Sample`) or a clean synthetic test persona (such as `"Alex Morgan"`, `alex.morgan@example.edu`). **Never** display personal phone numbers, home addresses, real emails, browser password managers, `.env` files, or API keys on screen.  
> **Recording Status:** No video file (`.mp4`/`.webm`) was generated automatically; this script prepares the manual screen recording by the project owner prior to final submission.

---

## Pre-Recording Setup Checklist

1. Close unrelated browser tabs, bookmarks bar, notifications, and messaging apps.
2. Prepare one synthetic student PDF (`Alex_Morgan_Sample.pdf`) and optionally one synthetic `.docx` sample containing **zero private details**.
3. Verify `https://resumeiq-kcnz.onrender.com/api/health` shows `{"status":"ok","db":"ok"}`.
4. Open a fresh incognito/clean Chromium window at `https://resume-iq-xi-two.vercel.app/`.

---

## Complete 17-Step Demonstration Script

### Step 1 — Introduction & Project Objective (`0:00 – 0:30`)
- **Screen / Page:** Title slide or Landing Page (`https://resume-iq-xi-two.vercel.app/`).
- **Action:** Keep viewport steady at the top hero section (`Your Resume. Your Potential. Your Next Opportunity.`).
- **Narration:** *"Hello, I am [Your Name]. Today I am presenting ResumeIQ — Smart Resume Analyzer with AI-Based Feedback, built for the SkillOrbit AI Capstone. College students frequently get filtered out by Applicant Tracking Systems before a recruiter reads their resume, or receive vague scores that penalize freshers. ResumeIQ solves this with a free-first, privacy-conscious platform combining React 18 on Vercel, Python Flask on Render, and Neon PostgreSQL."*
- **Expected Visible Result:** Hero typography, *Analyze My Resume* and *Open Resume Builder* CTAs, *Zero Binary Retention* note, and interactive 3D Prism stage.
- **Things to Avoid:** Speaking over browser page load spinners or showing personal bookmarks.

### Step 2 — Open Live Frontend Overview (`0:30 – 0:55`)
- **Screen / Page:** Landing Page (`/`), scrolling gently through Sections `01`–`04`.
- **Action:** Scroll slowly down through `01. Extraction & Structure`, `02. Rubric & Target Taxonomies` (`Data Analyst`, `Web Developer`, `AI Engineer`, `Cloud Engineer`), and `04. Reports & ATS Templates`.
- **Narration:** *"Notice how ResumeIQ implements all five SkillOrbit modules: safe PDF and DOCX extraction without retaining raw files, a transparent 100-point rubric tailored for students, role keyword matching across all four benchmark roles, evidence-backed feedback without hallucinating metrics, plus a built-in Student Resume Builder."*
- **Expected Visible Result:** Smooth scroll reveal animations, rubric weight bars (`20/20/15/15/10/20`), and live role preview cards loaded from `/api/job-roles`.
- **Things to Avoid:** Fast, dizzying scrolling; pause briefly on the 4 target roles.

### Step 3 — Open Studio & Explain Interface (`0:55 – 1:15`)
- **Screen / Page:** Click **Analyze Resume** → opens `/analyze` (*Upload, Extract & Verify Resume Structure*).
- **Action:** Point cursor over the dropzone (`Choose file` · `PDF or DOCX · Maximum file size 5 MB`), the *Workspace Resumes* sidebar, and the *Editable Parse Preview* panel on the right.
- **Narration:** *"In Upload & Parse Studio, ResumeIQ issues an anonymous workspace session token stored only in memory and HTTP-only cookies—no forced signup. Uploaded binaries live only inside an ephemeral temporary directory during parsing and are deleted immediately afterward."*
- **Expected Visible Result:** Status bar showing active session readiness, 5 MB PDF/DOCX dropzone, and loaded seeded synthetic samples (`Synthetic Fresher Sample`).
- **Things to Avoid:** Clicking **Purge Workspace** prematurely.

### Step 4 — Upload a Sample PDF Resume (`1:15 – 1:45`)
- **Screen / Page:** Upload & Parse Studio (`/analyze`).
- **Action:** Type optional label `"Alex Morgan — Sample PDF"` → click **Choose file** → upload the synthetic `.pdf` resume (or click **Synthetic Fresher Sample** if testing built-in corpus).
- **Narration:** *"Let's upload a synthetic student PDF resume. Behind the scenes, `detector.py` checks magic bytes and the 5 MB ceiling, PyMuPDF verifies linear reading order, and any image-only scanned PDF is rejected safely instead of guessing text. Notice contact details are masked automatically (`a***@example.edu`), and extraction confidence plus detected skills render immediately."*
- **Expected Visible Result:** Top preview card updates with extraction confidence badge (`HIGH CONFIDENCE`), masked email/phone summary, canonical skill chips, and editable parsed sections.
- **Things to Avoid:** Uploading any real resume or personal document.

### Step 5 — Upload a DOCX Resume (`1:45 – 2:10`)
- **Screen / Page:** Upload & Parse Studio (`/analyze`).
- **Action:** Click **Choose file** → select your synthetic `.docx` sample (`Alex_Morgan_Sample.docx`).
- **Narration:** *"ResumeIQ supports DOCX files with the same rigor—verifying OOXML ZIP-bomb compression ratios, blocking XML entity attacks, parsing tables linearly via `python-docx`, and flagging table layout warnings when present. Both resumes now appear cleanly in the Workspace Resumes list."*
- **Expected Visible Result:** `.docx` upload succeeds (`DOCX · XX words`), layout warnings display if a table was present, and both PDF and DOCX drafts remain selectable.
- **Things to Avoid:** Uploading `.doc` legacy binary files (intentionally rejected as unsupported).

### Step 6 — Select a Target Job Role (`2:10 – 2:35`)
- **Screen / Page:** Click **Analyze Resume** on the active preview → navigates to `/results?resumeId=...&versionId=...`.
- **Action:** Show the four Evaluation Mode tabs (*Career Role*, *Job Description*, *Custom Skills*, *General Audit (No JD)*). Keep *Career Role* active, select **Student / Fresher** track, and pick **AI Engineer** (or **Data Analyst** / **Web Developer** / **Cloud Engineer**) from *Target Career Role*.
- **Narration:** *"Next, we configure the evaluation. We can target any of the four mandatory SkillOrbit roles—Data Analyst, Web Developer, AI Engineer, or Cloud Engineer—paste a custom job description, supply custom skills, or run a standalone General Audit. Let's evaluate this student resume against AI Engineer using the Student / Fresher fairness track."*
- **Expected Visible Result:** Target role dropdown updates to *AI Engineer* and *Run Evaluation* button is enabled.
- **Things to Avoid:** Leaving *Workspace Resume* unselected.

### Step 7 — Run the Analysis (`2:35 – 2:55`)
- **Screen / Page:** Analysis Workspace (`/results`).
- **Action:** Click **Run Evaluation**.
- **Narration:** *"Clicking Run Evaluation sends the parsed version to Flask, where deterministic NLP, our 22-rule consistency auditor, TF-IDF similarity, and the 6-category scoring engine run and persist the snapshot into Neon PostgreSQL."*
- **Expected Visible Result:** Brief `Evaluating...` button transition leading to `/results/<analysis_id>` showing the four top score cards.
- **Things to Avoid:** Double-clicking **Run Evaluation**.

### Step 8 — Explain the Resume Quality Score (`2:55 – 3:25`)
- **Screen / Page:** Analysis Report top & **Quality Category Breakdown** (`/results/:id`).
- **Action:** Highlight top cards and scroll slightly to **Quality Category Breakdown**.
- **Narration:** *"Notice how ResumeIQ separates signals instead of mixing everything into one black-box number. Our Resume Quality Score out of 100 breaks into Structure (20), Skills (20), Education (15), Projects (15), Contact (10), and Completeness (20)—and student tracks apply fairer structure reallocation when strong projects compensate for limited formal employment. Below that sits the 8-Dimension Independent Evaluation Profile."*
- **Expected Visible Result:** Color-coded progress bars with green Strengths and red Deductions explaining every earned/lost point.
- **Things to Avoid:** Reading every single line slowly; summarize each category clearly.

### Step 9 — Explain the ATS Compatibility Estimate (`3:25 – 3:50`)
- **Screen / Page:** **ATS Parseability Breakdown** card right beside Quality Breakdown (`/results/:id`).
- **Action:** Hover/point cursor across the four sub-rows (`Text Extract Parseability 30%`, `Standard Section Headings 20%`, `Skill Keyword Density 35%`, `Format & Readability 15%`).
- **Narration:** *"Right next to Quality is our separate ATS Compatibility Estimate—explicitly presented as an estimate rather than a proprietary employer ATS guarantee. It weights text parseability, standard section headings, skill density, and word-count readability."*
- **Expected Visible Result:** Component sub-scores (`X / 30`, `X / 20`, `X / 35`, `X / 15`) and Evaluation Notes bullet list.
- **Things to Avoid:** Claiming this guarantees getting shortlisted by Workday or Greenhouse.

### Step 10 — Show Matched & Missing Skills (`3:50 – 4:25`)
- **Screen / Page:** Scroll to **Skill Proof & Listing Audit** and **Skill Evidence & Keyword Gaps** (`/results/:id`).
- **Action:** Toggle the filter chips (`All`, `Matched`, `Related`, `Not in Text`).
- **Narration:** *"Module 3 handles boundary-safe ATS keyword checking across 73 canonical skill taxonomies—reliably distinguishing `C`, `C++`, `R`, `Go`, and `JavaScript` from `Java`. Notice how we also audit Skill Proof—separating skills merely listed versus skills evidenced inside projects—and explicitly state that 'Not found in resume text' never proves the candidate lacks that skill."*
- **Expected Visible Result:** Green matched cards quoting exact source section snippets, and neutral missing cards noting what was absent from extracted text.
- **Things to Avoid:** Confusing *Related* (synonym match `0.75`) with *Matched* (`1.0`).

### Step 11 — Explain Smart Recommendations & Grounded Assistant (`4:25 – 4:55`)
- **Screen / Page:** Scroll to **Prioritized Recommendations** and **Grounded Analysis Assistant** (`/results/:id`).
- **Action:** Switch priority filter (`All`, `High`, `Medium`), then click one quick question or type `"Why is my score below 85?"` and click **Ask**.
- **Narration:** *"Module 4 produces ranked High, Medium, and Low action items using template rewrites with bracketed `[metric]` placeholders so no false numbers are ever invented. Students can also ask follow-up questions in the Grounded Analysis Assistant, which cites saved scores and our 22-rule knowledge base."*
- **Expected Visible Result:** Ranked recommendation cards with Observed Evidence, Recommended Action, and Practical Example Pattern, plus Grounded Assistant answer citing exact numbers.
- **Things to Avoid:** Asking unrelated off-topic trivia in the Assistant.

### Step 12 — Open Dashboard & History (`4:55 – 5:20`)
- **Screen / Page:** Click **History** in top navigation (`/history`).
- **Action:** Highlight the 4 KPI summary cards (*Saved Analyses*, *Highest Quality Score*, *Latest ATS Estimate*, *Average Job Match*) and click the **PDF** download icon on the table row to show the Analysis Audit PDF report download.
- **Narration:** *"Module 5 ties everything together in Resume Version & Analysis History. Students track version-over-version score improvements, filter past evaluations, or download a complete ReportLab PDF Audit Report ready for mentor review."*
- **Expected Visible Result:** Workspace KPIs populated, evaluation row listed cleanly, and Analysis Audit PDF downloaded.
- **Things to Avoid:** Deleting the row before showing it.

### Step 13 — Open Student Resume Builder (`5:20 – 5:40`)
- **Screen / Page:** Click **Builder** in top navigation (`/builder`).
- **Action:** Click **Student Starter** (or open a saved resume from *Open Saved Resume*).
- **Narration:** *"Beyond the five core modules, ResumeIQ includes an accessible Student Resume Builder. Learners can load a Blank draft, a 5-section Student Starter, or open any uploaded resume directly in the editor—with live document preview side-by-side."*
- **Expected Visible Result:** Split editor showing Personal & Contact Info, reorderable left Section Sidebar (`Move Up`/`Move Down`/`Remove`), and live A4-proportioned paper preview on the right.
- **Things to Avoid:** Leaving required **Full Name** empty if intending to export PDF cleanly.

### Step 14 — Demonstrate Template Selection (`5:40 – 5:55`)
- **Screen / Page:** Builder Header (`ATS Template` dropdown on `/builder`).
- **Action:** Toggle **ATS Template** between **Swiss Technical** and **Academic Editorial**.
- **Narration:** *"Users can switch between two single-column, ATS-safe templates—Swiss Technical for software roles and Academic Editorial for research or coursework—with zero data loss."*
- **Expected Visible Result:** Right-side `Live Document Preview` shifts cleanly from crisp sans-serif (`Swiss Technical`) to centered serif (`Academic Editorial`).
- **Things to Avoid:** Using multi-column templates (ResumeIQ intentionally avoids them for ATS safety).

### Step 15 — Edit a Resume Section (`5:55 – 6:10`)
- **Screen / Page:** Section Editor (`Alex Morgan`, `TECHNICAL SKILLS`, or `PROJECTS`) on `/builder`.
- **Action:** Enter synthetic name `"Alex Morgan"`, click `TECHNICAL SKILLS`, add a skill chip (`Docker`), and click **Save Draft**.
- **Narration:** *"Typing updates the live paper preview immediately, deduplicates skill tags case-insensitively, and validates URLs and chronological dates before persisting version snapshots via Save Draft or Save New Version."*
- **Expected Visible Result:** Header status transitions to `Saved to workspace` and new skill appears immediately inside `Live Document Preview`.
- **Things to Avoid:** Reloading without saving (will trigger unsaved-changes guard).

### Step 16 — Export the Resume PDF (`6:10 – 6:22`)
- **Screen / Page:** Builder Header (`Export PDF`) & opened PDF viewer tab.
- **Action:** Click **Export PDF** and briefly show the downloaded clean vector PDF (`Alex_Morgan_..._v1.pdf`).
- **Narration:** *"Clicking Export PDF generates a single-column, selectable-text vector PDF on the backend using ReportLab—zero rasterized images and clickable contact links."*
- **Expected Visible Result:** Browser downloads clean `.pdf` matching the selected template.
- **Things to Avoid:** Clicking `DOCX` if testing API directly (intentionally deferred).

### Step 17 — Project Summary & Closing (`6:22 – 6:35`)
- **Screen / Page:** Return briefly to Landing Page (`/`) or closing slide with GitHub + live links.
- **Action:** Keep live URL visible cleanly on screen.
- **Narration:** *"In summary, ResumeIQ delivers a reliable, transparent, privacy-conscious student career platform meeting all five SkillOrbit AI Capstone modules, backed by deterministic NLP and automated tests across backend and frontend. Thank you for watching."*
- **Expected Visible Result:** Clean closing view with zero error banners.
- **Things to Avoid:** Ending abruptly mid-sentence or leaving temporary error toasts visible.
