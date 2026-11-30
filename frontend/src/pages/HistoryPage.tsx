import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Download,
  FileText,
  RefreshCw,
  Search,
  Trash2,
  Trophy,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { deleteAnalysis, downloadAnalysisPdf, fetchWorkspaceAnalyses } from '../services/apiClient';
import type { AnalysisSummary } from '../types/api';

type HistoryFilter = 'all' | 'with_job_match' | 'general_only';

export function HistoryPage() {
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterMode, setFilterMode] = useState<HistoryFilter>('all');
  const [targetDeleteId, setTargetDeleteId] = useState<string | null>(null);
  const [busyDelete, setBusyDelete] = useState<boolean>(false);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchWorkspaceAnalyses();
      setAnalyses(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load analysis history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const handleDeleteConfirm = async () => {
    if (!targetDeleteId) return;
    setBusyDelete(true);
    setError(null);
    try {
      await deleteAnalysis(targetDeleteId);
      setAnalyses((prev) => prev.filter((item) => item.analysis_id !== targetDeleteId));
      setTargetDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete analysis record. Please retry.');
    } finally {
      setBusyDelete(false);
    }
  };

  const handleDownloadPdf = async (analysisId: string, title: string) => {
    setExportingId(analysisId);
    setError(null);
    try {
      const safeStem = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'analysis';
      await downloadAnalysisPdf(analysisId, `${safeStem}_report.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download the PDF report right now.');
    } finally {
      setExportingId(null);
    }
  };

  const metrics = useMemo(() => {
    if (analyses.length === 0) {
      return {
        total: 0,
        highestQuality: null as number | null,
        latestAts: null as number | null,
        avgJobMatch: null as number | null,
        jobMatchCount: 0,
      };
    }

    const highestQuality = Math.max(...analyses.map((a) => a.quality_score));
    const latestAts = analyses[0].ats_estimate;
    const jobMatched = analyses.filter(
      (a) => a.has_job_match && a.skill_match_pct !== null && a.skill_match_pct !== undefined,
    );
    const avgJobMatch =
      jobMatched.length > 0
        ? Math.round(jobMatched.reduce((sum, item) => sum + (item.skill_match_pct ?? 0), 0) / jobMatched.length)
        : null;

    return {
      total: analyses.length,
      highestQuality,
      latestAts,
      avgJobMatch,
      jobMatchCount: jobMatched.length,
    };
  }, [analyses]);

  // Real database-backed improvement progress per resume (only when 2+ analyses exist for the same resume)
  const resumeProgress = useMemo(() => {
    const byResume = new Map<string, AnalysisSummary[]>();
    for (const item of analyses) {
      const list = byResume.get(item.resume_id) ?? [];
      list.push(item);
      byResume.set(item.resume_id, list);
    }

    const deltas: Array<{
      resumeId: string;
      resumeTitle: string;
      runsCount: number;
      firstQuality: number;
      latestQuality: number;
      delta: number;
      latestAnalysisId: string;
    }> = [];

    for (const [resumeId, items] of byResume.entries()) {
      if (items.length < 2) continue;
      const chronological = [...items].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
      const first = chronological[0];
      const latest = chronological[chronological.length - 1];
      deltas.push({
        resumeId,
        resumeTitle: latest.resume_title,
        runsCount: chronological.length,
        firstQuality: first.quality_score,
        latestQuality: latest.quality_score,
        delta: latest.quality_score - first.quality_score,
        latestAnalysisId: latest.analysis_id,
      });
    }
    return deltas;
  }, [analyses]);

  const filteredAnalyses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return analyses.filter((item) => {
      if (filterMode === 'with_job_match' && (!item.has_job_match || item.skill_match_pct === null)) {
        return false;
      }
      if (filterMode === 'general_only' && item.has_job_match && item.skill_match_pct !== null) {
        return false;
      }
      if (!query) return true;
      return (
        item.resume_title.toLowerCase().includes(query) ||
        (item.job_role_title ?? 'general audit').toLowerCase().includes(query)
      );
    });
  }, [analyses, filterMode, searchQuery]);

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-powder-ink)]">
            Analytics &amp; Saved Evaluations
          </span>
          <h1 className="mt-1.5 font-display text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Resume Version &amp; Analysis History
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Track persisted Resume Quality Scores, ATS Compatibility Estimates, optional Job Match evaluations, and export PDF audit reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadHistory()}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium hover:border-[var(--accent-primary)] disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <Link
            to="/results"
            className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            Run New Evaluation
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
            onClick={() => void loadHistory()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--status-danger)]/40 bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--status-danger)] hover:bg-[var(--bg-elevated)]"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Database-backed KPI Strip */}
      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <span className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
            Saved Analyses
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-tabular text-3xl font-bold text-[var(--text-primary)]">
              {loading ? '—' : metrics.total}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">in workspace</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-powder-soft)]/70 p-5">
          <span className="font-mono-tabular text-xs font-medium text-[var(--accent-powder-ink)]">
            Highest Quality Score
          </span>
          <div className="mt-2 flex items-baseline gap-1.5">
            {loading ? (
              <span className="font-mono-tabular text-3xl font-bold text-[var(--text-secondary)]">—</span>
            ) : metrics.highestQuality !== null ? (
              <>
                <span className="font-mono-tabular text-3xl font-bold text-[var(--accent-primary)]">
                  {metrics.highestQuality}
                </span>
                <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">/ 100</span>
              </>
            ) : (
              <span className="text-base font-medium text-[var(--text-secondary)]">Unavailable</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-lavender-soft)]/70 p-5">
          <span className="font-mono-tabular text-xs font-medium text-[var(--accent-secondary-ink)]">
            Latest ATS Estimate
          </span>
          <div className="mt-2 flex items-baseline gap-1.5">
            {loading ? (
              <span className="font-mono-tabular text-3xl font-bold text-[var(--text-secondary)]">—</span>
            ) : metrics.latestAts !== null ? (
              <>
                <span className="font-mono-tabular text-3xl font-bold text-[var(--accent-secondary-ink)]">
                  {metrics.latestAts}
                </span>
                <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">/ 100</span>
              </>
            ) : (
              <span className="text-base font-medium text-[var(--text-secondary)]">Unavailable</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-peach-soft)]/75 p-5">
          <span className="font-mono-tabular text-xs font-medium text-[var(--accent-peach-ink)]">
            Average Job Match
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            {loading ? (
              <span className="font-mono-tabular text-3xl font-bold text-[var(--text-secondary)]">—</span>
            ) : metrics.avgJobMatch !== null ? (
              <>
                <span className="font-mono-tabular text-3xl font-bold text-[var(--status-success)]">
                  {metrics.avgJobMatch}%
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  across {metrics.jobMatchCount} evaluated
                </span>
              </>
            ) : (
              <span className="text-base font-medium text-[var(--text-secondary)]">Not evaluated</span>
            )}
          </div>
        </div>
      </div>

      {/* Real Improvement Progress (shown only when a resume has 2+ persisted analyses) */}
      {resumeProgress.length > 0 && (
        <section className="mb-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <h2 className="mb-3 text-base font-semibold">Resume Improvement Progress</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resumeProgress.map((prog) => (
              <div
                key={prog.resumeId}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="min-w-0">
                  <Link
                    to={`/results/${prog.latestAnalysisId}`}
                    className="block truncate text-sm font-semibold hover:text-[var(--accent-primary)]"
                  >
                    {prog.resumeTitle}
                  </Link>
                  <p className="mt-0.5 font-mono-tabular text-xs text-[var(--text-secondary)]">
                    {prog.runsCount} runs · {prog.firstQuality} → {prog.latestQuality} / 100
                  </p>
                </div>
                <span
                  className={`shrink-0 font-mono-tabular text-sm font-bold ${
                    prog.delta > 0
                      ? 'text-[var(--status-success)]'
                      : prog.delta < 0
                        ? 'text-[var(--status-danger)]'
                        : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {prog.delta > 0 ? `+${prog.delta}` : prog.delta} pts
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Analysis History Table */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Persisted Analysis Records</h2>

          {analyses.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <label htmlFor="history-search" className="sr-only">
                  Filter saved analyses
                </label>
                <Search
                  size={14}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-secondary)]"
                />
                <input
                  id="history-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search resume or target..."
                  className="min-h-[38px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] py-1.5 pr-3 pl-8 text-xs text-[var(--text-primary)]"
                />
              </div>

              <div
                role="group"
                aria-label="Filter history by evaluation type"
                className="inline-flex gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
              >
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'with_job_match', label: 'With Job Match' },
                    { key: 'general_only', label: 'General Audits' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.key}
                    type="button"
                    aria-pressed={filterMode === mode.key}
                    onClick={() => setFilterMode(mode.key)}
                    className={`min-h-[32px] rounded-md px-2.5 text-xs font-medium whitespace-nowrap ${
                      filterMode === mode.key
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div aria-busy="true" aria-label="Loading history records" className="space-y-3">
            {[1, 2, 3].map((row) => (
              <div key={row} className="h-12 animate-pulse rounded-lg bg-[var(--bg-canvas)]" />
            ))}
          </div>
        ) : filteredAnalyses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[var(--border-hairline)] font-mono-tabular text-xs text-[var(--text-secondary)]">
                <tr>
                  <th className="pb-3 font-semibold">Resume &amp; Version</th>
                  <th className="pb-3 font-semibold">Evaluation Target</th>
                  <th className="pb-3 text-right font-semibold">Quality</th>
                  <th className="pb-3 text-right font-semibold">Structure</th>
                  <th className="pb-3 text-right font-semibold">ATS Est.</th>
                  <th className="pb-3 text-right font-semibold">Job Match</th>
                  <th className="pb-3 text-right font-semibold">Feedback</th>
                  <th className="pb-3 font-semibold pl-4">Evaluated</th>
                  <th className="pb-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] font-mono-tabular text-xs">
                {filteredAnalyses.map((item) => (
                  <tr key={item.analysis_id} className="hover:bg-[var(--bg-canvas)]">
                    <td className="py-3.5 pr-3 font-sans">
                      <div className="flex items-center gap-2">
                        <FileText size={15} className="shrink-0 text-[var(--accent-secondary-ink)]" aria-hidden="true" />
                        <div>
                          <span className="font-semibold text-[var(--text-primary)]">{item.resume_title}</span>
                          <span className="ml-2 text-[11px] text-[var(--text-secondary)]">v{item.version_number}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-3 font-sans font-medium">
                      {item.job_role_title ?? (
                        <span className="text-[var(--text-secondary)]">General Audit</span>
                      )}
                    </td>
                    <td className="py-3.5 text-right font-bold text-[var(--accent-primary)]">
                      {item.quality_score} / 100
                    </td>
                    <td className="py-3.5 text-right font-bold text-[var(--text-primary)]">
                      {typeof item.structure_score === 'number' ? `${item.structure_score} / 100` : '—'}
                    </td>
                    <td className="py-3.5 text-right font-bold text-[var(--text-primary)]">
                      {item.ats_estimate} / 100
                    </td>
                    <td className="py-3.5 text-right font-bold">
                      {item.has_job_match && item.skill_match_pct !== null ? (
                        <span className="text-[var(--status-success)]">{Math.round(item.skill_match_pct)}%</span>
                      ) : (
                        <span className="font-sans font-normal text-[var(--text-secondary)]">Not evaluated</span>
                      )}
                    </td>
                    <td className="py-3.5 text-right text-[var(--text-secondary)]">
                      {item.recommendations_count ?? 0}
                      {(item.high_priority_count ?? 0) > 0 && (
                        <span className="ml-1 text-[var(--status-danger)]">
                          ({item.high_priority_count} high)
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pl-4 text-[var(--text-secondary)] whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString()}{' '}
                      {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/results/${item.analysis_id}`}
                          className="inline-flex min-h-[34px] items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 font-sans font-medium hover:border-[var(--accent-primary)]"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          disabled={exportingId === item.analysis_id}
                          onClick={() => void handleDownloadPdf(item.analysis_id, item.resume_title)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 font-sans font-medium hover:bg-[var(--bg-elevated)] disabled:opacity-50"
                          title="Download Analysis PDF Report"
                        >
                          <Download size={13} aria-hidden="true" />
                          <span>{exportingId === item.analysis_id ? '...' : 'PDF'}</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete analysis for ${item.resume_title}`}
                          onClick={() => setTargetDeleteId(item.analysis_id)}
                          className="inline-flex min-h-[34px] items-center rounded-md border border-[var(--status-danger)]/40 bg-[var(--status-danger-bg)] px-2.5 font-sans font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger)] hover:text-white"
                          title="Delete Analysis"
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-8 text-center">
            <Trophy size={28} className="text-[var(--text-secondary)] opacity-60" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium">
              {analyses.length === 0 ? 'No saved analyses in this workspace yet' : 'No analyses match your current filter'}
            </p>
            <p className="mt-1 max-w-[44ch] text-xs text-[var(--text-secondary)]">
              {analyses.length === 0
                ? 'Upload or build a resume and run an evaluation to populate your history and downloadable PDF audit reports.'
                : 'Clear the search box or switch the filter tab to see all saved evaluations.'}
            </p>
            {analyses.length === 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <Link
                  to="/analyze"
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  Upload Resume
                </Link>
                <Link
                  to="/builder"
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-xs font-medium hover:border-[var(--accent-primary)]"
                >
                  Open Builder
                </Link>
              </div>
            )}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(targetDeleteId)}
        title="Delete Analysis Record?"
        description="This permanently removes the saved analysis snapshot, skill match breakdown, and recommendations from your active workspace. Your underlying resume remains untouched."
        confirmLabel="Confirm Delete"
        busy={busyDelete}
        onCancel={() => setTargetDeleteId(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
