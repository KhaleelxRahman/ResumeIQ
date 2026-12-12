# 06. Database Design & Data Dictionary
**Normalized 10-Table Relational Schema, ER Model, Foreign-Key Cascades & Alembic Migrations**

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


## 1. Database Architecture Overview

ResumeIQ persists workspace sessions, resume containers, immutable/versioned resume snapshots, segmented sections, curated job roles, custom job descriptions, evaluation snapshots, skill matches, and recommendations across 10 normalized relational tables modeled in `backend/app/models/entities.py`. In development and testing, SQLite runs with WAL journaling and `PRAGMA foreign_keys=ON`. In production, `config.py` requires PostgreSQL (Neon serverless Postgres via `psycopg 3.2` with `pool_pre_ping=True`).

![Figure 6.1 — Complete 10-Table Entity-Relationship Diagram](../diagrams/10_database_er_diagram.png)
*Figure 6.1 — Complete 10-Table Entity-Relationship Diagram*


## 2. Complete Data Dictionary (All 10 Tables)


### 2.1 `workspaces`

Anonymous workspace sessions identified solely by SHA-256 hash of server-issued CSPRNG token.

| Column(s) | Data Type | Constraints / Indexes | Description |
| :--- | :--- | :--- | :--- |
| id | UUID | PK, NOT NULL | Primary workspace identifier |
| token_hash | String(64) | UNIQUE, IDX, NOT NULL | Hex SHA-256 digest of raw cookie/header token |
| created_at | DateTime(TZ) | NOT NULL | UTC creation timestamp |
| last_seen_at | DateTime(TZ) | NOT NULL | Last authenticated API access |
| expires_at | DateTime(TZ) | NOT NULL | Default created_at + 30 days |


### 2.2 `resumes`

Top-level resume container owned by a workspace or flagged as a read-only synthetic sample.

| Column(s) | Data Type | Constraints / Indexes | Description |
| :--- | :--- | :--- | :--- |
| id | UUID | PK, NOT NULL | Primary resume identifier |
| workspace_id | UUID | FK -> workspaces.id (CASCADE), NULL, IDX | Null for global read-only synthetic samples |
| source_type | Enum | NOT NULL | upload_pdf \| upload_docx \| builder \| sample |
| is_sample | Boolean | NOT NULL, IDX | True blocks mutations with HTTP 403 |
| title | String(160) | NOT NULL | Display title in workspace |
| active_version_id | UUID | NULL | Pointer to current active ResumeVersion |
| created_at / updated_at | DateTime(TZ) | NOT NULL | Indexed via ix_resumes_workspace_created |


### 2.3 `resume_versions`

Versioned snapshot (v1, v2, ...) holding parsed or builder text, masked PII, and warnings.

| Column(s) | Data Type | Constraints / Indexes | Description |
| :--- | :--- | :--- | :--- |
| id | UUID | PK, NOT NULL | Primary version identifier |
| resume_id | UUID | FK -> resumes.id (CASCADE), IDX | Owning resume container |
| version_number | Integer | NOT NULL, default 1 | Sequential version counter |
| file_name / file_size_bytes | Str(255) / Int | NULL | Sanitized original filename & byte count |
| template_slug | String(64) | NOT NULL | swiss-technical \| academic-editorial |
| candidate_label | String(120) | NULL | Optional candidate display label |
| contact_flags_json | JSON | NOT NULL | Boolean presence flags (email, phone, linkedin, github, portfolio) |
| masked_contact_json | JSON | NOT NULL | PII-masked contact values for safe display |
| structured_payload_json | JSON | NOT NULL | Structured builder contact & extraction metadata |
| raw_text | Text | NOT NULL | Normalized full resume text |
| word_count | Integer | NOT NULL | Computed token word count |
| extraction_confidence | Float | NOT NULL | Calibrated 0.0–0.98 confidence score |
| parse_warnings_json | JSON | NOT NULL | Structured parser warning codes & severities |
| created_at | DateTime(TZ) | NOT NULL | Version creation timestamp |


### 2.4 `resume_sections`

Ordered segmented sections belonging to a ResumeVersion.

| Column(s) | Data Type | Constraints / Indexes | Description |
| :--- | :--- | :--- | :--- |
| id | UUID | PK, NOT NULL | Primary section identifier |
| resume_version_id | UUID | FK -> resume_versions.id (CASCADE), IDX | Parent version |
| section_type | String(48) | NOT NULL | summary, education, skills, projects, research, internships, experience, etc. |
| raw_heading | String(120) | NOT NULL | Original heading text |
| content_text | Text | NOT NULL | Section body lines |
| confidence | Float | NOT NULL | Sectioner classification confidence |
| order_index | Integer | NOT NULL | Zero-based display order |


### 2.5 `job_roles` & 2.6 `role_skills`

Seeded core career role taxonomy (4 mandatory roles × 14 skills = 56 rows).

