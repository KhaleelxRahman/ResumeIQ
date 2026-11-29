from __future__ import annotations

import io
import re
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.schemas.contracts import AnalysisDetailDTO

_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def _clean_text(value: str | None) -> str:
    return _CONTROL_CHARS_RE.sub("", value or "").strip()


def _safe_para_html(text: str | None) -> str:
    return escape(_clean_text(text))


def render_analysis_pdf(analysis: AnalysisDetailDTO) -> bytes:
    """
    Render a detailed ReportLab PDF analysis report from persisted Phase 7–9
    evaluation records (never placeholder content).
    """
    ink = colors.HexColor("#0F172A")
    muted = colors.HexColor("#475569")
    accent = colors.HexColor("#6D28D9")
    success = colors.HexColor("#0E7490")
    card_bg = colors.HexColor("#F8FAFC")
    border_color = colors.HexColor("#CBD5E1")

    title_style = ParagraphStyle(
        "ReportTitle",
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=ink,
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "ReportSubtitle",
        fontName="Helvetica",
        fontSize=9.5,
        leading=13.5,
        textColor=muted,
        spaceAfter=10,
    )
    heading_style = ParagraphStyle(
        "SectionHeading",
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=16,
        textColor=ink,
        spaceBefore=12,
        spaceAfter=4,
        keepWithNext=True,
    )
    body_style = ParagraphStyle(
        "ReportBody",
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=ink,
        spaceAfter=3,
    )
    small_muted_style = ParagraphStyle(
        "ReportMuted",
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=muted,
        spaceAfter=3,
    )
    bullet_style = ParagraphStyle(
        "ReportBullet",
        parent=body_style,
        leftIndent=10,
        spaceAfter=2.5,
    )

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=40,
        rightMargin=40,
        topMargin=36,
        bottomMargin=36,
        title=f"ResumeIQ Analysis Report — {_clean_text(analysis.resume_title)}",
        author="ResumeIQ Deterministic Analysis Engine",
        subject="Resume Quality, ATS Compatibility Estimate, Skill Gap & Feedback Report",
    )

    story: list = []

    story.append(Paragraph("ResumeIQ Analysis Report", title_style))
    target_label = analysis.job_role_title or "General Resume Audit (No Target Role / JD)"
    track_label = analysis.experience_track.replace("_", " ").title()
    conf_pct = (
        f"{round(analysis.extraction_confidence * 100)}%"
        if analysis.extraction_confidence is not None
        else "Unavailable"
    )
    meta_line = (
        f"<b>Resume:</b> {_safe_para_html(analysis.resume_title)} (v{analysis.version_number}) · "
        f"<b>Evaluation Target:</b> {_safe_para_html(target_label)}<br/>"
        f"<b>Track:</b> {_safe_para_html(track_label)} · "
        f"<b>Extraction Confidence:</b> {_safe_para_html(conf_pct)} ({_safe_para_html(analysis.extraction_confidence_status)})<br/>"
        f"<b>Evaluated:</b> {analysis.created_at.strftime('%B %d, %Y %H:%M UTC')} · "
        f"<b>Engine:</b> {_safe_para_html(analysis.engine_version)} · "
        f"<b>Rule Set:</b> {_safe_para_html(analysis.rule_set_version)} · "
        f"<b>ID:</b> {analysis.analysis_id}"
    )
    story.append(Paragraph(meta_line, subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.25, color=ink, spaceBefore=0, spaceAfter=10))

    # Summary Scores Table (Hide Job Match Score if no target role/JD/skills were evaluated)
    if analysis.has_job_match and analysis.skill_match_pct is not None:
        scores_data = [
            [
                Paragraph("<b>Resume Quality Score</b>", body_style),
                Paragraph("<b>Resume Structure Score</b>", body_style),
                Paragraph("<b>ATS Compatibility Estimate</b>", body_style),
                Paragraph("<b>Job / Skill Match Score</b>", body_style),
            ],
            [
                Paragraph(f"<font size=16 color='#6D28D9'><b>{analysis.quality_score}</b></font> / 100", body_style),
                Paragraph(f"<font size=16 color='#0F172A'><b>{analysis.structure_score}</b></font> / 100", body_style),
                Paragraph(f"<font size=16 color='#0F172A'><b>{analysis.ats_estimate}</b></font> / 100", body_style),
                Paragraph(f"<font size=16 color='#0E7490'><b>{round(analysis.skill_match_pct, 1)}%</b></font>", body_style),
            ],
        ]
        col_widths = [doc.width / 4.0] * 4
    else:
        scores_data = [
            [
                Paragraph("<b>Resume Quality Score</b>", body_style),
                Paragraph("<b>Resume Structure Score</b>", body_style),
                Paragraph("<b>ATS Compatibility Estimate</b>", body_style),
            ],
            [
                Paragraph(f"<font size=16 color='#6D28D9'><b>{analysis.quality_score}</b></font> / 100", body_style),
                Paragraph(f"<font size=16 color='#0F172A'><b>{analysis.structure_score}</b></font> / 100", body_style),
                Paragraph(f"<font size=16 color='#0F172A'><b>{analysis.ats_estimate}</b></font> / 100", body_style),
            ],
        ]
        col_widths = [doc.width / 3.0] * 3

    scores_table = Table(scores_data, colWidths=col_widths)
    scores_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), card_bg),
                ("BOX", (0, 0), (-1, -1), 1, border_color),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, border_color),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ]
        )
    )
    story.append(scores_table)
    story.append(Spacer(1, 6))
    story.append(
        Paragraph(
            "ATS Compatibility is a deterministic parseability and structure estimate, not an employer ATS outcome.",
            small_muted_style,
        )
    )

    if analysis.independent_scores is not None:
        ind = analysis.independent_scores
        story.append(Paragraph("8-Dimension Independent Evaluation Profile", heading_style))
        story.append(HRFlowable(width="100%", thickness=0.75, color=border_color, spaceBefore=0, spaceAfter=6))
        ind_rows = [
            [
                Paragraph("<b>Dimension</b>", body_style),
                Paragraph("<b>Score</b>", body_style),
                Paragraph("<b>Dimension</b>", body_style),
                Paragraph("<b>Score</b>", body_style),
            ],
            [
                Paragraph("Resume Quality", body_style),
                Paragraph(f"<b>{ind.quality_score} / 100</b>", body_style),
                Paragraph("Technical Skills Proof", body_style),
                Paragraph(f"<b>{ind.technical_skills_score} / 100</b>", body_style),
            ],
            [
                Paragraph("ATS Compatibility", body_style),
                Paragraph(f"<b>{ind.ats_compatibility_score} / 100</b>", body_style),
                Paragraph("Experience & Project Depth", body_style),
                Paragraph(f"<b>{ind.experience_relevance_score} / 100</b>", body_style),
            ],
            [
                Paragraph("Structure Validation", body_style),
                Paragraph(f"<b>{ind.structure_validation_score} / 100</b>", body_style),
                Paragraph("Education Verification", body_style),
                Paragraph(f"<b>{ind.education_relevance_score} / 100</b>", body_style),
            ],
            [
                Paragraph("Extraction Confidence", body_style),
                Paragraph(f"<b>{ind.extraction_confidence_pct:.1f}%</b>", body_style),
                Paragraph("Job Match Score", body_style),
                Paragraph(
                    f"<b>{ind.job_match_score:.1f}%</b>" if ind.job_match_score is not None else "Not evaluated",
                    body_style,
                ),
            ],
        ]
        ind_table = Table(ind_rows, colWidths=[doc.width * 0.3, doc.width * 0.2, doc.width * 0.3, doc.width * 0.2])
        ind_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), card_bg),
                    ("BOX", (0, 0), (-1, -1), 0.5, border_color),
                    ("INNERGRID", (0, 0), (-1, -1), 0.5, border_color),
                    ("TOPPADDING", (0, 0), (-1, -1), 4),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                    ("LEFTPADDING", (0, 0), (-1, -1), 6),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ]
            )
        )
        story.append(ind_table)
        if analysis.hybrid_metadata is not None:
            hm = analysis.hybrid_metadata
            sim_str = f" · Semantic Similarity: {hm.semantic_similarity_pct:.1f}%" if hm.semantic_similarity_pct is not None else ""
            story.append(
                Paragraph(
                    f"<i>Semantic Engine:</i> {_safe_para_html(hm.model_name)} ({_safe_para_html(hm.semantic_mode)}){_safe_para_html(sim_str)}",
                    small_muted_style,
                )
            )
        story.append(Spacer(1, 6))

    # Audit Findings & Consistency Checks
    if analysis.findings or analysis.positive_validations:
        story.append(Paragraph("Consistency, Date & Writing Audit Findings", heading_style))
        story.append(HRFlowable(width="100%", thickness=0.75, color=border_color, spaceBefore=0, spaceAfter=6))
        for f in analysis.findings:
            loc_tag = f" · {_safe_para_html(f.location_detail)}" if f.location_detail else ""
            story.append(
                Paragraph(
                    f"• <b>[{_safe_para_html(f.severity.upper())}] {_safe_para_html(f.finding_label)}</b> "
                    f"(Section: {_safe_para_html(f.affected_section)}{loc_tag} · Method: {_safe_para_html(f.detection_method)})",
                    bullet_style,
                )
            )
            story.append(Paragraph(f"<i>Evidence:</i> {_safe_para_html(f.evidence_text)}", small_muted_style))
            story.append(Paragraph(f"<i>Action:</i> {_safe_para_html(f.suggested_improvement)}", small_muted_style))
            if f.improved_example:
                story.append(Paragraph(f"<i>Example Fix:</i> {_safe_para_html(f.improved_example)}", small_muted_style))
        if analysis.positive_validations:
            story.append(Paragraph("<b>Verified Strengths:</b>", body_style))
            for pv in analysis.positive_validations[:6]:
                story.append(Paragraph(f"✓ {_safe_para_html(pv)}", bullet_style))

    # Category Breakdown
    story.append(Paragraph("Quality Category Breakdown", heading_style))
    story.append(HRFlowable(width="100%", thickness=0.75, color=border_color, spaceBefore=0, spaceAfter=6))

    qb = analysis.quality_breakdown
    cat_items = [
        ("Structure & Format", qb.structure),
        ("Technical Skills", qb.skills),
        ("Education", qb.education),
        ("Projects & Portfolio", qb.projects),
        ("Contact Information", qb.contact),
        ("Completeness & Verbs", qb.completeness),
    ]

    cat_rows = [
        [
            Paragraph("<b>Category</b>", body_style),
            Paragraph("<b>Score</b>", body_style),
            Paragraph("<b>Observed Strengths & Deductions</b>", body_style),
        ]
    ]
    for name, cat in cat_items:
        notes_str = "; ".join(cat.strengths + cat.deductions) or "No issues observed."
        cat_rows.append(
            [
                Paragraph(_safe_para_html(name), body_style),
                Paragraph(f"<b>{cat.score} / {cat.max_score}</b>", body_style),
                Paragraph(_safe_para_html(notes_str), body_style),
            ]
        )

    cat_table = Table(cat_rows, colWidths=[125, 65, doc.width - 190])
    cat_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), card_bg),
                ("BOX", (0, 0), (-1, -1), 0.5, border_color),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, border_color),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    story.append(cat_table)
    story.append(Spacer(1, 8))

    # ATS Evaluation Breakdown
    story.append(Paragraph("ATS Compatibility Evaluation", heading_style))
    story.append(HRFlowable(width="100%", thickness=0.75, color=border_color, spaceBefore=0, spaceAfter=6))
    ats = analysis.ats_breakdown
    ats_rows = [
        [
            Paragraph("<b>Criterion</b>", body_style),
            Paragraph("<b>Score</b>", body_style),
        ],
        [Paragraph("Text Extract Parseability (30%)", body_style), Paragraph(f"<b>{ats.parseability_score} / 30</b>", body_style)],
        [Paragraph("Standard Section Headings (20%)", body_style), Paragraph(f"<b>{ats.headings_score} / 20</b>", body_style)],
        [Paragraph("Skill Keyword Density (35%)", body_style), Paragraph(f"<b>{ats.skill_density_score} / 35</b>", body_style)],
        [Paragraph("Format & Readability (15%)", body_style), Paragraph(f"<b>{ats.readability_score} / 15</b>", body_style)],
    ]
    ats_table = Table(ats_rows, colWidths=[doc.width - 90, 90])
    ats_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), card_bg),
                ("BOX", (0, 0), (-1, -1), 0.5, border_color),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, border_color),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(ats_table)
    story.append(Spacer(1, 5))
    for note in ats.notes:
        story.append(Paragraph(f"• {_safe_para_html(note)}", bullet_style))

    # Skill Evidence Summary (Demonstrated vs Listed-Only)
    ses = analysis.skill_evidence_summary
    if ses and ses.total_unique_skills > 0:
        story.append(Paragraph("Skill Evidence Summary (Demonstrated vs. Listed-Only)", heading_style))
        story.append(HRFlowable(width="100%", thickness=0.75, color=border_color, spaceBefore=0, spaceAfter=6))
        story.append(
            Paragraph(
                f"<b>Demonstrated in Projects/Experience/Research ({len(ses.demonstrated_skills)}):</b> "
                f"{_safe_para_html(', '.join(ses.demonstrated_skills) or 'None detected')}",
                body_style,
            )
        )
        if ses.demonstrated_not_listed:
            story.append(
                Paragraph(
                    f"<b>Demonstrated but Omitted from Skills Section ({len(ses.demonstrated_not_listed)}):</b> "
                    f"{_safe_para_html(', '.join(ses.demonstrated_not_listed))}",
                    body_style,
                )
            )
        if ses.listed_only_skills:
            story.append(
                Paragraph(
                    f"<b>Listed Only in Skills Section ({len(ses.listed_only_skills)}):</b> "
                    f"{_safe_para_html(', '.join(ses.listed_only_skills))}",
                    small_muted_style,
                )
            )

    # Skill Evidence & Keyword Gaps (Export ALL persisted skill matches)
    if analysis.skill_matches:
        matched_items = [s for s in analysis.skill_matches if s.match_status in {"matched", "synonym_matched"}]
        missing_items = [s for s in analysis.skill_matches if s.match_status == "missing"]
        story.append(
            Paragraph(
                f"Skill Evidence & Keyword Gap Analysis ({len(matched_items)} matched/related · {len(missing_items)} not found in text)",
                heading_style,
            )
        )
        story.append(HRFlowable(width="100%", thickness=0.75, color=border_color, spaceBefore=0, spaceAfter=6))
        if analysis.job_match_breakdown:
            jmb = analysis.job_match_breakdown
            story.append(
                Paragraph(
                    f"<b>Mandatory Eligibility Status:</b> {_safe_para_html(jmb.mandatory_eligibility_status)} "
                    f"({jmb.mandatory_matched_count}/{jmb.mandatory_total_count} mandatory skills matched)",
                    body_style,
                )
            )
            if jmb.experience_gap_note:
                story.append(Paragraph(f"<i>Experience Note:</i> {_safe_para_html(jmb.experience_gap_note)}", small_muted_style))
        story.append(
            Paragraph(
                "Keywords marked MISSING were not found in extracted resume text; this does not prove the candidate lacks those skills.",
                small_muted_style,
            )
        )
        for sm in analysis.skill_matches:
            sec_tag = f" · Section: {_safe_para_html(sm.evidence_section)}" if sm.evidence_section else ""
            status_line = (
                f"<b>{_safe_para_html(sm.skill_name)}</b> ({_safe_para_html(sm.requirement_level.upper())}) — "
                f"<b>{_safe_para_html(sm.match_status.replace('_', ' ').upper())}</b>{sec_tag}"
            )
            story.append(Paragraph(f"• {status_line}", bullet_style))
            if sm.evidence_snippet:
                story.append(
                    Paragraph(
                        f"<i>Evidence:</i> &ldquo;{_safe_para_html(sm.evidence_snippet)}&rdquo;",
                        small_muted_style,
                    )
                )
            elif sm.status_note:
                story.append(Paragraph(f"<i>Note:</i> {_safe_para_html(sm.status_note)}", small_muted_style))
        story.append(Spacer(1, 6))

    # Prioritized Recommendations
    story.append(Paragraph("Prioritized Improvement Recommendations", heading_style))
    story.append(HRFlowable(width="100%", thickness=0.75, color=border_color, spaceBefore=0, spaceAfter=6))
    if analysis.recommendations:
        for r in analysis.recommendations:
            story.append(
                Paragraph(
                    f"<b>[{_safe_para_html(r.priority.upper())}] {_safe_para_html(r.category)}: {_safe_para_html(r.issue)}</b>",
                    body_style,
                )
            )
            story.append(Paragraph(f"<i>Evidence:</i> {_safe_para_html(r.evidence)}", small_muted_style))
            story.append(Paragraph(f"<i>Why it matters:</i> {_safe_para_html(r.why_it_matters)}", body_style))
            story.append(Paragraph(f"<i>Action:</i> {_safe_para_html(r.suggested_improvement)}", body_style))
            if r.example_rewrite:
                story.append(
                    Paragraph(
                        f"<i>Practical Example Pattern:</i> <font color='#252622'><b>{_safe_para_html(r.example_rewrite)}</b></font>",
                        body_style,
                    )
                )
            story.append(Spacer(1, 5))
    else:
        story.append(Paragraph("No improvement gaps detected for the evaluated criteria.", body_style))

    story.append(Spacer(1, 8))
    story.append(
        Paragraph(
            "<b>Evaluation Limitations & Methodology:</b> ResumeIQ uses deterministic document parsing, taxonomy matching, "
            "and rule-based checks. Results are explainable estimates to guide human review and do not represent proprietary "
            "employer ATS outcomes or guarantee interviews.",
            small_muted_style,
        )
    )

    doc.build(story)
    return buffer.getvalue()
