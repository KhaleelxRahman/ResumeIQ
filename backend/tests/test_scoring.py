from __future__ import annotations

import pytest
from datetime import datetime, timezone, timedelta
import hashlib

from app.models.entities import Workspace
from app.schemas.contracts import CreateBuilderResumeRequestDTO, BuilderContactDTO, BuilderSectionInputDTO
from app.services.resume_service import create_builder_resume
from app.services.scoring_service import run_resume_analysis


@pytest.fixture()
def test_workspace(db_session):
    token = "test-token-12345"
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    ws = Workspace(
        token_hash=token_hash,
        expires_at=datetime.now(timezone.utc) + timedelta(days=1),
    )
    db_session.add(ws)
    db_session.commit()
    db_session.refresh(ws)
    return ws


def test_deterministic_scoring_and_analysis_engine(db_session, test_workspace):
    dto = CreateBuilderResumeRequestDTO(
        title="Software Engineer Resume",
        template_slug="swiss-technical",
        contact=BuilderContactDTO(
            full_name="Alex Student",
            email="alex@university.edu",
            phone="+1-555-0199",
            location="San Francisco, CA",
            github="github.com/alexstudent",
            linkedin="linkedin.com/in/alexstudent",
            portfolio="alexstudent.dev",
        ),
        sections=[
            BuilderSectionInputDTO(
                section_type="summary",
                raw_heading="Professional Summary",
                content_text="Ambitious computer science student with hands-on experience in Python, Flask, React, and SQL database development.",
            ),
            BuilderSectionInputDTO(
                section_type="skills",
                raw_heading="Technical Skills",
                content_text="Languages: Python, TypeScript, JavaScript, SQL, C++\nFrameworks: Flask, React, Node.js\nTools: Git, Docker, PostgreSQL",
            ),
            BuilderSectionInputDTO(
                section_type="education",
                raw_heading="Education",
                content_text="Bachelor of Science in Computer Science, University of California, 2026. GPA: 3.8/4.0",
            ),
            BuilderSectionInputDTO(
                section_type="projects",
                raw_heading="Projects",
                content_text="Engineered a full-stack web application using Flask and React, optimizing API performance by 30% for 200 active student users.",
            ),
        ],
    )

    resume_detail = create_builder_resume(db_session, test_workspace, dto)
    version_id = resume_detail.version.version_id
    resume_id = resume_detail.id

    analysis = run_resume_analysis(
        session=db_session,
        workspace=test_workspace,
        resume_id=resume_id,
        version_id=version_id,
        job_role_slug="web-developer",
        experience_track="student_fresher",
    )

    assert analysis.quality_score > 60
    assert analysis.ats_estimate > 60
    assert analysis.quality_breakdown.structure.score > 0
    assert analysis.quality_breakdown.skills.score > 0
    assert analysis.quality_breakdown.education.score > 0
    assert analysis.quality_breakdown.projects.score > 0
    assert analysis.quality_breakdown.contact.score > 0
    assert analysis.quality_breakdown.completeness.score > 0
    assert len(analysis.ats_breakdown.notes) > 0
    assert len(analysis.skill_matches) > 0


def test_custom_skill_requirements_and_job_description_text_analysis(db_session, test_workspace):
    dto = CreateBuilderResumeRequestDTO(
        title="Custom Criteria Resume",
        template_slug="swiss-technical",
        contact=BuilderContactDTO(
            full_name="Sam Custom",
            email="sam@example.com",
            phone="555-0200",
            location="Seattle, WA",
        ),
        sections=[
            BuilderSectionInputDTO(
                section_type="skills",
                raw_heading="Skills",
                content_text="Python, Docker, Kubernetes, AWS",
            ),
        ],
    )
    resume_detail = create_builder_resume(db_session, test_workspace, dto)
    version_id = resume_detail.version.version_id
    resume_id = resume_detail.id

    # Test custom skill requirements
    analysis_custom = run_resume_analysis(
        session=db_session,
        workspace=test_workspace,
        resume_id=resume_id,
        version_id=version_id,
        custom_skill_requirements=["Python", "Docker", "Kubernetes", "GraphQL"],
        experience_track="junior",
    )
    assert analysis_custom.skill_match_pct > 0
    assert len(analysis_custom.skill_matches) == 4

    # Test job description text analysis
    analysis_jd = run_resume_analysis(
        session=db_session,
        workspace=test_workspace,
        resume_id=resume_id,
        version_id=version_id,
        job_description_text="We are seeking a developer proficient in Python and AWS with experience in Docker containers.",
        experience_track="junior",
    )
    assert analysis_jd.skill_match_pct > 0
    assert len(analysis_jd.skill_matches) > 0


def test_student_fresher_structure_fairness_reallocates_project_and_hackathon_depth(db_session, test_workspace):
    dto = CreateBuilderResumeRequestDTO(
        title="Undergraduate Capstone Resume",
        template_slug="swiss-technical",
        contact=BuilderContactDTO(
            full_name="Maya Fresher",
            headline="B.Tech Computer Science Student",
            email="maya@university.edu",
            phone="+1-555-0133",
            location="Austin, TX",
        ),
        sections=[
            BuilderSectionInputDTO(
                section_type="summary",
                raw_heading="Summary",
                content_text="Final-year undergraduate building accessible full-stack systems with Python and React.",
            ),
            BuilderSectionInputDTO(
                section_type="skills",
                raw_heading="Technical Skills",
                content_text="Python, Flask, React, TypeScript, SQL, PostgreSQL, Git, Docker",
            ),
            BuilderSectionInputDTO(
                section_type="education",
                raw_heading="Education",
                content_text="Bachelor of Technology in Computer Science, State University, Expected 2026",
            ),
            BuilderSectionInputDTO(
                section_type="projects",
                raw_heading="Projects",
                content_text=(
                    "Campus Energy Monitor | Built real-time telemetry ingestion API with Flask and PostgreSQL "
                    "supporting 140 lab sensors and automated regression checks."
                ),
            ),
            BuilderSectionInputDTO(
                section_type="achievements",
                raw_heading="Hackathons & Achievements",
                content_text="Finalist at National Student Hackathon 2026.",
            ),
        ],
    )
    resume_detail = create_builder_resume(db_session, test_workspace, dto)

    fresher_analysis = run_resume_analysis(
        session=db_session,
        workspace=test_workspace,
        resume_id=resume_detail.id,
        version_id=resume_detail.version.version_id,
        experience_track="student_fresher",
    )
    junior_analysis = run_resume_analysis(
        session=db_session,
        workspace=test_workspace,
        resume_id=resume_detail.id,
        version_id=resume_detail.version.version_id,
        experience_track="junior",
    )

    assert fresher_analysis.quality_breakdown.structure.score == 20
    assert any("Student fairness applied" in s for s in fresher_analysis.quality_breakdown.structure.strengths)
    assert junior_analysis.quality_breakdown.structure.score == 15
    assert any("Missing experience, internship, or research section" in d for d in junior_analysis.quality_breakdown.structure.deductions)