| Column(s) | Data Type | Constraints / Indexes | Description |
| :--- | :--- | :--- | :--- |
| job_roles.id / slug | UUID / Str(64) | PK / UNIQUE IDX | e.g., data-analyst, web-developer, ai-engineer, cloud-engineer |
| job_roles.title / category | Str(120) / Str(64) | NOT NULL | Human-readable title & category |
| job_roles.is_core_mandatory | Boolean | NOT NULL | True for the 4 SkillOrbit core roles |
| role_skills.job_role_id | UUID | FK -> job_roles.id (CASCADE), IDX | Owning target role |
| role_skills.skill_name / canonical_key | Str(100) | NOT NULL / IDX | Canonical skill & normalized key |
| role_skills.requirement_level | Enum | NOT NULL | mandatory (weight 2.0) \| preferred (weight 1.0) |
| role_skills.learning_priority | Integer | NOT NULL | 1 (highest learning urgency) to 5 |


### 2.7 `job_descriptions`

Workspace-scoped custom pasted Job Descriptions with extracted requirement metadata.

| Column(s) | Data Type | Constraints / Indexes | Description |
| :--- | :--- | :--- | :--- |
| id | UUID | PK, NOT NULL | Primary JD identifier |
| workspace_id | UUID | FK -> workspaces.id (CASCADE), IDX | Owning workspace |
| title | String(160) | NOT NULL | User or auto-derived JD title |
| raw_text | Text | NOT NULL | Raw job description text |
| extracted_requirements_json | JSON | NOT NULL | Mandatory/preferred skills, min years, education criteria |
| created_at | DateTime(TZ) | NOT NULL | Timestamp |


### 2.8 `analyses`

Immutable evaluation snapshots storing all 8 independent metrics and JSON audit payloads.

| Column(s) | Data Type | Constraints / Indexes | Description |
| :--- | :--- | :--- | :--- |
| id | UUID | PK, NOT NULL | Primary analysis identifier |
| workspace_id / resume_version_id | UUID | FK (CASCADE), IDX | Workspace & version linkage |
| job_role_id / job_description_id | UUID | FK (SET NULL), NULL | Optional seeded role or custom JD target |
| experience_track | Enum | NOT NULL | student_fresher \| internship \| research \| career_change \| junior \| mid |
| quality_score / ats_estimate / structure_score | Integer | NOT NULL / NULL | 0–100 independent evaluation scores |
| extraction_confidence / status | Float / Str(32) | NULL | Parser confidence & HIGH/MODERATE/LOW label |
| skill_match_pct / target_label | Float / Str(160) | NULL | Weighted match % (NULL on General Audit) |
| *_breakdown_json & findings_json | JSON | NOT NULL / NULL | Quality, ATS, Findings, Skill Evidence, Job Match JSONs |
| rule_set_version / engine_version | Str(48) / Str(32) | NULL / NOT NULL | ResumeIQ-ATS-KB-2026.1 & ResumeIQ-Hybrid-2.1 |


### 2.9 `analysis_skill_matches` & 2.10 `recommendations`

Per-skill evidence states and prioritized non-fabricated feedback rows.

| Column(s) | Data Type | Constraints / Indexes | Description |
| :--- | :--- | :--- | :--- |
| analysis_skill_matches.analysis_id | UUID | FK -> analyses.id (CASCADE), IDX | Indexed with match_status (ix_skill_matches_analysis_status) |
| match_status | Enum | NOT NULL | matched \| synonym_matched \| uncertain \| missing |
| evidence_section / evidence_snippet | Str(48) / Str(320) | NULL | Verbatim origin excerpt when found |
| status_note | Str(320) | NULL | Honest absence explanation when missing |
| recommendations.priority / category | Enum / Str(64) | NOT NULL | high \| medium \| low priority guidance |
| issue / evidence / why_it_matters / suggested_improvement | Str / Text | NOT NULL | Traceable rationale & practical action |
| example_rewrite | Text | NULL | Non-fabricated template rewrite pattern |


## 3. Alembic Schema Migration History (6 Revisions)

**Table 6.1 — Verified Alembic Revision Chain**

| Order | Revision ID | Migration File | Summary of Schema Changes |
| :--- | :--- | :--- | :--- |
| 1 | 96cd3747957a | 96cd3747957a_initial_schema.py | Creates all 10 core tables, enum check constraints, foreign keys, and base indexes |
| 2 | a1b2c3d4e5f6 | a1b2c3d4e5f6_phase10_analysis_fidelity.py | Adds target_label, canonical_key, status_note; makes skill_match_pct nullable for General Audits |
| 3 | b2c3d4e5f6a7 | b2c3d4e5f6a7_ultimate_ats_intelligence.py | Adds structure_score, extraction_confidence, findings_json, skill_evidence_summary_json, job_match_breakdown_json, rule_set_version |
| 4 | c3d4e5f6a7b8 | c3d4e5f6a7b8_expand_experience_tracks.py | Expands experience_track enum from 3 to 6 tracks (adds internship, research, career_change) |
| 5 | d4e5f6a7b8c9 | d4e5f6a7b8c9_cinematic_studio.py | Temporary experimental studio tables introduced during mid-development |
| 6 (HEAD) | e5f6a7b8c9d0 | e5f6a7b8c9d0_remove_cinematic_studio.py | Cleanly drops all 6 experimental studio_* tables; verified active head in resumeiq_dev.db |
