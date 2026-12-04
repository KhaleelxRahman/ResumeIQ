#!/usr/bin/env python3
"""Generate 100% synthetic student PDF and DOCX resume samples for ResumeIQ demo recording."""

import os
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from docx import Document
from docx.shared import Pt, Inches

OUT_DIR = "/tmp/video_audit/samples"


def build_pdf(path: str) -> None:
    doc = SimpleDocTemplate(
        path,
        pagesize=LETTER,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.55 * inch,
        bottomMargin=0.55 * inch,
        title="Alex Morgan - Student Resume",
        author="Alex Morgan",
    )
    styles = getSampleStyleSheet()
    name_style = ParagraphStyle(
        "NameHeader",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#18191B"),
        spaceAfter=2,
    )
    contact_style = ParagraphStyle(
        "ContactLine",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor("#4B5563"),
        spaceAfter=8,
    )
    h2_style = ParagraphStyle(
        "SectionH2",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=10.5,
        leading=14,
        textColor=colors.HexColor("#1F2937"),
        spaceBefore=8,
        spaceAfter=3,
    )
    body_style = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor("#111827"),
        spaceAfter=3,
    )
    bullet_style = ParagraphStyle(
        "Bullet",
        parent=body_style,
        leftIndent=14,
        firstLineIndent=-8,
        spaceAfter=2.5,
    )

    story = [
        Paragraph("Alex Morgan", name_style),
        Paragraph(
            "Hyderabad, IN &nbsp;|&nbsp; alex.morgan@example.edu &nbsp;|&nbsp; +1-555-014-8290 &nbsp;|&nbsp; "
            "<a href='https://github.com/alexmorgan-dev'>github.com/alexmorgan-dev</a> &nbsp;|&nbsp; "
            "<a href='https://linkedin.com/in/alexmorgan-cs'>linkedin.com/in/alexmorgan-cs</a>",
            contact_style,
        ),
        HRFlowable(width="100%", thickness=0.75, color=colors.HexColor("#D1D5DB"), spaceAfter=4),
        Paragraph("SUMMARY", h2_style),
        Paragraph(
            "Final-year Computer Science (AI & Machine Learning) undergraduate focused on building "
            "reliable NLP pipelines, deterministic evaluation backends with Python and Flask, and "
            "accessible React web applications.",
            body_style,
        ),
        Paragraph("EDUCATION", h2_style),
        Paragraph(
            "<b>Bachelor of Engineering in Computer Science (AI & ML)</b> — Horizon Institute of Technology &nbsp;(2022 – 2026)<br/>"
            "CGPA: 8.9 / 10.0 &nbsp;|&nbsp; Relevant Coursework: Natural Language Processing, Machine Learning, "
            "Database Systems, Cloud Computing, Data Structures & Algorithms",
            body_style,
        ),
        Paragraph("TECHNICAL SKILLS", h2_style),
        Paragraph(
            "<b>Languages:</b> Python, SQL, TypeScript, JavaScript, C++<br/>"
            "<b>AI & Data:</b> PyTorch, scikit-learn, spaCy, NLTK, Pandas, NumPy, TF-IDF, Evaluation Metrics<br/>"
            "<b>Backend & Cloud:</b> Flask, FastAPI, PostgreSQL, Docker, Linux, Git, CI/CD, REST APIs",
            body_style,
        ),
        Paragraph("PROJECTS", h2_style),
        Paragraph(
            "<b>Campus Document Intelligence Classifier</b> &nbsp;|&nbsp; <i>Python, PyTorch, Flask, PostgreSQL</i> &nbsp;(Jan 2026 – Mar 2026)",
            body_style,
        ),
        Paragraph(
            "• Engineered a multi-label academic paper classifier using TF-IDF and fine-tuned linear baselines, achieving 91% macro-F1 across 1,800 labeled abstracts.",
            bullet_style,
        ),
        Paragraph(
            "• Exposed deterministic REST endpoints in Flask with Pydantic validation and containerized PostgreSQL storage using Docker.",
            bullet_style,
        ),
        Spacer(1, 3),
        Paragraph(
            "<b>Accessible Transit Telemetry Portal</b> &nbsp;|&nbsp; <i>React, TypeScript, SQL, FastAPI</i> &nbsp;(Aug 2025 – Nov 2025)",
            body_style,
        ),
        Paragraph(
            "• Built WCAG 2.1 AA compliant schedule explorer and route latency diagnostics, cutting initial API payload size by 38% via indexed SQL queries.",
            bullet_style,
        ),
        Paragraph("INTERNSHIPS", h2_style),
        Paragraph(
            "<b>Machine Learning Engineering Intern</b> — CivicPulse Analytics Lab &nbsp;(May 2025 – Jul 2025)",
            body_style,
        ),
        Paragraph(
            "• Automated PDF ingestion and text normalization pipelines with PyMuPDF and Python unit tests, reducing manual audit review time by 45% across 600 weekly reports.",
            bullet_style,
        ),
        Paragraph(
            "• Collaborated with two senior engineers to deploy reproducible Docker evaluation containers and track weekly model drift.",
            bullet_style,
        ),
        Paragraph("CERTIFICATIONS", h2_style),
        Paragraph(
            "• AWS Certified Cloud Practitioner — Amazon Web Services (2025)<br/>"
            "• Machine Learning Specialization — DeepLearning.AI & Stanford Online (2024)",
            body_style,
        ),
    ]
    doc.build(story)


