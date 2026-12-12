# 03. Software Requirements Specification (SRS)
**IEEE 830 / ISO/IEC/IEEE 29148 Aligned Functional, Interface & Quality Specification**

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


## 1. Introduction


### 1.1 Purpose & Intended Audience

This Software Requirements Specification (SRS) defines the complete functional, external interface, data, security, and quality requirements for ResumeIQ — Smart Resume Analyzer with AI-Based Feedback. It serves SkillOrbit academic evaluators, software maintainers, QA testers, and deployment operators.


### 1.2 Product Scope

ResumeIQ provides an anonymous, workspace-isolated web platform where students create ATS-safe resumes, upload existing PDF/DOCX resumes, inspect extracted structured text, run deterministic quality and role-compatibility evaluations, consult an evidence-grounded assistant, compare historical resume iterations, and export A4 PDFs.


## 2. Overall Description


### 2.1 Product Perspective & System Context

ResumeIQ operates as a decoupled Single Page Application (SPA) communicating over HTTPS JSON and multipart boundaries with a stateless-token REST API backed by a relational SQL database. All scoring, parsing, and PDF generation logic resides exclusively on the Python backend.

![Figure 3.1 — System Context & Trust Boundaries](../diagrams/01_system_context.png)
*Figure 3.1 — System Context & Trust Boundaries*


### 2.2 User Classes & Characteristics

**Table 3.1 — User Classes**

| User Class | Primary Goals | Access & Workspace Scope |
| :--- | :--- | :--- |
| Student / Candidate | Build resumes, upload PDF/DOCX, check role gaps, view recommendations, export PDFs | Anonymous HttpOnly workspace session (30-day TTL, max 25 resumes) |
| Academic Reviewer | Inspect 5 SkillOrbit modules, evaluate synthetic samples, audit deterministic rubric | Read-only sample access (/api/samples) + live evaluation inspection |


### 2.3 Operating Constraints & Assumptions

- Uploaded files are capped at 5 MB (5,242,880 bytes) with PDF/DOCX magic-byte enforcement.
- Scanned image-only PDFs (<60 selectable alphanumeric characters) are rejected rather than fabricated via silent OCR.
- Production deployments require PostgreSQL (Neon) and reject SQLite fallback at startup.
- Zero mandatory paid external LLM APIs; deterministic NLP operates offline without external inference latency.


## 3. Functional Requirements

**Table 3.2 — Functional Requirements Catalog**

| Req ID | Module | Requirement Specification (Verified Implemented Behavior) |
| :--- | :--- | :--- |
| FR-SEC-01 | Workspace Auth | Issue server-generated CSPRNG workspace tokens via POST /api/workspaces/session; persist only SHA-256 hashes; enforce ownership on every workspace resource. |
| FR-M1-01 | Upload & Parse | Accept multipart PDF and DOCX uploads up to 5 MB; sanitize filenames; block ZIP bombs (>25 MB / >25x ratio), XXE entities, VBA macros, and spoofed MIME headers. |
| FR-M1-02 | Text Extraction | Extract selectable text, hyperlinks, and layout flags via PyMuPDF (<=15 pages, coordinate block sort) and python-docx (XML paragraphs, tables, headers/footers). |
| FR-M1-03 | Section & PII Mask | Segment normalized text into 12 recognized section types, mask email/phone PII into masked_contact_json, compute 4-signal extraction_confidence, and delete temp directories in finally blocks. |
| FR-M1-04 | Parse Edit & Samples | Allow users to inspect and edit parsed sections via PATCH /api/resumes/<id>/versions/<vid> while protecting seeded samples as read-only (HTTP 403). |
| FR-M2-01 | Quality Rubric | Calculate 0–100 Quality Score across Structure (20), Skills (20), Education (15), Projects (15), Contact (10), and Completeness (20) with track-fair project reallocation. |
| FR-M2-02 | ATS & Structure | Compute independent 0–100 ATS Compatibility Estimate (30% Parseability, 20% Headings, 35% Skill Density, 15% Readability) and Structure Score (0–100). |
| FR-M3-01 | Role & JD Match | Evaluate against 4 mandatory roles (Data Analyst, Web Developer, AI Engineer, Cloud Engineer) or custom JD/skills using Mandatory=2.0, Preferred=1.0 weights and 1.0/0.75/0.25/0.0 match states. |
| FR-M3-02 | TF-IDF Alignment | Compute deterministic TF-IDF unigram/bigram cosine similarity (deterministic-tfidf-cosine-v1) without mutating weighted skill_match_pct. |
| FR-M4-01 | Consistency Audit | Detect contradictory CGPAs, inverted/bracketed dates, hidden micro/white text, typos, first-person prose, and unlinked handles across 6 severity levels. |
| FR-M4-02 | Skill Proof Audit | Distinguish Demonstrated skills (in projects/experience), Listed-Only skills, and Demonstrated-Not-Listed skills across 73 canonical skills. |
| FR-M4-03 | Grounded Assistant | Answer user questions via POST /api/analyses/<id>/assistant citing only persisted DB analysis facts and ResumeIQ-ATS-KB-2026.1 rules. |
| FR-M5-01 | Dashboard & Export | Visualize all 8 independent scores, filterable findings/gaps, history comparison (/history), and export ReportLab analysis PDFs. |
| FR-BLD-01 | Guided Builder | Support blank/starter/existing resume authoring across 11 section types, swiss-technical & academic-editorial templates, v1..vN versioning, and ReportLab A4 PDF export. |


## 4. UML Use Case & Activity Models

![Figure 3.2 — UML Use Case Diagram (Student & Academic Reviewer Actors)](../diagrams/12_use_case_diagram.png)
*Figure 3.2 — UML Use Case Diagram (Student & Academic Reviewer Actors)*

![Figure 3.3 — End-to-End Activity Diagram Across Three Swimlanes](../diagrams/13_activity_diagram.png)
*Figure 3.3 — End-to-End Activity Diagram Across Three Swimlanes*


## 5. External Interface Requirements

- **User Interface Routes:** 6 SPA routes (/, /builder, /analyze, /results, /results/:analysisId, /history, /about) plus wildcard redirect to /.
- **REST API Interface:** 24 HTTP endpoints across 6 Flask blueprints (/api/health*, /api/workspaces*, /api/job-roles*, /api/samples*, /api/resumes*, /api/analyses*) validated by Pydantic v2 extra='forbid' DTOs.
- **Database Interface:** SQLAlchemy 2.0 ORM over SQLite 3 (dev/test) or Neon PostgreSQL via psycopg 3.2 (production).


## 6. Non-Functional Requirements & Traceability

**Table 3.3 — Non-Functional Requirements Summary**

| NFR Category | Target Standard | Verified Implementation Mechanism |
| :--- | :--- | :--- |
| Security | OWASP ASVS Baseline | HttpOnly/Secure/SameSite cookies, CSRF X-Requested-With check, SHA-256 token hashing, HSTS/CSP/nosniff headers, XFF-resistant rate limiting |
| Privacy | Data Minimization | No login/email required; ephemeral temp parsing; PII masked in JSON; logs scrubbed of tokens/resume text; cascade workspace DELETE |
| Accessibility | WCAG 2.1 AA | Skip link, semantic landmarks, visible focus rings, aria-pressed/alert live regions, reduced-motion CSS & static 3D SVG fallback |
| Determinism | 100% Reproducibility | Pure deterministic scoring & TF-IDF similarity; zero stochastic LLM sampling; identical inputs yield identical outputs |
| Testability | Automated Verification | 62 pytest + 28 Vitest + 19 node:test + 18-resume benchmark suite verified at 100% pass rate |
