from __future__ import annotations

import re
from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


_CONTROL_CHARS_INLINE_RE = re.compile(r"[\x00-\x1f\x7f]")
_CONTROL_CHARS_MULTILINE_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_DANGEROUS_URL_SCHEME_RE = re.compile(r"^\s*(?:javascript|data|vbscript|file|about):", re.IGNORECASE)

TemplateSlug = Literal["swiss-technical", "academic-editorial"]
BuilderSectionType = Literal[
    "summary",
    "education",
    "skills",
    "projects",
    "research",
    "internships",
    "experience",
    "certifications",
    "achievements",
    "languages",
    "other",
]
EditableSectionType = Literal[
    "header_contact",
    "summary",
    "objective",
    "education",
    "skills",
    "projects",
    "research",
    "internships",
    "experience",
    "certifications",
    "achievements",
    "languages",
    "other",
]


def _strip_inline_controls(value: str) -> str:
    cleaned = _CONTROL_CHARS_INLINE_RE.sub(" ", value)
    return " ".join(cleaned.split())


def _strip_multiline_controls(value: str) -> str:
    return _CONTROL_CHARS_MULTILINE_RE.sub("", value).strip()


class ErrorBody(BaseModel):
    code: str
    message: str
    details: dict[str, Any] = Field(default_factory=dict)


class ErrorEnvelope(BaseModel):
    error: ErrorBody


class HealthResponse(BaseModel):
    status: str
    db: str
    nlp_ready: bool
    hf_mode: str
    version: str
    engine_version: str


class WorkspaceSessionCreateResponse(BaseModel):
    workspace_id: UUID
    token: str
    expires_at: datetime


class WorkspaceSessionStatusResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    workspace_id: UUID
    created_at: datetime
    last_seen_at: datetime
    expires_at: datetime


class RoleSkillDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    skill_name: str
    canonical_key: str
    category: str
    requirement_level: str
    weight: float
    learning_priority: int


class JobRoleSummaryDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    slug: str
    title: str
    category: str
    is_core_mandatory: bool
    description: str
    mandatory_count: int
    preferred_count: int


class JobRoleDetailDTO(JobRoleSummaryDTO):
    skills: list[RoleSkillDTO]


class SampleResumeSummaryDTO(BaseModel):
    id: UUID
    title: str
    candidate_label: str | None
    template_slug: str
    word_count: int
    active_version_id: UUID
    sections_count: int


class ParseWarningDTO(BaseModel):
    code: str
    severity: str
    message: str


class ResumeSectionDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID | None = None
    section_type: str
    raw_heading: str
    content_text: str
    confidence: float
    order_index: int


class ResumeVersionDetailDTO(BaseModel):
    version_id: UUID
    version_number: int
    file_name: str | None
    file_size_bytes: int | None
    template_slug: str
    candidate_label: str | None
    contact_flags: dict[str, bool]
    masked_contact: dict[str, str | None]
    structured_payload: dict[str, Any]
    raw_text: str
    word_count: int
    extraction_confidence: float
    extraction_confidence_status: str = "MODERATE CONFIDENCE"
    confidence_signals: dict[str, float] = Field(default_factory=dict)
    parse_warnings: list[ParseWarningDTO]
    sections: list[ResumeSectionDTO]
    created_at: datetime


class ResumeVersionSummaryDTO(BaseModel):
    version_id: UUID
    version_number: int
    template_slug: str
    word_count: int
    created_at: datetime


class ResumeDetailDTO(BaseModel):
    id: UUID
    title: str
    source_type: str
    is_sample: bool
    active_version_id: UUID | None
    created_at: datetime
    updated_at: datetime
    version: ResumeVersionDetailDTO
    versions: list[ResumeVersionSummaryDTO] = Field(default_factory=list)


class ResumeListItemDTO(BaseModel):
    id: UUID
    title: str
    source_type: str
    is_sample: bool
    active_version_id: UUID | None
    candidate_label: str | None
    word_count: int
    extraction_confidence: float
    warnings_count: int
    created_at: datetime


class BuilderContactDTO(BaseModel):
    model_config = ConfigDict(extra="forbid")

    full_name: str = Field(min_length=1, max_length=120)
    headline: str = Field(default="", max_length=120)
    email: str = Field(default="", max_length=160)
    phone: str = Field(default="", max_length=60)
    location: str = Field(default="", max_length=120)
    github: str = Field(default="", max_length=240)
    linkedin: str = Field(default="", max_length=240)
    portfolio: str = Field(default="", max_length=240)

    @field_validator("*", mode="before")
    @classmethod
    def _clean_single_line(cls, value: Any) -> Any:
        if isinstance(value, str):
            return _strip_inline_controls(value)
        return value

    @field_validator("github", "linkedin", "portfolio")
    @classmethod
    def _validate_safe_url(cls, value: str) -> str:
        if not value:
            return value
        if _DANGEROUS_URL_SCHEME_RE.match(value):
            raise ValueError("Unsupported URL scheme.")
        if any(ch.isspace() for ch in value):
            raise ValueError("URLs must not contain whitespace.")
        return value


