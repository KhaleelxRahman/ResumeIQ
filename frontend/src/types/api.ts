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
  experience?: string[];
  internships?: string[];
  certifications?: string[];
  achievements?: string[];
  languages?: string[];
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
  has_job_match: boolean;
  skill_match_pct: number | null;
  quality_breakdown: QualityBreakdown;
  ats_breakdown: AtsBreakdown;
  skill_matches: SkillMatchEvaluation[];
  recommendations: Recommendation[];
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
  has_job_match: boolean;
  skill_match_pct: number | null;
  recommendations_count?: number;
  high_priority_count?: number;
  created_at: string;
}

export interface RunAnalysisRequest {
  job_role_slug?: string | null;
  job_description_id?: string | null;
  job_description_title?: string | null;
  job_description_text?: string | null;
  custom_skill_requirements?: string[] | null;
  experience_track?: 'student_fresher' | 'junior' | 'mid';
}



