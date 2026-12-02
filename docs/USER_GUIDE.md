# ResumeIQ — Student User Guide

A step-by-step guide to using **ResumeIQ** (*Smart Resume Analyzer with AI-Based Feedback*) cleanly, safely, and effectively.

---

## 1. Opening ResumeIQ

1. Open [https://resume-iq-xi-two.vercel.app/](https://resume-iq-xi-two.vercel.app/) in any modern desktop, tablet, or mobile browser (or open your local URL such as `http://localhost:3000`).
2. You do not need to create an account or log in. ResumeIQ automatically starts a private anonymous workspace session for your browser.
3. From the top navigation bar, you can access every workspace screen:
   - **Studio** (`/analyze`) — Upload PDF or DOCX resumes or load a sample resume.
   - **Builder** (`/builder`) — Create, edit, version, and export a resume from scratch.
   - **History** (`/history`) — View saved scores, progress over time, and PDF audit reports.
   - **Methodology** (`/about`) — Read the scoring weights and privacy rules.
   - **Analyze Resume** — Quick shortcut button to the Upload & Parse Studio.

On the Landing page, click **Analyze My Resume** to evaluate an existing resume or **Open Resume Builder** to write a new one.

---

## 2. Uploading a PDF Resume

1. Navigate to **Studio** (`/analyze`).
2. Under **Upload your resume**, click **Choose file** or drag and drop your `.pdf` file into the dropzone.
3. Wait a few seconds while ResumeIQ reads the document text, hyperlinks, headings, and layout structure.
4. Once extracted, review the **Parsed Sections**, **Detected Skills**, and **Extraction Confidence** badge shown in the preview panel before running an evaluation.

> **Important:** Upload PDFs with selectable text (such as PDFs exported from Word, Google Docs, LaTeX, or the ResumeIQ Builder). Image-only scanned PDFs cannot be read without text layers.

---

## 3. Uploading a DOCX Resume

1. On **Studio** (`/analyze`), click **Choose file** and select a Microsoft Word `.docx` resume.
2. ResumeIQ reads paragraphs, tables, and clickable links from the Word document.
3. If your resume uses Word layout tables, ResumeIQ displays an informational notice reminding you that plain paragraph formatting reads more reliably in traditional Applicant Tracking Systems.
4. You can also try a pre-loaded synthetic demo resume from the studio selector if you want to explore the interface before uploading your own file.

---

## 4. File Size and Format Requirements

Check these limits before uploading:
- **Allowed Formats:** `.pdf` or `.docx` only. Legacy binary `.doc` files, images (`.png`, `.jpg`), web pages, and encrypted/password-protected PDFs are not accepted.
- **Maximum File Size:** **5 MB** (`5,242,880` bytes).
- **Recommended Length:** 1 to 2 pages (roughly 250–650 words for most student and entry-level resumes; resumes up to 50 pages / 250,000 characters are technically accepted).
- **Single-Column Preference:** Avoid multi-column sidebars or decorative text boxes so text extracts cleanly top-to-bottom.

---

## 5. Selecting a Target Job Role

1. Click **Evaluate Resume** from the parse preview (or open **Results** at `/results`).
2. Under **Evaluation Mode**, choose one of four tabs:
   - **Career Role** — Compare against one of the four SkillOrbit career benchmarks:
     - **Data Analyst**
     - **Web Developer**
     - **AI Engineer**
     - **Cloud Engineer**
   - **Job Description** — Paste a real job posting title and text to match against its extracted requirements.
   - **Custom Skills** — Enter specific comma-separated tools or technologies you want checked.
   - **General Audit (No JD)** — Evaluate resume structure, quality, and readability without targeting a specific role.
3. Choose the **Candidate Track** that best matches your current background:
   - *Student / Fresher*
   - *Internship Applicant*
   - *Academic / Research*
   - *Career Transition*
   - *Junior (0–2 yrs)*
   - *Mid-Level (2+ yrs)*

---

## 6. Starting Analysis

1. Confirm your selected resume version, **Evaluation Mode**, and **Candidate Track**.
2. Click **Run Evaluation**.
3. If the live backend hosted on Render has been idle, the first request may pause briefly while the server wakes up. Once complete, the full Results Dashboard loads automatically and saves a snapshot to your **History**.

---

## 7. Understanding the Resume Quality Score

Your **Resume Quality Score** ranges from **0 to 100** across six transparent rubric areas:

| Category | Max Points | What ResumeIQ Checks |
|---|---|---|
| **Structure** | 20 | Presence of Summary/Objective, Education, Skills, Projects, and Experience/Internships (or Student Fairness project + achievement/certification credit). |
| **Skills** | 20 | Number of recognized technical skills extracted (`10+` earns full points). |
| **Education** | 15 | Degree title, university/college name, and graduation year/status. |
| **Projects** | 15 | Dedicated Projects section with meaningful technical descriptions and measurable numbers/scope. |
| **Contact** | 10 | Email (`4`), Phone (`2`), LinkedIn or GitHub (`2`), and City/Location (`2`). |
| **Completeness** | 20 | Balanced word count (`150–1,000` words), active action verbs (`Built`, `Implemented`, `Analyzed`, etc.), practical experience/certifications, and zero critical contradictions. |

Open each category card to see exact earned points, strengths, and point deductions.

---

## 8. Understanding ATS Compatibility Estimate

The **ATS Compatibility Estimate (`0–100`)** measures how reliably standard automated software can read your resume file—**not** whether a specific employer will shortlist you:

- **Parseability (30 pts):** Clean text extraction confidence, with deductions if multi-column PDFs or Word tables risk scrambling reading order.
- **Standard Headings (20 pts):** Clear recognition of standard headings (*Summary*, *Education*, *Skills*, *Projects*, *Experience/Internships*).
- **Skill Density (35 pts):** Presence of recognized technical terms across sections.
- **Readability (15 pts):** Balanced word count length (`120–1,100` words).

Alongside Quality and ATS scores, the top dashboard displays up to **8 Independent Dimensions** (including *Structure Validation*, *Extraction Confidence*, *Technical Skills Proof*, *Experience & Projects Depth*, and *Education Verification*).

---

## 9. Identifying Missing Skills

When evaluating against a **Career Role**, **Job Description**, or **Custom Skills**:
1. Scroll to the **Skill Match & Gap Breakdown** section.
2. Filter or inspect requirements grouped into four clear statuses:
   - **Matched** — Exact keyword found in your resume text (showing the section where it appeared).
   - **Synonym Matched** — Related technology found (e.g., *PostgreSQL* when *SQL* is listed). Add the exact keyword explicitly if you used it.
   - **Uncertain** — Weak or ambiguous text signal needing clearer context.
   - **Missing from extracted text** — Keyword was not detected in the resume text. *Note: Missing from text does not mean you lack the skill—add it only if you genuinely know and used it.*
3. Mandatory requirements carry double priority compared to preferred skills, and the Skill Proof Audit highlights any skills listed in *Technical Skills* that lack supporting evidence in your *Projects* or *Experience* bullets.

---

## 10. Understanding Smart Recommendations

1. Scroll to **Recommendations & Improvements**, ordered from **High** to **Medium** and **Low** priority.
2. Each card shows:
   - **Issue & Priority**
   - **Evidence** — Which section, missing field, date mismatch, or typo triggered the flag.
   - **Why It Matters** — How recruiters or ATS parsers handle that detail.
   - **Suggested Improvement & Rewrite Pattern** — Practical patterns containing bracketed placeholders (like `[metric]`) so you fill in your own true results.
3. For follow-up questions about your own scores or missing skills, use the **Grounded Analysis Assistant** panel on the Results page and click **Ask Assistant** (or select one of the suggested prompts).

---

## 11. Using the Dashboard

On `/results/:analysisId`, you can:
- Switch target roles or candidate tracks and click **Run Evaluation** again to compare how well the same resume fits different careers.
- Inspect audit findings across severity filters (*Critical*, *High*, *Medium*, *Low*, *Suggestion*, *Positive*).
- Click **Download Analysis PDF** to export a complete formatted audit report summarizing scores, skill gaps, and recommendations.
- Click **Resume PDF** (when available) or **Edit Resume** to open the document directly in the Resume Builder.

---

## 12. Reviewing Resume History

1. Open **History** (`/history`) from the top bar.
2. Review your workspace summary cards:
   - **Saved Analyses**
   - **Highest Quality Score**
   - **Latest ATS Estimate**
   - **Average Job Match**
3. If you evaluated multiple versions of the same resume, check **Resume Improvement Progress** to see the exact point gain (or drop) from your first run to your latest run.
4. Use the search box or filter tabs (**All**, **With Job Match**, **General Audits**) to locate past evaluations, click **View** to reopen results, click **PDF** to download the audit report, or click the trash icon to delete an old snapshot cleanly.

---

## 13. Opening Resume Builder

1. Click **Builder** (`/builder`) in the top navigation bar, or click **Open in Builder** from an uploaded resume's parse preview on **Studio**.
2. In the Builder toolbar, choose how to begin:
   - **New Blank** — Start from an empty template with Personal Info, Education, Skills, and Projects.
   - **Student Starter** — Load the structured 5-section student outline (*Summary*, *Education*, *Technical Skills*, *Projects*, *Experience & Certifications* headings with empty fields for your real details).
   - **Select Saved Resume** — Reopen any existing workspace resume or parsed upload.

---

## 14. Selecting a Template

Use the **ATS Template** selector in the Builder header to switch instantly between two clean, single-column ATS-safe layouts without losing any content:
- **Swiss Technical** — Crisp left-aligned sans-serif layout recommended for software engineering, web, cloud, and data roles.
- **Academic Editorial** — Centered serif header layout well suited for research internships, academic CVs, and coursework-heavy profiles.

---

## 15. Editing Sections

1. Use the **Resume Sections** rail on the left to switch between **Personal & Contact Info** and each resume section.
2. **Personal & Contact Info:** Enter your Full Name (required), optional Headline, Email, Phone, Location, LinkedIn, GitHub, and Portfolio URLs.
3. **Structured Sections:**
   - **Professional Summary:** Write 2–4 concise sentences with a live word counter.
   - **Technical Skills:** Type skills separated by commas or press `Enter`—duplicate entries (like `python` and `Python`) are merged automatically.
   - **Education, Internships, Experience, Projects & Certifications:** Click **Add ...** to add multiple entries, fill in dates/GPA/bullets, and fix any red inline validation warnings (for example, end dates earlier than start dates).
   - **Add Optional Section:** Use the dropdown at the bottom of the left rail to add *Achievements*, *Languages*, *Research & Publications*, or custom headings.

---

## 16. Reordering Sections

1. In the **Resume Sections** sidebar, hover or tab to any section row and click the **Up Arrow** or **Down Arrow** buttons to adjust where that section appears on your resume.
2. Inside **Education**, **Projects**, **Experience**, and **Internships**, use the entry-level **Up / Down** buttons to place your strongest or most recent entries first.
3. Notice how the **Live Preview** updates immediately in real time as you reorder items.

---

## 17. Saving and Recovering Work

- ResumeIQ tracks unsaved edits (`Unsaved` indicator in the Builder header) and warns you before leaving the page or switching resumes if changes haven't been saved.
- **Save Draft:** Updates the active saved draft (`PATCH`) or creates `v1` if saving for the first time. Saving is manual—remember to click **Save Draft** regularly as you write.
- **Save New Version:** Saves an immutable numbered snapshot (`v2`, `v3`, ...) so you can keep previous versions intact and compare them in **History**.
- **Version Switcher & Recovery:** Switch between saved versions from the version dropdown or reload the browser at `/builder?resumeId=...&versionId=...` while your workspace session cookie remains active.

---

## 18. Exporting the Resume PDF

1. Click **Export PDF** in the Builder header (on unsaved drafts, ResumeIQ validates and saves your draft automatically first, then downloads a clean single-column `.pdf` file).
2. Alternatively, click **Print View** to use your browser's print-to-PDF layout.
3. Click **Analyze Resume** from the Builder header to send your saved Builder version straight into the **Results** evaluation studio.

> Note: Builder export produces clean vector **PDF** files. `.docx` Builder export is currently disabled, though `.docx` files can still be uploaded in **Studio**.

---

## 19. Understanding Errors and Troubleshooting

| Message / Issue | What It Means & What To Do |
|---|---|
| *"Your file is larger than the 5 MB limit."* | Compress large PDF images or export directly as a lightweight text PDF/DOCX under 5 MB. |
| *"We couldn't read this file. Please try another PDF or DOCX."* | The file may be a scanned image PDF, password-protected, renamed `.doc`, or damaged. Export a fresh text-based `.pdf` or `.docx`. |
| Red validation banner in Builder | Enter your **Full Name**, a **Resume Title**, valid `https://` links, and ensure Start Year/Date is not later than End Year/Date. |
| Analysis pauses on first load | The free Render backend wakes up after idle periods (often 30–50 seconds). Wait briefly and click **Retry** if needed. |
| *"Too many requests..."* | Rate limits protect the shared API (15 uploads/min, 20 exports/min). Wait the indicated seconds and retry. |

---

## 20. Privacy and Safe Usage

- **Zero Binary File Retention:** When you upload a PDF or DOCX, ResumeIQ extracts the text in a temporary location and deletes your original binary file immediately afterward.
- **Anonymous Workspace Sessions:** Your drafts and saved reports are isolated to your browser's server-issued session token rather than requiring personal accounts.
- **Full Deletion Control:** You can delete individual resumes in **Builder**/**Studio**, remove individual analyses in **History**, or purge your entire workspace session at any time—removing all saved versions and reports from the database.
- **No Fabricated Claims:** Never add skills or metrics you did not actually perform. Treat ATS and Quality scores as structured self-review guidance rather than hiring guarantees.