class EditableSectionInputDTO(BaseModel):
    model_config = ConfigDict(extra="forbid")

    section_type: EditableSectionType
    raw_heading: str = Field(min_length=1, max_length=120)
    content_text: str = Field(max_length=40000)

    @field_validator("raw_heading", mode="before")
    @classmethod
    def _clean_heading(cls, value: Any) -> Any:
        return _strip_inline_controls(value) if isinstance(value, str) else value

    @field_validator("content_text", mode="before")
    @classmethod
    def _clean_content(cls, value: Any) -> Any:
        return _strip_multiline_controls(value) if isinstance(value, str) else value


class BuilderSectionInputDTO(BaseModel):
    model_config = ConfigDict(extra="forbid")

    section_type: BuilderSectionType
    raw_heading: str = Field(min_length=1, max_length=120)
    content_text: str = Field(min_length=1, max_length=40000)

    @field_validator("raw_heading", mode="before")
    @classmethod
    def _clean_heading(cls, value: Any) -> Any:
        return _strip_inline_controls(value) if isinstance(value, str) else value

    @field_validator("content_text", mode="before")
    @classmethod
    def _strip_text(cls, value: Any) -> Any:
        return _strip_multiline_controls(value) if isinstance(value, str) else value


class BuilderDocumentPayloadDTO(BaseModel):
    model_config = ConfigDict(extra="forbid")

    template_slug: TemplateSlug = "swiss-technical"
    contact: BuilderContactDTO
    sections: list[BuilderSectionInputDTO] = Field(min_length=1, max_length=25)


class CreateBuilderResumeRequestDTO(BuilderDocumentPayloadDTO):
    title: str = Field(min_length=1, max_length=160)

    @field_validator("title", mode="before")
    @classmethod
    def _strip_title(cls, value: Any) -> Any:
        return _strip_inline_controls(value) if isinstance(value, str) else value


class SaveBuilderVersionRequestDTO(BuilderDocumentPayloadDTO):
    title: str | None = Field(default=None, min_length=1, max_length=160)

    @field_validator("title", mode="before")
    @classmethod
    def _strip_optional_title(cls, value: Any) -> Any:
        if value is None:
            return None
        return _strip_inline_controls(value) if isinstance(value, str) else value


class UpdateParsedVersionRequestDTO(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=1, max_length=160)
    candidate_label: str | None = Field(default=None, max_length=120)
    template_slug: TemplateSlug | None = None
    contact: BuilderContactDTO | None = None
    sections: list[EditableSectionInputDTO] | None = Field(default=None, min_length=1, max_length=25)

    @field_validator("title", "candidate_label", mode="before")
    @classmethod
    def _clean_optional_labels(cls, value: Any) -> Any:
        if value is None:
            return None
        return _strip_inline_controls(value) if isinstance(value, str) else value


class RunAnalysisRequestDTO(BaseModel):
    model_config = ConfigDict(extra="forbid")

    job_role_slug: str | None = Field(default=None, max_length=64)
    job_description_id: UUID | None = None
    job_description_title: str | None = Field(default=None, max_length=160)
    job_description_text: str | None = Field(default=None, max_length=20000)
    custom_skill_requirements: list[str] | None = Field(default=None, max_length=50)
    experience_track: Literal[
        "student_fresher",
        "internship",
        "research",
        "career_change",
        "junior",
        "mid",
    ] = "student_fresher"

    @field_validator("job_role_slug", "job_description_title", mode="before")
    @classmethod
    def _clean_short_fields(cls, value: Any) -> Any:
        if value is None:
            return None
        return _strip_inline_controls(value) if isinstance(value, str) else value

    @field_validator("job_description_text", mode="before")
    @classmethod
    def _clean_jd_text(cls, value: Any) -> Any:
        if value is None:
            return None
        return _strip_multiline_controls(value) if isinstance(value, str) else value


class CategoryScoreDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    score: int
    max_score: int
    deductions: list[str]
    strengths: list[str]


class QualityBreakdownDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    structure: CategoryScoreDTO
    skills: CategoryScoreDTO
    education: CategoryScoreDTO
    projects: CategoryScoreDTO
    contact: CategoryScoreDTO
    completeness: CategoryScoreDTO


class AtsBreakdownDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    parseability_score: int
    headings_score: int
    skill_density_score: int
    readability_score: int
    notes: list[str]


class SkillMatchEvaluationDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    skill_name: str
    canonical_key: str
    category: str
    requirement_level: str
    match_status: str
    evidence_section: str | None
    evidence_snippet: str | None
    learning_priority: int | None
    status_note: str


class RecommendationDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    priority: str
    category: str
    issue: str
    evidence: str
    why_it_matters: str
    suggested_improvement: str
    example_rewrite: str | None


class ValidationFindingDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    issue_id: str
    category: str
    severity: str
    finding_label: str
    affected_section: str
    evidence_text: str
    detection_method: str
    explanation: str
    suggested_improvement: str
    expected_benefit: str
    confidence: float
    false_positive_risk: str
    safe_auto_fix: bool
    location_detail: str | None = None
    improved_example: str | None = None


class SkillEvidenceItemDTO(BaseModel):
    skill_name: str
    canonical_key: str
    category: str
    sections: list[str]
    evidence_tier: str


class SkillEvidenceSummaryDTO(BaseModel):
    total_unique_skills: int = 0
    has_skills_section: bool = False
    demonstrated_skills: list[str] = Field(default_factory=list)
    listed_only_skills: list[str] = Field(default_factory=list)
    demonstrated_not_listed: list[str] = Field(default_factory=list)
    items: list[SkillEvidenceItemDTO] = Field(default_factory=list)


class JobMatchBreakdownDTO(BaseModel):
    weighted_match_pct: float | None = None
    mandatory_matched_count: int = 0
    mandatory_total_count: int = 0
    mandatory_gaps_count: int = 0
    mandatory_skill_gaps: list[str] = Field(default_factory=list)
    preferred_matched_count: int = 0
    preferred_total_count: int = 0
    synonym_matched_count: int = 0
    mandatory_eligibility_status: str = "UNAVAILABLE"
    required_experience_years: int | None = None
    education_requirements: list[str] = Field(default_factory=list)
    experience_gap_note: str | None = None


class StructureBreakdownDTO(BaseModel):
    recognized_sections: list[str] = Field(default_factory=list)
    missing_core_sections: list[str] = Field(default_factory=list)
    heading_clarity_score: int = 0
    section_completeness_score: int = 0
    chronology_and_length_score: int = 0
    notes: list[str] = Field(default_factory=list)


class IndependentScoresDTO(BaseModel):
    quality_score: int
    ats_compatibility_score: int
    job_match_score: float | None = None
    technical_skills_score: int
    experience_relevance_score: int
    education_relevance_score: int
    extraction_confidence_pct: float
    structure_validation_score: int


class HybridIntelligenceMetadataDTO(BaseModel):
    semantic_mode: str
    hf_requested: bool
    hf_available: bool
    model_name: str
    semantic_similarity_pct: float | None = None
    skill_evidence_ratio: float
    contextual_notes: list[str] = Field(default_factory=list)


class AnalysisDetailDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    analysis_id: UUID
    resume_id: UUID
    version_id: UUID
    resume_title: str
    version_number: int
    job_role_title: str | None
    experience_track: str
    quality_score: int
    ats_estimate: int
    structure_score: int = 0
    structure_breakdown: StructureBreakdownDTO | None = None
    extraction_confidence: float | None = None
    extraction_confidence_status: str = "UNAVAILABLE"
    confidence_signals: dict[str, float] = Field(default_factory=dict)
    has_job_match: bool
    skill_match_pct: float | None
    quality_breakdown: QualityBreakdownDTO
    ats_breakdown: AtsBreakdownDTO
    skill_matches: list[SkillMatchEvaluationDTO]
    recommendations: list[RecommendationDTO]
    findings: list[ValidationFindingDTO] = Field(default_factory=list)
    positive_validations: list[str] = Field(default_factory=list)
    skill_evidence_summary: SkillEvidenceSummaryDTO | None = None
    job_match_breakdown: JobMatchBreakdownDTO | None = None
    independent_scores: IndependentScoresDTO | None = None
    hybrid_metadata: HybridIntelligenceMetadataDTO | None = None
    rule_set_version: str = "ResumeIQ-ATS-KB-2026.1"
    engine_version: str
    created_at: datetime


class AnalysisSummaryDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    analysis_id: UUID
    resume_id: UUID
    resume_title: str
    version_number: int
    job_role_title: str | None
    quality_score: int
    ats_estimate: int
    structure_score: int | None = None
    extraction_confidence_status: str | None = None
    has_job_match: bool
    skill_match_pct: float | None
    recommendations_count: int = 0
    high_priority_count: int = 0
    created_at: datetime


class AnalysisListResponseDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    analyses: list[AnalysisSummaryDTO]


class AssistantQuestionRequestDTO(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question: str = Field(min_length=2, max_length=1000)

    @field_validator("question", mode="before")
    @classmethod
    def _clean_question(cls, value: Any) -> Any:
        return _strip_inline_controls(value) if isinstance(value, str) else value


class AssistantCitationDTO(BaseModel):
    rule_id: str
    title: str
    category: str
    confidence_tier: str


class AssistantResponseDTO(BaseModel):
    analysis_id: UUID
    answer: str
    evidence_used: list[str] = Field(default_factory=list)
    cited_rules: list[AssistantCitationDTO] = Field(default_factory=list)
    suggested_prompts: list[str] = Field(default_factory=list)
    grounding_notice: str