def build_docx(path: str) -> None:
    doc = Document()
    for sec in doc.sections:
        sec.top_margin = Inches(0.6)
        sec.bottom_margin = Inches(0.6)
        sec.left_margin = Inches(0.65)
        sec.right_margin = Inches(0.65)

    p = doc.add_paragraph()
    r = p.add_run("Alex Morgan")
    r.bold = True
    r.font.size = Pt(18)

    c = doc.add_paragraph(
        "Hyderabad, IN | alex.morgan@example.edu | +1-555-014-8290 | "
        "github.com/alexmorgan-dev | linkedin.com/in/alexmorgan-cs"
    )
    c.runs[0].font.size = Pt(9.5)

    doc.add_heading("Summary", level=2)
    doc.add_paragraph(
        "Computer Science (AI & Machine Learning) undergraduate specializing in Python NLP services, "
        "containerized Flask APIs, and PostgreSQL data pipelines."
    )

    doc.add_heading("Education", level=2)
    doc.add_paragraph(
        "Bachelor of Engineering in Computer Science (AI & ML) — Horizon Institute of Technology (2022 – 2026)\n"
        "CGPA: 8.9 / 10.0 | Coursework: Natural Language Processing, Machine Learning, Databases, Cloud Architecture"
    )

    doc.add_heading("Technical Skills", level=2)
    # Include a structured DOCX table intentionally so ResumeIQ linear table parser + layout warning are demonstrated
    table = doc.add_table(rows=3, cols=2)
    rows_data = [
        ("Programming & Backend", "Python, SQL, TypeScript, Flask, FastAPI, REST APIs"),
        ("AI & Machine Learning", "PyTorch, scikit-learn, spaCy, NLTK, Pandas, TF-IDF"),
        ("Cloud & Tooling", "Docker, PostgreSQL, Linux, Git, CI/CD"),
    ]
    for idx, (k, v) in enumerate(rows_data):
        table.rows[idx].cells[0].text = k
        table.rows[idx].cells[1].text = v

    doc.add_heading("Projects", level=2)
    doc.add_paragraph(
        "Campus Document Intelligence Classifier | Python, PyTorch, Flask, PostgreSQL (Jan 2026 – Mar 2026)\n"
        "- Built multi-label document classifier reaching 91% macro-F1 on 1,800 synthetic abstracts.\n"
        "- Packaged deterministic REST validation API in Docker with PostgreSQL."
    )

    doc.add_heading("Internships", level=2)
    doc.add_paragraph(
        "Machine Learning Engineering Intern — CivicPulse Analytics Lab (May 2025 – Jul 2025)\n"
        "- Built PyMuPDF ingestion and Python test suites, cutting manual audit time by 45%."
    )

    doc.add_heading("Certifications", level=2)
    doc.add_paragraph(
        "AWS Certified Cloud Practitioner (2025)\n"
        "Machine Learning Specialization — DeepLearning.AI (2024)"
    )

    doc.save(path)


if __name__ == "__main__":
    os.makedirs(OUT_DIR, exist_ok=True)
    pdf_path = os.path.join(OUT_DIR, "Alex_Morgan_Sample.pdf")
    docx_path = os.path.join(OUT_DIR, "Alex_Morgan_Sample.docx")
    build_pdf(pdf_path)
    build_docx(docx_path)
    print(f"Generated: {pdf_path} ({os.path.getsize(pdf_path)} bytes)")
    print(f"Generated: {docx_path} ({os.path.getsize(docx_path)} bytes)")
