import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileEdit,
  HelpCircle,
  MessageSquare,
  RefreshCw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import {
  askAnalysisAssistant,
  downloadAnalysisPdf,
  downloadResumePdf,
  fetchAnalysisDetail,
  fetchJobRoles,
  fetchWorkspaceResumes,
  runResumeAnalysis,
} from '../services/apiClient';
import type {
  AnalysisDetail,
  AssistantResponse,
  ExperienceTrack,
  JobRoleSummary,
  ResumeListItem,
  RunAnalysisRequest,
} from '../types/api';

type EvaluationMode = 'general' | 'role' | 'job_description' | 'custom_skills';
type SkillFilter = 'all' | 'matched' | 'synonym_matched' | 'missing';
type PriorityFilter = 'all' | 'high' | 'medium' | 'low';
type FindingSeverityFilter = 'all' | 'high_crit' | 'medium' | 'low' | 'suggestion' | 'positive';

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
  const [experienceTrack, setExperienceTrack] = useState<ExperienceTrack>('student_fresher');

  const [showRunner, setShowRunner] = useState<boolean>(!analysisId);
  const [skillFilter, setSkillFilter] = useState<SkillFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [findingFilter, setFindingFilter] = useState<FindingSeverityFilter>('all');

  const [assistantQuestion, setAssistantQuestion] = useState<string>('');
  const [assistantLoading, setAssistantLoading] = useState<boolean>(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [assistantResponse, setAssistantResponse] = useState<AssistantResponse | null>(null);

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
          setAssistantResponse(null);
          setAssistantError(null);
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

  const hasStructureScore = typeof analysis?.structure_score === 'number';
  const findingsList = useMemo(() => analysis?.findings ?? [], [analysis]);
  const positiveValidations = useMemo(() => analysis?.positive_validations ?? [], [analysis]);

  const findingCounts = useMemo(() => {
    const highCrit = findingsList.filter((f) => f.severity === 'critical' || f.severity === 'high').length;
    const medium = findingsList.filter((f) => f.severity === 'medium').length;
    const low = findingsList.filter((f) => f.severity === 'low').length;
    const suggestion = findingsList.filter((f) => f.severity === 'suggestion').length;
    const positive = findingsList.filter((f) => f.severity === 'positive' || f.severity === 'info').length;
    return { all: findingsList.length, highCrit, medium, low, suggestion, positive };
  }, [findingsList]);

  const filteredFindings = useMemo(() => {
    if (findingFilter === 'high_crit') {
      return findingsList.filter((f) => f.severity === 'critical' || f.severity === 'high');
    }
    if (findingFilter === 'medium') {
      return findingsList.filter((f) => f.severity === 'medium');
    }
    if (findingFilter === 'low') {
      return findingsList.filter((f) => f.severity === 'low');
    }
    if (findingFilter === 'suggestion') {
      return findingsList.filter((f) => f.severity === 'suggestion');
    }
    if (findingFilter === 'positive') {
      return findingsList.filter((f) => f.severity === 'positive' || f.severity === 'info');
    }
    return findingsList;
  }, [findingsList, findingFilter]);

  const handleAskAssistant = async (overrideQuestion?: string) => {
    if (!analysis) return;
    const q = (overrideQuestion ?? assistantQuestion).trim();
    if (q.length < 2) {
      setAssistantError('Enter a question about this resume evaluation (at least 2 characters).');
      return;
    }
    if (overrideQuestion) {
      setAssistantQuestion(overrideQuestion);
    }
    setAssistantLoading(true);
    setAssistantError(null);
    try {
      const resp = await askAnalysisAssistant(analysis.analysis_id, q);
      setAssistantResponse(resp);
    } catch (err) {
      setAssistantError(
        err instanceof Error ? err.message : 'Could not retrieve a grounded response right now. Please retry.',
      );
    } finally {
      setAssistantLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="font-mono-tabular font-semibold text-[var(--accent-powder-ink)]">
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
          <h1 className="mt-1.5 font-display text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Analysis Workspace
          </h1>
          <p className="mt-1.5 max-w-[70ch] text-sm text-[var(--text-secondary)]">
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
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--status-danger)]/40 bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--status-danger)] hover:bg-[var(--bg-elevated)]"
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
                onChange={(e) => setExperienceTrack(e.target.value as ExperienceTrack)}
                className="min-h-[42px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="student_fresher">Student / Fresher</option>
                <option value="internship">Internship Candidate</option>
                <option value="research">Academic / Research</option>
                <option value="career_change">Career Transition</option>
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
          <div
            className={`grid gap-5 ${
              showJobMatchCard && hasStructureScore
                ? 'sm:grid-cols-2 lg:grid-cols-4'
                : showJobMatchCard || hasStructureScore
                  ? 'sm:grid-cols-3'
                  : 'sm:grid-cols-2'
            }`}
          >
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-powder-soft)]/70 p-6">
              <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-powder-ink)]">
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

            {hasStructureScore && (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
                <span className="font-mono-tabular text-xs font-semibold text-[var(--text-secondary)]">
                  Resume Structure Score
                </span>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-mono-tabular text-5xl font-bold tracking-tight text-[var(--text-primary)]">
                    {analysis.structure_score}
                  </span>
                  <span className="font-mono-tabular text-base text-[var(--text-secondary)]">/ 100</span>
                </div>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  Evaluates section clarity, core section coverage, chronology order, and readable length.
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-lavender-soft)]/70 p-6">
              <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-secondary-ink)]">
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
              {typeof analysis.extraction_confidence === 'number' && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-2 font-mono-tabular text-[11px]">
                  <span className="text-[var(--text-secondary)]">Extraction:</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {Math.round(analysis.extraction_confidence * 100)}%
                  </span>
                  {analysis.extraction_confidence_status && (
                    <span className="text-[var(--accent-secondary-ink)] font-semibold">
                      {analysis.extraction_confidence_status}
                    </span>
                  )}
                </div>
              )}
            </div>

            {showJobMatchCard ? (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-peach-soft)]/75 p-6">
                <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-peach-ink)]">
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
                {analysis.job_match_breakdown && (
                  <div className="mt-2.5 space-y-1 border-t border-[var(--border-hairline)] pt-2 font-mono-tabular text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">Mandatory Gate:</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {analysis.job_match_breakdown.mandatory_eligibility_status}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--text-secondary)]">
                      <span>Required Matched:</span>
                      <span>
                        {analysis.job_match_breakdown.mandatory_matched_count} / {analysis.job_match_breakdown.mandatory_total_count}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              analysis.job_role_title && (
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-peach-soft)]/60 p-6 sm:col-span-2 lg:col-span-4">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-peach-ink)]">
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

          {/* 8-Dimension Independent Evaluation Profile & Hybrid Engine Metadata */}
          {(analysis.independent_scores || analysis.hybrid_metadata) && (
            <section
              aria-label="8-Dimension Independent Evaluation Profile"
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">8-Dimension Independent Evaluation Profile</h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Eight independent, evidence-backed measurements computed for track{' '}
                    <span className="font-mono-tabular text-[var(--text-primary)]">{analysis.experience_track}</span>.
                  </p>
                </div>
                {analysis.hybrid_metadata && (
                  <div className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                    <span>{analysis.engine_version}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="text-[var(--accent-secondary-ink)]">
                      {analysis.hybrid_metadata.semantic_mode === 'huggingface_local'
                        ? `Local HF (${analysis.hybrid_metadata.model_name})`
                        : `TF-IDF Cosine (${analysis.hybrid_metadata.model_name})`}
                    </span>
                  </div>
                )}
              </div>

              {analysis.independent_scores && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: 'Resume Quality',
                      value: `${analysis.independent_scores.quality_score} / 100`,
                    },
                    {
                      label: 'ATS Compatibility',
                      value: `${analysis.independent_scores.ats_compatibility_score} / 100`,
                    },
                    {
                      label: showJobMatchCard ? 'Role / JD Match' : 'Role / JD Fit',
                      value:
                        analysis.independent_scores.job_match_score !== null &&
                        analysis.independent_scores.job_match_score !== undefined
                          ? `${Math.round(analysis.independent_scores.job_match_score)}%`
                          : 'Not Evaluated',
                    },
                    {
                      label: 'Technical Skills Proof',
                      value: `${analysis.independent_scores.technical_skills_score} / 100`,
                    },
                    {
                      label: 'Experience & Project Depth',
                      value: `${analysis.independent_scores.experience_relevance_score} / 100`,
                    },
                    {
                      label: 'Education Verification',
                      value: `${analysis.independent_scores.education_relevance_score} / 100`,
                    },
                    {
                      label: 'Extraction Confidence',
                      value: `${analysis.independent_scores.extraction_confidence_pct}%`,
                    },
                    {
                      label: 'Structure Validation',
                      value: `${analysis.independent_scores.structure_validation_score} / 100`,
                    },
                  ].map((dim) => (
                    <div
                      key={dim.label}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
                    >
                      <span className="text-xs text-[var(--text-secondary)]">{dim.label}</span>
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
                        {dim.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {analysis.hybrid_metadata && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-secondary)]">
                  <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-[11px]">
                    <span>
                      Semantic Context Similarity:{' '}
                      <strong className="text-[var(--text-primary)]">
                        {analysis.hybrid_metadata.semantic_similarity_pct !== null
                          ? `${Math.round(analysis.hybrid_metadata.semantic_similarity_pct)}%`
                          : 'Not evaluated'}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Demonstrated Skill Proof Ratio:{' '}
                      <strong className="text-[var(--text-primary)]">
                        {Math.round(analysis.hybrid_metadata.skill_evidence_ratio * 100)}%
                      </strong>
                    </span>
                  </div>
                  {analysis.hybrid_metadata.contextual_notes.length > 0 && (
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {analysis.hybrid_metadata.contextual_notes[0]}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}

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
                        className="h-full rounded-full bg-[var(--accent-secondary)] transition-all"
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

              {analysis.structure_breakdown && (
                <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
                  <h3 className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                    Structure &amp; Confidence Sub-Metrics
                  </h3>
                  <div className="grid grid-cols-3 gap-2 font-mono-tabular text-[11px]">
                    <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5">
                      <div className="text-[var(--text-secondary)]">Headings</div>
                      <div className="mt-0.5 font-bold">{analysis.structure_breakdown.heading_clarity_score} / 35</div>
                    </div>
                    <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5">
                      <div className="text-[var(--text-secondary)]">Completeness</div>
                      <div className="mt-0.5 font-bold">{analysis.structure_breakdown.section_completeness_score} / 40</div>
                    </div>
                    <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5">
                      <div className="text-[var(--text-secondary)]">Chronology</div>
                      <div className="mt-0.5 font-bold">{analysis.structure_breakdown.chronology_and_length_score} / 25</div>
                    </div>
                  </div>
                  {analysis.structure_breakdown.missing_core_sections.length > 0 && (
                    <p className="mt-2 text-[11px] text-[var(--status-warning)]">
                      Missing core sections for track: {analysis.structure_breakdown.missing_core_sections.join(', ')}
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Deterministic Consistency, Date & Writing Audit */}
          {(findingsList.length > 0 || positiveValidations.length > 0) && (
            <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Consistency, Date &amp; Writing Audit</h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Rule-verified factual contradictions, date formatting checks, syntax anomalies, and verified strengths ({analysis.rule_set_version ?? 'ResumeIQ-ATS-KB-2026.1'}).
                  </p>
                </div>

                {findingsList.length > 0 && (
                  <div
                    role="group"
                    aria-label="Filter audit findings by severity"
                    className="inline-flex flex-wrap gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
                  >
                    {(
                      [
                        { key: 'all', label: `All (${findingCounts.all})` },
                        { key: 'high_crit', label: `Critical / High (${findingCounts.highCrit})` },
                        { key: 'medium', label: `Medium (${findingCounts.medium})` },
                        { key: 'low', label: `Low (${findingCounts.low})` },
                        { key: 'suggestion', label: `Suggestion (${findingCounts.suggestion})` },
                        { key: 'positive', label: `Positive (${findingCounts.positive})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        aria-pressed={findingFilter === tab.key}
                        onClick={() => setFindingFilter(tab.key)}
                        className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          findingFilter === tab.key
                            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {positiveValidations.length > 0 && (
                <div className="mb-4 rounded-lg border border-[var(--status-success)]/30 bg-[var(--status-success-bg)] p-4">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--status-success)]">
                    <ShieldCheck size={15} aria-hidden="true" />
                    <span>Verified Resume Strengths</span>
                  </div>
                  <ul className="grid gap-1.5 text-xs text-[var(--text-primary)] sm:grid-cols-2">
                    {positiveValidations.map((pv, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                        <span>{pv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {filteredFindings.length > 0 ? (
                <div className="space-y-3">
                  {filteredFindings.map((finding, idx) => {
                    const isHigh = finding.severity === 'critical' || finding.severity === 'high';
                    const isMed = finding.severity === 'medium';
                    const isSuggestion = finding.severity === 'suggestion';
                    const isPositive = finding.severity === 'positive' || finding.severity === 'info';
                    const toneClass = isHigh
                      ? 'text-[var(--status-danger)]'
                      : isMed
                        ? 'text-[var(--status-warning)]'
                        : isSuggestion
                          ? 'text-[var(--accent-primary-ink)]'
                          : isPositive
                            ? 'text-[var(--status-success)]'
                            : 'text-[var(--accent-secondary-ink)]';
                    return (
                      <article
                        key={`${finding.issue_id}-${idx}`}
                        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {isPositive ? (
                              <CheckCircle2 size={14} aria-hidden="true" className={toneClass} />
                            ) : (
                              <AlertTriangle size={14} aria-hidden="true" className={toneClass} />
                            )}
                            <span className={`font-mono-tabular text-[11px] font-bold ${toneClass}`}>
                              {finding.severity.toUpperCase()}
                            </span>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {finding.finding_label}
                            </span>
                          </div>
                          <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                            {finding.location_detail
                              ? `${finding.location_detail} · `
                              : ''}
                            {finding.affected_section} · {Math.round(finding.confidence * 100)}% conf.
                          </span>
                        </div>
                        <p className="mt-2 text-[var(--text-secondary)]">{finding.explanation}</p>
                        <div className="mt-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-[11px] text-[var(--text-primary)]">
                          Evidence: {finding.evidence_text}
                        </div>
                        <p className="mt-2 text-[var(--text-primary)]">
                          <strong>Suggested fix: </strong>
                          <span className="text-[var(--text-secondary)]">{finding.suggested_improvement}</span>
                        </p>
                        {finding.improved_example && (
                          <div className="mt-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-[11px] text-[var(--status-success)]">
                            <strong>Example improvement: </strong>
                            <span className="text-[var(--text-primary)]">{finding.improved_example}</span>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">
                  No audit warnings in this severity filter.
                </p>
              )}
            </section>
          )}

          {/* Skill Proof & Listing Audit (Demonstrated vs. Listed-Only) */}
          {analysis.skill_evidence_summary && analysis.skill_evidence_summary.total_unique_skills > 0 && (
            <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <h2 className="text-base font-semibold">Skill Proof &amp; Listing Audit</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Separates skills demonstrated in Summary, Projects, Research, or Experience bullets from skills only listed in your Skills block.
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div className="font-mono-tabular text-[11px] font-semibold text-[var(--status-success)]">
                    Demonstrated in Work ({analysis.skill_evidence_summary.demonstrated_skills.length})
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-primary)]">
                    {analysis.skill_evidence_summary.demonstrated_skills.length > 0
                      ? analysis.skill_evidence_summary.demonstrated_skills.join(', ')
                      : 'None detected in project/experience text yet.'}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--status-warning)]/35 bg-[var(--status-warning-bg)] p-4">
                  <div className="font-mono-tabular text-[11px] font-semibold text-[var(--status-warning)]">
                    Demonstrated Outside Skills Section ({analysis.skill_evidence_summary.demonstrated_not_listed.length})
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-primary)]">
                    {analysis.skill_evidence_summary.demonstrated_not_listed.length > 0
                      ? `${analysis.skill_evidence_summary.demonstrated_not_listed.join(', ')} — consider listing explicitly under Technical Skills.`
                      : 'All demonstrated skills are already reflected in your Skills section.'}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div className="font-mono-tabular text-[11px] font-semibold text-[var(--text-secondary)]">
                    Listed Only ({analysis.skill_evidence_summary.listed_only_skills.length})
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {analysis.skill_evidence_summary.listed_only_skills.length > 0
                      ? `${analysis.skill_evidence_summary.listed_only_skills.join(', ')} — add concrete project or internship bullets showing how you applied these.`
                      : 'Every listed skill is backed by project or experience evidence.'}
                  </p>
                </div>
              </div>
            </section>
          )}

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

          {/* Grounded Analysis Assistant */}
          <section
            aria-label="Grounded Analysis Assistant"
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <MessageSquare size={16} className="text-[var(--accent-primary)]" aria-hidden="true" />
                  <h2 className="text-base font-semibold">Grounded Analysis Assistant</h2>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Ask questions about your scores, audit findings, demonstrated vs. unlisted skills, or honest bullet improvements. Answers cite only this persisted evaluation and the ResumeIQ ATS Knowledge Base.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(
                assistantResponse?.suggested_prompts ?? [
                  'What critical issues or contradictions should I fix first?',
                  'Which demonstrated skills are missing from my Skills section?',
                  'Why did I receive these Quality, Structure, and ATS scores?',
                ]
              ).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={assistantLoading}
                  onClick={() => void handleAskAssistant(prompt)}
                  className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-left text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAskAssistant();
              }}
              className="mt-4 flex flex-wrap gap-2.5"
            >
              <label htmlFor="assistant-question-input" className="sr-only">
                Ask a question about this resume evaluation
              </label>
              <input
                id="assistant-question-input"
                type="text"
                value={assistantQuestion}
                onChange={(e) => setAssistantQuestion(e.target.value)}
                placeholder="Ask why a score changed, what to fix first, or which skills need evidence..."
                className="min-h-[42px] min-w-[240px] flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={assistantLoading}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
              >
                <Send size={14} aria-hidden="true" />
                <span>{assistantLoading ? 'Checking Evidence...' : 'Ask Assistant'}</span>
              </button>
            </form>

            {assistantError && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-[var(--status-danger)]/40 bg-[var(--status-danger-bg)] p-3 text-xs text-[var(--status-danger)]"
              >
                {assistantError}
              </div>
            )}

            {assistantResponse && (
              <div className="mt-4 space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-xs">
                <div className="whitespace-pre-line leading-relaxed text-[var(--text-primary)]">
                  {assistantResponse.answer}
                </div>

                {assistantResponse.evidence_used.length > 0 && (
                  <div className="border-t border-[var(--border-hairline)] pt-2.5">
                    <div className="mb-1 font-mono-tabular text-[11px] font-semibold text-[var(--accent-powder-ink)]">
                      Evidence Used From This Analysis
                    </div>
                    <ul className="space-y-1 text-[var(--text-secondary)]">
                      {assistantResponse.evidence_used.map((ev, idx) => (
                        <li key={idx}>• {ev}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {assistantResponse.cited_rules.length > 0 && (
                  <div className="border-t border-[var(--border-hairline)] pt-2.5">
                    <div className="mb-1 font-mono-tabular text-[11px] font-semibold text-[var(--accent-secondary-ink)]">
                      Cited Knowledge Base Rules
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {assistantResponse.cited_rules.map((rule) => (
                        <span
                          key={rule.rule_id}
                          className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono-tabular text-[11px] text-[var(--text-primary)]"
                        >
                          {rule.rule_id}: {rule.title} ({rule.confidence_tier})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <p className="border-t border-[var(--border-hairline)] pt-2 text-[11px] text-[var(--text-secondary)]">
                  {assistantResponse.grounding_notice}
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
