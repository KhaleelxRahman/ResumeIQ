# 08. User Manual
**Student & Academic Reviewer Guide for Building, Analyzing, Reviewing & Exporting Resumes**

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


## 1. Getting Started & Privacy Model

ResumeIQ requires zero sign-up, passwords, or email registration. When you open the platform, the browser automatically requests an anonymous workspace session stored in a secure HttpOnly cookie (`30-day` expiry, up to `25` saved resumes). You can delete all your workspace data permanently at any time from the History page.


## 2. Workspace Navigation (6 Pages)

**Table 8.1 — ResumeIQ Application Routes**

| Route / Tab | Purpose | Primary User Actions |
| :--- | :--- | :--- |
| / (Home) | Editorial landing overview & interactive 3D A4 preview | Switch preview modes (Document / ATS Scan / Layers), explore 4 core roles, launch Builder or Analyzer |
| /builder | Guided A4 Resume Builder | Start Blank or Starter resume, add/reorder 11 sections, switch Swiss/Academic templates, save versions, export PDF |
| /analyze | Resume Upload, Samples & Analysis Configuration | Upload PDF/DOCX (<=5 MB) or load Synthetic Sample, inspect/edit parsed sections, pick track & role/JD, run analysis |
| /results | Interactive Diagnostics Dashboard | Review Quality, ATS Estimate & Role Match scores; filter Findings & Skill Gaps; ask Grounded Assistant; download PDF |
| /history | Workspace History & Deletion | Revisit past resumes & analyses, compare score trends across versions, delete items or clear workspace |
| /about | Methodology & Transparency Guide | Inspect exact scoring rubrics, ATS weights, privacy rules, and SkillOrbit module details |


## 3. Step-by-Step: Uploading & Analyzing a Resume

1. **Open Analyze (/analyze):** Click 'Choose file' and select a text-backed `.pdf` or `.docx` file (maximum 5 MB). Alternatively, click one of the two seeded Synthetic Fresher Samples (Web Developer or Data Analyst) to explore instantly.
2. **Review & Edit Parsed Preview:** Verify the extracted Contact Flags (masked for privacy) and segmented sections. If a heading was grouped under 'Other' or needs text edits, edit directly and save changes.
3. **Choose Experience Track & Target:** Select your accurate track (`Student / Fresher`, `Internship`, `Research`, `Career Change`, `Junior`, or `Mid`). Choose General Audit, one of the 4 SkillOrbit roles (`Data Analyst`, `Web Developer`, `AI Engineer`, `Cloud Engineer`), or paste a custom Job Description.
4. **Run Analysis:** Click 'Run Resume Analysis'. Results open automatically in `/results/:analysisId`.


## 4. Interpreting Your Results & Using the Grounded Assistant

ResumeIQ intentionally separates Quality Score (0–100), ATS Compatibility Estimate (0–100), and Target Role Skill Match (%) so students understand formatting health independently from keyword overlap. Note that ATS Compatibility is a heuristic diagnostic estimate rather than an employer guarantee, and 'Not in Text' keywords only mean the phrase was not detected in the extracted text.

![Figure 8.1 — How the Grounded Analysis Assistant Answers Questions Using Evidence & ATS Rules](../diagrams/08_grounded_assistant_workflow.png)
*Figure 8.1 — How the Grounded Analysis Assistant Answers Questions Using Evidence & ATS Rules*


## 5. Using the Guided A4 Resume Builder

![Figure 8.2 — Guided Resume Builder Authoring, Versioning & PDF Export Flow](../diagrams/09_resume_builder_workflow.png)
*Figure 8.2 — Guided Resume Builder Authoring, Versioning & PDF Export Flow*


## 6. Plain-Language Troubleshooting

**Table 8.2 — User Recovery Reference**

| Message Displayed | Cause | Recommended User Action |
| :--- | :--- | :--- |
| "We couldn't read this file. Please try another PDF or DOCX." | Corrupted, encrypted, or image-only scanned PDF (<60 chars) | Re-export your resume from Word, Google Docs, LaTeX, or ResumeIQ Builder as a selectable-text PDF. |
| "Your file is larger than the 5 MB limit." | Uploaded file exceeds 5 MB ceiling | Compress embedded images or export clean text PDF under 2.5–5 MB. |
| "Too many requests right now..." | Exceeded per-minute rate limit (15–20/min) | Wait the indicated Retry-After seconds before retrying. |
