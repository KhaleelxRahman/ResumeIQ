import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileEdit,
  HelpCircle,
  RefreshCw,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import {
  downloadAnalysisPdf,
  downloadResumePdf,
  fetchAnalysisDetail,
  fetchJobRoles,
  fetchWorkspaceResumes,
  runResumeAnalysis,
} from '../services/apiClient';
import type {
  AnalysisDetail,
  JobRoleSummary,
  ResumeListItem,
  RunAnalysisRequest,
} from '../types/api';

type EvaluationMode = 'general' | 'role' | 'job_description' | 'custom_skills';
type SkillFilter = 'all' | 'matched' | 'synonym_matched' | 'missing';
type PriorityFilter = 'all' | 'high' | 'medium' | 'low';

function isValidAnalysisDetail(payload: unknown): payload is AnalysisDetail {
  if (!payload || typeof payload !== 'object') return false;
  const candidate = payload as Partial<AnalysisDetail>;
  return Boolean(
    candidate.analysis_id &&
      candidate.quality_breakdown &&
      candidate.quality_breakdown.structure &&
      candidate.ats_breakdown &&
      Array.isArray(candidate.skill_matches) &&
      Array.isArray(candidate.recommendations),
  );
}

export function ResultsPage() {
  const { analysisId } = useParams<{ analysisId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState<AnalysisDetail | null>(null);
  const [resumes, setResumes] = useState<ResumeListItem[]>([]);
  const [roles, setRoles] = useState<JobRoleSummary[]>([]);

  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [selectedVersionId, setSelectedVersionId] = useState<string>('');
  const [evaluationMode, setEvaluationMode] = useState<EvaluationMode>('role');
  const [selectedRoleSlug, setSelectedRoleSlug] = useState<string>('');
  const [jobDescriptionTitle, setJobDescriptionTitle] = useState<string>('');
  const [jobDescriptionText, setJobDescriptionText] = useState<string>('');
  const [customSkillsInput, setCustomSkillsInput] = useState<string>('');
  const [experienceTrack, setExperienceTrack] = useState<'student_fresher' | 'junior' | 'mid'>('student_fresher');

  const [showRunner, setShowRunner] = useState<boolean>(!analysisId);
  const [skillFilter, setSkillFilter] = useState<SkillFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');

  const [loading, setLoading] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(false);
  const [exportingPdf, setExportingPdf] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [roleList, resumeList] = await Promise.all([
        fetchJobRoles(),
        fetchWorkspaceResumes(),
      ]);
      setRoles(roleList);
      setResumes(resumeList);

      if (roleList.length > 0) {
        setSelectedRoleSlug((prev) => prev || roleList[0].slug);
      } else {
        setEvaluationMode((prev) => (prev === 'role' ? 'general' : prev));
      }

      const paramResumeId = searchParams.get('resumeId');
      const paramVersionId = searchParams.get('versionId');

      if (analysisId) {
        const rawDetail = await fetchAnalysisDetail(analysisId);
        if (!isValidAnalysisDetail(rawDetail)) {
          setAnalysis(null);
          setShowRunner(true);
          setError('Could not load this analysis snapshot. Select a resume below to run a fresh evaluation.');
        } else {
          setAnalysis(rawDetail);
          setSelectedResumeId(rawDetail.resume_id);
          setSelectedVersionId(rawDetail.version_id);
          setShowRunner(false);
        }
      } else if (paramResumeId) {
        const matched = resumeList.find((r) => r.id === paramResumeId);
        setSelectedResumeId(paramResumeId);
        setSelectedVersionId(paramVersionId || matched?.active_version_id || '');
        setShowRunner(true);
      } else if (resumeList.length > 0) {
        const first = resumeList[0];
        setSelectedResumeId(first.id);
        if (first.active_version_id) {
          setSelectedVersionId(first.active_version_id);
        }
        setShowRunner(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load analysis workspace right now.');
      setShowRunner(true);
    } finally {
      setLoading(false);
    }
  }, [analysisId, searchParams]);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  const handleRunAnalysis = async () => {
    if (!selectedResumeId || !selectedVersionId) {
      setError('Select a saved resume first before running an evaluation.');
      return;
    }

    const payload: RunAnalysisRequest = {
      experience_track: experienceTrack,
    };

    if (evaluationMode === 'role') {
      if (!selectedRoleSlug) {
        setError('Please select a target career role or switch evaluation mode.');
        return;
      }
      payload.job_role_slug = selectedRoleSlug;
    } else if (evaluationMode === 'job_description') {
      if (!jobDescriptionText.trim()) {
        setError('Paste job description text to evaluate job match and keyword gaps.');
        return;
      }
      payload.job_description_text = jobDescriptionText.trim();
      if (jobDescriptionTitle.trim()) {
        payload.job_description_title = jobDescriptionTitle.trim();
      }
    } else if (evaluationMode === 'custom_skills') {
      const parsedSkills = customSkillsInput
        .split(/[,\n]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsedSkills.length === 0) {
        setError('Enter one or more comma-separated skills to evaluate.');
        return;
      }
      payload.custom_skill_requirements = parsedSkills;
    }

    setRunning(true);
    setError(null);
    try {
      const result = await runResumeAnalysis(selectedResumeId, selectedVersionId, payload);
      if (!isValidAnalysisDetail(result)) {
        throw new Error('Unexpected analysis response received.');
      }
      setAnalysis(result);
      setShowRunner(false);
      setSkillFilter('all');
      setPriorityFilter('all');
      if (analysisId !== result.analysis_id) {
        navigate(`/results/${result.analysis_id}`, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation could not be completed. Please try again.');
    } finally {
      setRunning(false);
    }
  };

  const handleDownloadAnalysisPdf = async () => {
    if (!analysis) return;
    setExportingPdf(true);
    setError(null);
    try {
      await downloadAnalysisPdf(analysis.analysis_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF report export failed. Please retry.');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadResumePdf = async () => {
    if (!analysis) return;
    setError(null);
    try {
      await downloadResumePdf(analysis.resume_id, analysis.version_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resume PDF export failed. Please retry.');
    }
  };

  const skillCounts = useMemo(() => {
    const items = analysis?.skill_matches ?? [];
    return {
      all: items.length,
      matched: items.filter((s) => s.match_status === 'matched').length,
      synonym_matched: items.filter((s) => s.match_status === 'synonym_matched').length,
      missing: items.filter((s) => s.match_status === 'missing').length,
    };
  }, [analysis]);

  const filteredSkills = useMemo(() => {
    if (!analysis) return [];
    if (skillFilter === 'all') return analysis.skill_matches;
    return analysis.skill_matches.filter((s) => s.match_status === skillFilter);
  }, [analysis, skillFilter]);

  const priorityCounts = useMemo(() => {
    const items = analysis?.recommendations ?? [];
    return {
      all: items.length,
      high: items.filter((r) => r.priority === 'high').length,
      medium: items.filter((r) => r.priority === 'medium').length,
      low: items.filter((r) => r.priority === 'low').length,
    };
  }, [analysis]);

  const filteredRecommendations = useMemo(() => {
    if (!analysis) return [];
    if (priorityFilter === 'all') return analysis.recommendations;
    return analysis.recommendations.filter((r) => r.priority === priorityFilter);
  }, [analysis, priorityFilter]);

  const showJobMatchCard = Boolean(
    analysis && analysis.has_job_match && analysis.skill_match_pct !== null && analysis.skill_match_pct !== undefined,
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="font-mono-tabular font-medium text-[var(--accent-secondary-ink)]">
              Evaluation Report
            </span>
            {analysis && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {analysis.resume_title} (v{analysis.version_number})
                </span>
                <span aria-hidden="true">·</span>
                <span>{analysis.job_role_title || 'General Resume Audit'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {new Date(analysis.created_at).toLocaleDateString()}
                </span>
              </>
            )}
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Analysis Workspace
          </h1>
          <p className="mt-1 max-w-[70ch] text-sm text-[var(--text-secondary)]">
            Deterministic quality scoring, ATS parseability audit, keyword gap evidence, and grounded improvement guidance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {analysis && (
            <>
              <button
                type="button"
                disabled={exportingPdf}
                onClick={() => void handleDownloadAnalysisPdf()}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
              >
                <Download size={15} aria-hidden="true" />
                <span>{exportingPdf ? 'Generating PDF...' : 'Download Analysis PDF'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadResumePdf()}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium hover:border-[var(--accent-primary)]"
              >
                <Download size={15} aria-hidden="true" />
                <span>Resume PDF</span>
              </button>
              <Link
                to={`/builder?resumeId=${encodeURIComponent(analysis.resume_id)}&versionId=${encodeURIComponent(analysis.version_id)}`}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium hover:border-[var(--accent-primary)]"
              >
                <FileEdit size={15} aria-hidden="true" />
                <span>Edit Resume</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowRunner((prev) => !prev)}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 text-sm font-medium hover:border-[var(--accent-primary)]"
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                <span>{showRunner ? 'Hide Evaluator' : 'Run New Evaluation'}</span>
              </button>
            </>
          )}
          <Link
            to="/history"
            className="inline-flex min-h-[42px] items-center whitespace-nowrap shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium hover:border-[var(--accent-primary)]"
          >
            History
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--status-danger)]/40 bg-[var(--status-danger-bg)] p-4 text-sm text-[var(--status-danger)]"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadPage()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--status-danger)]/40 bg-white px-3 text-xs font-semibold text-[var(--status-danger)] hover:bg-[var(--bg-canvas)]"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Evaluation Runner Panel */}
      {showRunner && (
        <section
          aria-label="Run Resume Evaluation"
          className="mb-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Configure Resume Evaluation</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Evaluate a resume standalone or compare against a career role, pasted job description, or custom skill criteria.
              </p>
            </div>
          </div>

          {/* Evaluation Mode Tabs */}
          <div
            role="group"
            aria-label="Evaluation mode"
            className="mb-5 inline-flex flex-wrap gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
          >
            {(
              [
                { key: 'role', label: 'Career Role' },
                { key: 'job_description', label: 'Job Description' },
                { key: 'custom_skills', label: 'Custom Skills' },
                { key: 'general', label: 'General Audit (No JD)' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.key}
                type="button"
                aria-pressed={evaluationMode === mode.key}
                onClick={() => setEvaluationMode(mode.key)}
                className={`min-h-[36px] rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                  evaluationMode === mode.key
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="results-resume-select" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Workspace Resume
              </label>
              <select
                id="results-resume-select"
                value={selectedResumeId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedResumeId(id);
                  const found = resumes.find((r) => r.id === id);
                  setSelectedVersionId(found?.active_version_id ?? '');
                }}
                className="min-h-[42px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.source_type.toUpperCase()})
                  </option>
                ))}
                {resumes.length === 0 && <option value="">No resumes in workspace</option>}
              </select>
            </div>

            <div>
              <label htmlFor="results-track-select" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Candidate Track
              </label>
              <select
                id="results-track-select"
                value={experienceTrack}
                onChange={(e) => setExperienceTrack(e.target.value as 'student_fresher' | 'junior' | 'mid')}
                className="min-h-[42px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="student_fresher">Student / Fresher</option>
                <option value="junior">Junior (0–2 Years)</option>
                <option value="mid">Mid-Level</option>
              </select>
            </div>

            {evaluationMode === 'role' && (
              <div>
                <label htmlFor="results-role-select" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Target Career Role
                </label>
                <select
                  id="results-role-select"
                  value={selectedRoleSlug}
                  onChange={(e) => setSelectedRoleSlug(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                >
                  {roles.map((role) => (
                    <option key={role.id} value={role.slug}>
                      {role.title} ({role.category})
                    </option>
                  ))}
                  {roles.length === 0 && <option value="">No roles loaded</option>}
                </select>
              </div>
            )}
          </div>

          {evaluationMode === 'job_description' && (
            <div className="mt-4 grid gap-4">
              <div>
                <label htmlFor="results-jd-title" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Job Title (Optional)
                </label>
                <input
                  id="results-jd-title"
                  type="text"
                  value={jobDescriptionTitle}
                  onChange={(e) => setJobDescriptionTitle(e.target.value)}
                  placeholder="e.g., Backend Engineering Intern"
                  className="min-h-[42px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="results-jd-text" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Job Description Text
                </label>
                <textarea
                  id="results-jd-text"
                  rows={4}
                  value={jobDescriptionText}
                  onChange={(e) => setJobDescriptionText(e.target.value)}
                  placeholder="Paste the role responsibilities and required skills here..."
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm leading-relaxed"
                />
              </div>
            </div>
          )}

          {evaluationMode === 'custom_skills' && (
            <div className="mt-4">
              <label htmlFor="results-custom-skills" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Custom Skill Requirements (comma-separated)
              </label>
              <input
                id="results-custom-skills"
                type="text"
                value={customSkillsInput}
                onChange={(e) => setCustomSkillsInput(e.target.value)}
                placeholder="e.g., Python, PostgreSQL, Docker, REST API, Communication"
                className="min-h-[42px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
            {resumes.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Upload a resume in the{' '}
                <Link to="/analyze" className="font-medium text-[var(--accent-primary)] underline">
                  Upload Studio
                </Link>{' '}
                or create one in the{' '}
                <Link to="/builder" className="font-medium text-[var(--accent-primary)] underline">
                  Resume Builder
                </Link>{' '}
                first.
              </p>
            ) : (
              <span className="text-xs text-[var(--text-secondary)]">
                All scores are computed deterministically on the Flask server and saved to your workspace history.
              </span>
            )}

            <button
              type="button"
              disabled={running || loading || !selectedResumeId || !selectedVersionId}
              onClick={() => void handleRunAnalysis()}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent-primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
            >
              {running ? <RefreshCw size={16} className="animate-spin" aria-hidden="true" /> : <Target size={16} aria-hidden="true" />}
              <span>{running ? 'Evaluating...' : 'Run Evaluation'}</span>
            </button>
          </div>
        </section>
      )}

      {/* Loading Skeleton */}
      {(loading || running) && !analysis && (
        <div aria-busy="true" aria-label="Loading evaluation" className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-36 animate-pulse rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6" />
        </div>
      )}

      {/* Persisted Analysis Dashboard */}
      {analysis && (
        <div className="space-y-8">
          {/* Score Summary Strip */}
          <div className={`grid gap-6 ${showJobMatchCard ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <span className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
                Resume Quality Score
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-5xl font-bold tracking-tight text-[var(--text-primary)]">
                  {analysis.quality_score}
                </span>
                <span className="font-mono-tabular text-base text-[var(--text-secondary)]">/ 100</span>
              </div>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Weighted across structure, skills, education, projects, contact info, and completeness.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <span className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
                ATS Compatibility Estimate
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-5xl font-bold tracking-tight text-[var(--accent-secondary-ink)]">
                  {analysis.ats_estimate}
                </span>
                <span className="font-mono-tabular text-base text-[var(--text-secondary)]">/ 100</span>
              </div>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Deterministic estimate of parseability, standard headings, skill density, and readability.
              </p>
            </div>

            {showJobMatchCard ? (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
                <span className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
                  Job Match Score · {analysis.job_role_title || 'Target Criteria'}
                </span>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-mono-tabular text-5xl font-bold tracking-tight text-[var(--status-success)]">
                    {Math.round(analysis.skill_match_pct ?? 0)}%
                  </span>
                </div>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  Evidence-backed weighted comparison against evaluated role or job requirements.
                </p>
              </div>
            ) : (
              analysis.job_role_title && (
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:col-span-2">
                  <span className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
                    Job Match Score · {analysis.job_role_title}
                  </span>
                  <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                    Not calculated — no recognized technical or soft-skill keywords were detected in the supplied description.
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    ResumeIQ never invents match percentages when no measurable skill requirements are extracted. Try Custom Skills mode for niche terms.
                  </p>
                </div>
              )
            )}
          </div>

          {/* Quality Breakdown & ATS Audit */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <h2 className="mb-4 text-base font-semibold">Quality Category Breakdown</h2>
              <div className="space-y-4">
                {Object.entries({
                  'Structure & Format': analysis.quality_breakdown.structure,
                  'Technical Skills': analysis.quality_breakdown.skills,
                  Education: analysis.quality_breakdown.education,
                  'Projects & Portfolio': analysis.quality_breakdown.projects,
                  'Contact Information': analysis.quality_breakdown.contact,
                  'Completeness & Action Verbs': analysis.quality_breakdown.completeness,
                }).map(([name, cat]) => (
                  <div key={name} className="space-y-1.5 border-b border-[var(--border-hairline)] pb-3 last:border-b-0 last:pb-0">
                    <div className="flex justify-between text-xs font-medium">
                      <span>{name}</span>
                      <span className="font-mono-tabular font-semibold">
                        {cat.score} / {cat.max_score} pts
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      <div
                        className="h-full bg-[var(--accent-primary)] transition-all"
                        style={{ width: `${cat.max_score > 0 ? (cat.score / cat.max_score) * 100 : 0}%` }}
                      />
                    </div>
                    {cat.strengths.map((s, idx) => (
                      <p key={`s-${idx}`} className="text-[11px] text-[var(--status-success)]">
                        Strength: {s}
                      </p>
                    ))}
                    {cat.deductions.map((d, idx) => (
                      <p key={`d-${idx}`} className="text-[11px] text-[var(--status-danger)]">
                        Deduction: {d}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <h2 className="mb-4 text-base font-semibold">ATS Parseability Breakdown</h2>
              <div className="divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-xs">
                <div className="flex justify-between px-4 py-3">
                  <span>Text Extract Parseability (30%)</span>
                  <span className="font-bold">{analysis.ats_breakdown.parseability_score} / 30</span>
                </div>
                <div className="flex justify-between px-4 py-3">
                  <span>Standard Section Headings (20%)</span>
                  <span className="font-bold">{analysis.ats_breakdown.headings_score} / 20</span>
                </div>
                <div className="flex justify-between px-4 py-3">
                  <span>Skill Keyword Density (35%)</span>
                  <span className="font-bold">{analysis.ats_breakdown.skill_density_score} / 35</span>
                </div>
                <div className="flex justify-between px-4 py-3">
                  <span>Format &amp; Readability (15%)</span>
                  <span className="font-bold">{analysis.ats_breakdown.readability_score} / 15</span>
                </div>
              </div>

              <div className="mt-5 space-y-2 text-xs text-[var(--text-secondary)]">
                <h3 className="font-semibold text-[var(--text-primary)]">Evaluation Notes</h3>
                <ul className="space-y-1.5">
                  {analysis.ats_breakdown.notes.map((note, idx) => (
                    <li key={idx}>• {note}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Skill Competency & Gap Analysis */}
          {analysis.skill_matches.length > 0 && (
            <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Skill Evidence &amp; Keyword Gaps</h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Keywords marked not found were absent from the extracted resume text; this does not prove you lack those skills.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Filter skill matches"
                  className="inline-flex flex-wrap gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
                >
                  {(
                    [
                      { key: 'all', label: `All (${skillCounts.all})` },
                      { key: 'matched', label: `Matched (${skillCounts.matched})` },
                      { key: 'synonym_matched', label: `Related (${skillCounts.synonym_matched})` },
                      { key: 'missing', label: `Not in Text (${skillCounts.missing})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      aria-pressed={skillFilter === tab.key}
                      onClick={() => setSkillFilter(tab.key)}
                      className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        skillFilter === tab.key
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSkills.map((skill, idx) => {
                  const isMatched = skill.match_status === 'matched';
                  const isSynonym = skill.match_status === 'synonym_matched';
                  return (
                    <div
                      key={`${skill.canonical_key}-${idx}`}
                      className={`rounded-lg border p-4 text-xs ${
                        isMatched
                          ? 'border-[var(--status-success)]/35 bg-[var(--status-success-bg)]'
                          : isSynonym
                            ? 'border-[var(--status-warning)]/35 bg-[var(--status-warning-bg)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">{skill.skill_name}</span>
                        <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                          {skill.requirement_level === 'mandatory' ? 'Required' : 'Preferred'}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 font-medium">
                        {isMatched ? (
                          <CheckCircle2 size={13} className="shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                        ) : (
                          <HelpCircle size={13} className="shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                        )}
                        <span
                          className={
                            isMatched
                              ? 'text-[var(--status-success)]'
                              : isSynonym
                                ? 'text-[var(--status-warning)]'
                                : 'text-[var(--text-secondary)]'
                          }
                        >
                          {isMatched
                            ? `Matched${skill.evidence_section ? ` · ${skill.evidence_section}` : ''}`
                            : isSynonym
                              ? `Related skill found${skill.evidence_section ? ` · ${skill.evidence_section}` : ''}`
                              : 'Not found in resume text'}
                        </span>
                      </div>
                      {skill.evidence_snippet ? (
                        <p className="mt-2 text-[11px] text-[var(--text-primary)] italic">
                          &ldquo;{skill.evidence_snippet}&rdquo;
                        </p>
                      ) : (
                        <p className="mt-2 text-[11px] text-[var(--text-secondary)]">{skill.status_note}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Prioritized Recommendations */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Prioritized Recommendations</h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Section-specific improvements traced directly to your resume evidence and evaluated score deductions.
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter recommendations by priority"
                className="inline-flex flex-wrap gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
              >
                {(
                  [
                    { key: 'all', label: `All (${priorityCounts.all})` },
                    { key: 'high', label: `High (${priorityCounts.high})` },
                    { key: 'medium', label: `Medium (${priorityCounts.medium})` },
                    { key: 'low', label: `Low (${priorityCounts.low})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={priorityFilter === tab.key}
                    onClick={() => setPriorityFilter(tab.key)}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      priorityFilter === tab.key
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {filteredRecommendations.map((rec) => (
                <article key={rec.id} className="py-5 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <span
                      className={`font-mono-tabular font-semibold ${
                        rec.priority === 'high'
                          ? 'text-[var(--status-danger)]'
                          : rec.priority === 'medium'
                            ? 'text-[var(--status-warning)]'
                            : 'text-[var(--accent-secondary-ink)]'
                      }`}
                    >
                      {rec.priority.toUpperCase()} PRIORITY
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[var(--text-primary)]">{rec.category}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">{rec.issue}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    <strong className="font-medium text-[var(--text-primary)]">Observed Evidence:</strong> {rec.evidence}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{rec.why_it_matters}</p>

                  <div className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-xs">
                    <p>
                      <strong className="font-semibold text-[var(--text-primary)]">Recommended Action: </strong>
                      <span className="text-[var(--text-secondary)]">{rec.suggested_improvement}</span>
                    </p>
                    {rec.example_rewrite && (
                      <div className="mt-2 border-t border-[var(--border-hairline)] pt-2">
                        <span className="font-medium text-[var(--status-success)]">Practical Example Pattern:</span>
                        <pre className="mt-1 whitespace-pre-wrap font-sans text-xs text-[var(--text-primary)]">
                          {rec.example_rewrite}
                        </pre>
                      </div>
                    )}
                  </div>
                </article>
              ))}
              {filteredRecommendations.length === 0 && (
                <p className="py-6 text-xs text-[var(--text-secondary)]">
                  No recommendations match this filter.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
