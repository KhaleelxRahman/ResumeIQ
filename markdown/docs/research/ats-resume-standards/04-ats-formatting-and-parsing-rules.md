# 04 — ATS Formatting & Parsing Rules

**Access Date:** 2026-11-29  
**Purpose:** Separate documented technical parser constraints (`VERIFIED`) from context-dependent risks (`PARTIALLY DOCUMENTED`) and popular misconceptions (`UNSUPPORTED MYTH`).

---

## 1. File Format & Extractability Rules

| Rule ID | Condition | Technical / Vendor Basis | Status |
|---|---|---|---|
| `FMT-01` | Text-backed PDF vs. Scanned Image PDF | Lever, Workday, Greenhouse, Jobvite, and Taleo all fail to parse flat/scanned image PDFs without a selectable text layer. | `VERIFIED` |
| `FMT-02` | DOCX Structural Advantage | Workday and iCIMS/Textkernel guidance notes DOCX preserves structured XML reading order cleanly; PDFs exported directly from word processors/LaTeX are also widely supported. | `VERIFIED` |
| `FMT-03` | File Size Parsing Thresholds | Greenhouse documents a **2.5 MB** parser ceiling (vs. 100 MB attachment ceiling); SmartRecruiters API limits base64 resume attachments to **2 MB**; Taleo defaults to **1 MB**. ResumeIQ's **5 MB** upload limit protects platform stability while warning when files exceed `2.0–2.5 MB`. | `VERIFIED` |
| `FMT-04` | Encrypted / Password-Protected PDFs | Password-locked PDFs block text extraction in Jobvite and PyMuPDF unless decrypted; ResumeIQ rejects locked files cleanly (`422 ENCRYPTED_DOCUMENT_UNSUPPORTED`). | `VERIFIED` |

---

## 2. Layout, Columns, Tables & Headers

- **Multi-Column Layouts (`LAYOUT-01`):** Sequential text-stream parsers (documented for Greenhouse, Workday, SAP SuccessFactors) can interleave left-column and right-column blocks if spatial column grouping is absent. *Important nuance:* Modern PDF extractors using block/column sorting can often recover 2-column reading order, so ResumeIQ must **measure actual extracted text integrity and reading-order uncertainty** rather than automatically assigning `0` compatibility to all multi-column resumes.
- **Tables & Text Boxes (`LAYOUT-02`):** Placing dates, contact lines, or job titles inside DOCX tables or floating PDF text boxes risks dropped fields or cell-flattening mismatches. Again, ResumeIQ inspects what was actually extracted (`TABLE_LAYOUT_DETECTED`) and checks whether skills/dates remained intact.
- **Headers & Footers (`HDR-01`):** Greenhouse and Workday explicitly warn that placing name, email, or phone exclusively inside Word/PDF page headers or footers causes missed contact extraction (`HEADER_FOOTER_CONTACT_ONLY`).
- **Fonts, Icons & Graphics (`VIS-01`):** Standard readable fonts (10–12 pt body, 14–16 pt name; Arial, Calibri, Times New Roman, Georgia, Garamond, Inter/Helvetica) with embedded font encoding ensure clean Unicode mapping. Non-standard icon fonts or custom ligatures can emit Unicode replacement characters (`\ufffd`) or Private Use Area codepoints (`U+E000–U+F8FF`), degrading parseability. Skill progress bars and star ratings have zero machine-readable proficiency semantics (`UNSUPPORTED` visual proxy).
- **Hidden Text / Tiny Fonts (`GAM-01`):** Micro-sized (`<3–4 pt`) or white-on-white (`#FFFFFF`) text blocks used to smuggle keywords violate parser integrity and recruiter trust; PDF span inspection detects both objectively.

---

## 3. Unsupported ATS Formatting Myths

1. *"PDF files are always rejected by ATS."* — **MYTH.** Every major ATS (Greenhouse, Lever, Workday, iCIMS, SmartRecruiters, Ashby, Taleo, Jobvite, ORC) accepts text-backed PDFs; only scanned/image-only or malformed PDFs fail.
2. *"Any 2-column resume is automatically discarded by the ATS."* — **MYTH.** Multi-column layouts increase reading-order scramble risk in legacy linear parsers, not guaranteed auto-rejection.
3. *"Using a specific font guarantees a higher ATS score."* — **MYTH.** As long as fonts are properly Unicode-mapped and readable (`>=9–10 pt`), font choice affects human legibility, not keyword algorithms.
