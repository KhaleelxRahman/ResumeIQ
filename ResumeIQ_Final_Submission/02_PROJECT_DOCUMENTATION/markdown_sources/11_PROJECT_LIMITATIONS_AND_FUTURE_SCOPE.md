# 11. Project Limitations & Future Scope
**Honest Engineering Boundaries, Operational Trade-offs & Roadmap Beyond 2026**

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


## 1. Documented Current System Limitations

In accordance with academic integrity and SkillOrbit engineering standards, ResumeIQ transparently documents its intentional scope boundaries and technical limitations:** Table 11.1 — Transparent Engineering Limitations Matrix**

| Limitation Area | Current Behavior & Rationale | Impact on Users |
| :--- | :--- | :--- |
| 1. Scanned Image PDFs (No OCR) | Rejects PDFs with <60 selectable alphanumeric characters (`SCANNED_PDF_UNSUPPORTED`). Deliberately omits Tesseract/cloud OCR to avoid silent OCR transcription errors. | Students with image-exported Canva/Photoshop PDFs must export text-backed PDF or DOCX. |
| 2. DOCX Builder Export Deferred | `ENABLE_DOCX_BUILDER_EXPORT=false` returns HTTP 400 `FORMAT_DEFERRED`; ReportLab A4 PDF export is fully active for both templates. | Builder users download ATS-verified PDFs rather than editable `.docx` exports. |
| 3. Lightweight Deterministic NLP | Optional HuggingFace dense embeddings (`BAAI/bge-small-en-v1.5`) and `spaCy`/`NLTK` model downloads are disabled/uninstalled in production (`ENABLE_HF_EMBEDDINGS=false`) to stay inside free-tier RAM limits. | Semantic scoring relies on lexical TF-IDF cosine (`deterministic-tfidf-cosine-v1`) + curated 73-skill synonym rules rather than neural embeddings. |
| 4. In-Memory Rate Limiter | `SlidingWindowRateLimiter` uses process-local `deque` storage (`--workers 1` on Render). | Scaling horizontally beyond 1 instance/process requires moving rate-limit counters to Redis. |
| 5. Static Seeded Role Catalog | Seeded roles cover the 4 mandatory SkillOrbit tracks (Data Analyst, Web Developer, AI Engineer, Cloud Engineer). | Other domains (e.g., Embedded Systems, Product Management) require pasting a Custom Job Description or custom skill tags. |
| 6. Render Free-Tier Cold Start | Live Render API probe timed out within 8s when sleeping (`[NOT VERIFIED]` live cold-wake during initial probe). | First request after inactivity may require cold-start wake time on free hosting tiers. |


## 2. Future Scope & Phase 2 Enhancements

1. **Redis-Backed Distributed Rate Limiting & Session Cache:** Enable multi-worker/multi-replica horizontal scaling on Render or Kubernetes.
2. **Optional Consent-Gated Editable DOCX Export:** Implement clean `python-docx` generation matching `swiss-technical` and `academic-editorial` layouts.
3. **Consent-Gated OCR Preview Mode:** Offer explicit user-confirmed OCR inspection with confidence highlights for legacy scanned documents.
4. **Expanded Skill Taxonomy & Domain Tracks:** Extend `skill_aliases.json` and `roles_seed.json` with Cybersecurity, Mobile Engineering, and Embedded/IoT tracks.
5. **Optional Institutional Placement Cohort View:** Provide opt-in anonymized aggregate readiness analytics for college placement cells while preserving strict student privacy.
