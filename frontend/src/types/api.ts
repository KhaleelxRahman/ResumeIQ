export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  db: 'ok' | 'error';
  nlp_ready: boolean;
  hf_mode: 'enabled' | 'disabled';
  version: string;
  engine_version: string;
}

export interface WorkspaceSessionResponse {
  workspace_id: string;
  token: string;
  expires_at: string;
}

export interface WorkspaceStatusResponse {
  workspace_id: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
}

export interface RoleSkillItem {
  skill_name: string;
  canonical_key: string;
  category: string;
  requirement_level: 'mandatory' | 'preferred';
  weight: number;
  learning_priority: number;
}

export interface JobRoleSummary {
  id: string;
  slug: string;
  title: string;
  category: string;
  is_core_mandatory: boolean;
  description: string;
  mandatory_count: number;
  preferred_count: number;
}

export interface JobRoleDetail extends JobRoleSummary {
  skills: RoleSkillItem[];
}


export interface ParseWarning {
  code: string;
  severity: 'info' | 'warning' | 'error' | string;
  message: string;
}

export interface ResumeSection {
  id?: string | null;
  section_type: string;
  raw_heading: string;
  content_text: string;
  confidence: number;
  order_index: number;
}

export interface BuilderContact {
  full_name: string;
  headline?: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  portfolio: string;
}

export interface ResumeStructuredPayload {
  candidate_label?: string | null;
  summary?: string | null;
  education?: string[];
  skills?: string[];
  projects?: string[];
  research?: string[];
  experience?: string[];
  internships?: string[];
  certifications?: string[];
  achievements?: string[];
  languages?: string[];
  has_location?: boolean;
  location?: string | null;
  clickable_links_count?: number;
  extracted_links_count?: number;
  unlinked_handles?: string[];
  page_count?: number;
  user_edited?: boolean;
  edited_at?: string;
  builder_contact?: Partial<BuilderContact>;
}

export interface ResumeVersionSummary {
  version_id: string;
  version_number: number;
  template_slug: string;
  word_count: number;
  created_at: string;
}

export interface ResumeVersionDetail {
  version_id: string;
  version_number: number;
  file_name: string | null;
  file_size_bytes: number | null;
  template_slug: string;
  candidate_label: string | null;
  contact_flags: Record<string, boolean>;
  masked_contact: Record<string, string | null>;
  structured_payload: ResumeStructuredPayload;
  raw_text: string;
  word_count: number;
  extraction_confidence: number;
  extraction_confidence_status?: string;
  confidence_signals?: Record<string, number>;
  parse_warnings: ParseWarning[];
  sections: ResumeSection[];
  created_at: string;
}

export interface ResumeDetail {
  id: string;
  title: string;
  source_type: string;
  active_version_id: string | null;
  created_at: string;
  updated_at: string;
  version: ResumeVersionDetail;
  versions?: ResumeVersionSummary[];
}

export interface ResumeListItem {
  id: string;
  title: string;
  source_type: string;
  active_version_id: string | null;
  candidate_label: string | null;
  word_count: number;
  extraction_confidence: number;
  warnings_count: number;
  created_at: string;
}

export interface EditableSectionInput {
  section_type: string;
  raw_heading: string;
  content_text: string;
}

export type BuilderTemplateSlug = 'swiss-technical' | 'academic-editorial';

export type BuilderSectionType =
  | 'summary'
  | 'education'
  | 'skills'
  | 'projects'
  | 'research'
  | 'internships'
  | 'experience'
  | 'certifications'
  | 'achievements'
  | 'languages'
  | 'other';

export interface BuilderSectionInput {
  section_type: BuilderSectionType;
  raw_heading: string;
  content_text: string;
}

export interface CreateBuilderResumeRequest {
  title: string;
  template_slug: BuilderTemplateSlug;
  contact: BuilderContact;
  sections: BuilderSectionInput[];
}

export interface SaveBuilderVersionRequest {
  title?: string;
  template_slug: BuilderTemplateSlug;
  contact: BuilderContact;
  sections: BuilderSectionInput[];
}

export interface UpdateParsedVersionRequest {
  title?: string;
  candidate_label?: string | null;
  template_slug?: BuilderTemplateSlug;
  contact?: BuilderContact;
  sections?: EditableSectionInput[];
}

export interface CategoryScore {
  score: number;
  max_score: number;
  deductions: string[];
  strengths: string[];
}

export interface QualityBreakdown {
  structure: CategoryScore;
  skills: CategoryScore;
  education: CategoryScore;
  projects: CategoryScore;
  contact: CategoryScore;
  completeness: CategoryScore;
}

export interface AtsBreakdown {
  parseability_score: number;
  headings_score: number;
  skill_density_score: number;
  readability_score: number;
  notes: string[];
}

