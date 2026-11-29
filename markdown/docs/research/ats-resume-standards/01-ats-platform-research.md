# 01 — ATS Platform Research (10 Major Recruitment Systems)

**Access Date:** 2026-11-29  
**Integrity Standard:** Every platform summary separates officially documented behavior (`VERIFIED` / `PARTIALLY DOCUMENTED`) from proprietary internals (`NOT DOCUMENTED` / `UNABLE TO VERIFY`).

---

## 1. Cross-Platform Capability Matrix

| ATS Platform | Parsing Architecture | Documented Supported Formats | Documented Size Limits | Notable Documented Behavior / Caveats | Validation Status |
|---|---|---|---|---|---|
| **Greenhouse** | Built-in parser | PDF, DOC, DOCX, RTF, TXT | 100 MB attachment / **2.5 MB parser limit** | Graphics, tables, multi-columns, headers/footers, and heavy letter-spacing trigger "unsuccessful resume parse"; contact info in headers/footers may be missed | `VERIFIED` |
| **Lever** | Built-in parser | PDF (text-based), DOC, DOCX, RTF, ODF/ODT, HTML, WordPerfect | 10 MB resume upload | Image-only files (JPG/PNG) or unhighlightable scanned PDFs cannot be parsed; single-column body text yields cleanest profile auto-fill | `VERIFIED` |
| **Workday** | Native / Document Intelligence | DOCX, PDF (text-based) | Tenant-configured (`NOT DOCUMENTED` universal cap) | Auto-fills Contact, Experience, Education; explicitly **skips Skills and Languages** on standard auto-fill; candidates are presented parsed fields for manual correction | `VERIFIED` |
| **iCIMS** | Third-party parser integration (Textkernel/Sovren) | DOCX, DOC, PDF (text-backed), RTF, TXT | Tenant/API configured | Binary Files API ingests multipart resume uploads; text-based Word/PDF preferred over flat scans | `PARTIALLY DOCUMENTED` |
| **SmartRecruiters** | SmartMatch / Winston | DOCX, DOC, PDF, RTF; images via API | 10 MB portal / **2 MB API base64 limit** | Image-only uploads risk unparsable flags; proprietary matching scores are vendor internals | `PARTIALLY DOCUMENTED` |
| **Oracle Recruiting Cloud (ORC)** | Native or partner (e.g., RChilli, Textkernel) | DOC, DOCX, PDF, HTML, TXT, RTF | Tenant-configured | Redwood Experience displays side-by-side preview + parsed fields; scanned docs require partner OCR/AI if enabled | `VERIFIED` |
| **SAP SuccessFactors** | Embedded / Textkernel integration | Standard text-backed resume docs | Tenant-configured | Leaves low-confidence fields blank rather than guessing; resume parsing not supported on Quick Apply; sequential reader scrambles multi-column layouts | `VERIFIED` |
| **Ashby** | AI-native extraction pipeline | PDF, DOC, DOCX (plus JPG/JPEG/PNG on generic upload questions) | Up to 50 MB on form upload questions | `.exe` and `.md` explicitly unsupported on upload fields; internal ranking weights proprietary | `PARTIALLY DOCUMENTED` |
| **Oracle Taleo** | Native parser + ACE prescreening | DOC, DOCX, PDF, RTF, TXT, HTML, WordPerfect | Default 1 MB attachment (admin-configurable) | Supports mobile copy/paste plain text parsing; scanned/image PDFs fail parsing; uses contact fields for duplicate detection | `VERIFIED` |
| **Jobvite** | Document conversion + parser | DOC, DOCX, unlocked PDF, TXT, RTF, HTML, XLS/XLSX | Tenant-configured | Scanned/image/password-protected PDFs fail text conversion while retaining original file view; recommends uploading resume before manual form entry | `VERIFIED` |

---

## 2. Detailed Evidence Notes by Platform

### Greenhouse
- **Official Support Docs (`support.greenhouse.io`):** Explicitly differentiates attachment storage (`100 MB`) from automated parsing (`2.5 MB`). When a parse fails, the application is still saved, and reviewers view the attached file directly—meaning parse failure does **not** equal automatic rejection, though it degrades structured searchability.
- **Formatting Guidance:** Warns directly against placing contact details inside document headers/footers or floating text boxes, and against multi-column/table layouts that scramble sequential extraction.

### Lever
- **Official Help Center (`help.lever.co`):** "Understanding Resume Parsing" provides the clearest candidate self-test: *if individual words cannot be highlighted with a cursor, the parser cannot extract text.* Supports `.docx`, `.pdf`, `.rtf`, `.odt`, `.html`, `.doc`; rejects image-only formats for field extraction.

### Workday
- **Official Workday Behavior:** Workday's candidate workflow separates **file upload** from **profile auto-fill**, showing candidates extracted Contact, Experience, and Education blocks to verify and edit before submission. Workday documentation explicitly notes that **Skills and Languages** are excluded from standard auto-fill mapping, meaning structured skills rely heavily on candidate form entry or full-text search rather than auto-fill alone.

### Enterprise & Partner-Parser Ecosystems (iCIMS, ORC, SuccessFactors, Taleo, Jobvite)
- Many enterprise ATS systems integrate **Textkernel (formerly Sovren)** or **RChilli** rather than reinventing NLP parsers.
- **SAP SuccessFactors** explicitly documents conservative field behavior: ambiguous or low-confidence fields are omitted (`blank`) rather than guessed—a critical engineering principle ResumeIQ adopts.
- **Jobvite** and **Taleo** both preserve the original document rendering for human recruiters even when automated text conversion fails or triggers parser edge cases.

### Proprietary Internals (Explicitly `NOT DOCUMENTED`)
- Exact ranking weights, search boost coefficients, and internal vendor ML model architectures for SmartMatch (SmartRecruiters), Ashby AI ranking, and Workday HireScore are proprietary trade secrets and are **not fabricated or simulated** in ResumeIQ.