export interface SkillMatchEvaluation {
  skill_name: string;
  canonical_key: string;
  category: string;
  requirement_level: string;
  match_status: 'matched' | 'synonym_matched' | 'uncertain' | 'missing';
  evidence_section?: string | null;
  evidence_snippet?: string | null;
  learning_priority?: number | null;
  status_note: string;
}

export interface Recommendation {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  issue: string;
  evidence: string;
  why_it_matters: string;
  suggested_improvement: string;
  example_rewrite?: string | null;
}

export interface ValidationFinding {
  issue_id: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'suggestion' | 'positive' | 'info' | string;
  finding_label: string;
  affected_section: string;
  evidence_text: string;
  detection_method: string;
  explanation: string;
  suggested_improvement: string;
  expected_benefit: string;
  confidence: number;
  false_positive_risk: string;
  safe_auto_fix: boolean;
  location_detail?: string | null;
  improved_example?: string | null;
}

export interface SkillEvidenceItem {
  skill_name: string;
  canonical_key: string;
  category: string;
  sections: string[];
  evidence_tier: 'demonstrated' | 'listed_only' | string;
}

export interface SkillEvidenceSummary {
  total_unique_skills: number;
  has_skills_section: boolean;
  demonstrated_skills: string[];
  listed_only_skills: string[];
  demonstrated_not_listed: string[];
  items: SkillEvidenceItem[];
}

export interface JobMatchBreakdown {
  weighted_match_pct: number | null;
  mandatory_matched_count: number;
  mandatory_total_count: number;
  mandatory_gaps_count: number;
  mandatory_skill_gaps: string[];
  preferred_matched_count: number;
  preferred_total_count: number;
  synonym_matched_count: number;
  mandatory_eligibility_status: string;
  required_experience_years: number | null;
  education_requirements: string[];
  experience_gap_note: string | null;
}

export interface StructureBreakdown {
  recognized_sections: string[];
  missing_core_sections: string[];
  heading_clarity_score: number;
  section_completeness_score: number;
  chronology_and_length_score: number;
  notes: string[];
}

export interface IndependentScores {
  quality_score: number;
  ats_compatibility_score: number;
  job_match_score: number | null;
  technical_skills_score: number;
  experience_relevance_score: number;
  education_relevance_score: number;
  extraction_confidence_pct: number;
  structure_validation_score: number;
}

export interface HybridIntelligenceMetadata {
  semantic_mode: string;
  hf_requested: boolean;
  hf_available: boolean;
  model_name: string;
  semantic_similarity_pct: number | null;
  skill_evidence_ratio: number;
  contextual_notes: string[];
}

export interface AnalysisDetail {
  analysis_id: string;
  resume_id: string;
  version_id: string;
  resume_title: string;
  version_number: number;
  job_role_title?: string | null;
  experience_track: string;
  quality_score: number;
  ats_estimate: number;
  structure_score?: number;
  structure_breakdown?: StructureBreakdown | null;
  extraction_confidence?: number | null;
  extraction_confidence_status?: string;
  confidence_signals?: Record<string, number>;
  has_job_match: boolean;
  skill_match_pct: number | null;
  quality_breakdown: QualityBreakdown;
  ats_breakdown: AtsBreakdown;
  skill_matches: SkillMatchEvaluation[];
  recommendations: Recommendation[];
  findings?: ValidationFinding[];
  positive_validations?: string[];
  skill_evidence_summary?: SkillEvidenceSummary | null;
  job_match_breakdown?: JobMatchBreakdown | null;
  independent_scores?: IndependentScores | null;
  hybrid_metadata?: HybridIntelligenceMetadata | null;
  rule_set_version?: string;
  engine_version: string;
  created_at: string;
}

export interface AnalysisSummary {
  analysis_id: string;
  resume_id: string;
  resume_title: string;
  version_number: number;
  job_role_title?: string | null;
  quality_score: number;
  ats_estimate: number;
  structure_score?: number | null;
  extraction_confidence_status?: string | null;
  has_job_match: boolean;
  skill_match_pct: number | null;
  recommendations_count?: number;
  high_priority_count?: number;
  created_at: string;
}

export type ExperienceTrack =
  | 'student_fresher'
  | 'internship'
  | 'research'
  | 'career_change'
  | 'junior'
  | 'mid';

export interface RunAnalysisRequest {
  job_role_slug?: string | null;
  job_description_id?: string | null;
  job_description_title?: string | null;
  job_description_text?: string | null;
  custom_skill_requirements?: string[] | null;
  experience_track?: ExperienceTrack;
}

export interface AssistantCitation {
  rule_id: string;
  title: string;
  category: string;
  confidence_tier: string;
}

export interface AssistantResponse {
  analysis_id: string;
  answer: string;
  evidence_used: string[];
  cited_rules: AssistantCitation[];
  suggested_prompts: string[];
  grounding_notice: string;
}



