import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { clearStoredWorkspaceToken } from '../services/apiClient';
import type { AnalysisDetail, AnalysisSummary } from '../types/api';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  clearStoredWorkspaceToken();
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function buildMockAnalysis(overrides: Partial<AnalysisDetail> = {}): AnalysisDetail {
  return {
    analysis_id: '00000000-0000-0000-0000-000000000101',
    resume_id: '00000000-0000-0000-0000-000000000201',
    version_id: '00000000-0000-0000-0000-000000000301',
    resume_title: 'Alex Portfolio Resume',
    version_number: 2,
    job_role_title: 'Backend Intern JD',
    experience_track: 'student_fresher',
    quality_score: 84,
    ats_estimate: 88,
    has_job_match: true,
    skill_match_pct: 78,
    quality_breakdown: {
      structure: { score: 17, max_score: 20, deductions: [], strengths: ['Clear headings.'] },
      skills: { score: 18, max_score: 20, deductions: [], strengths: ['Strong technical coverage.'] },
      education: { score: 15, max_score: 15, deductions: [], strengths: ['Degree and year present.'] },
      projects: { score: 12, max_score: 15, deductions: ['Add measurable outcome (-3 pts).'], strengths: [] },
      contact: { score: 10, max_score: 10, deductions: [], strengths: ['Contact verified.'] },
      completeness: { score: 12, max_score: 20, deductions: ['Add internship details.'], strengths: [] },
    },
    ats_breakdown: {
      parseability_score: 28,
      headings_score: 18,
      skill_density_score: 27,
      readability_score: 15,
      notes: ['Parseability index: 95% clean text extraction.'],
    },
    skill_matches: [
      {
        skill_name: 'Python',
        canonical_key: 'python',
        category: 'language',
        requirement_level: 'mandatory',
        match_status: 'matched',
        evidence_section: 'skills',
        evidence_snippet: 'Python, Flask, PostgreSQL',
        learning_priority: null,
        status_note: "Exact/alias match ('Python') detected in skills.",
      },
      {
        skill_name: 'SQL',
        canonical_key: 'sql',
        category: 'database',
        requirement_level: 'mandatory',
        match_status: 'synonym_matched',
        evidence_section: 'skills',
        evidence_snippet: 'PostgreSQL',
        learning_priority: 1,
        status_note: "Related skill 'PostgreSQL' detected.",
      },
      {
        skill_name: 'Docker',
        canonical_key: 'docker',
        category: 'cloud',
        requirement_level: 'mandatory',
        match_status: 'missing',
        evidence_section: null,
        evidence_snippet: null,
        learning_priority: 1,
        status_note: 'Not found in extracted resume text (absence in text does not prove lack of skill).',
      },
    ],
    recommendations: [
      {
        id: '00000000-0000-0000-0000-000000000401',
        priority: 'high',
        category: 'Missing Keywords & Skill Gaps',
        issue: 'Required keywords not found in resume text: Docker.',
        evidence: '1 mandatory keyword was absent from extracted text.',
        why_it_matters: 'Unlisted skills cannot be matched.',
        suggested_improvement: 'List Docker explicitly if you have used it.',
        example_rewrite: null,
      },
    ],
    engine_version: 'ResumeIQ-Deterministic-1.0',
    created_at: '2026-11-28T10:00:00Z',
    ...overrides,
  };
}

function setupWorkspaceMocks(handlers: {
  analysesList?: AnalysisSummary[];
  detailById?: Record<string, AnalysisDetail>;
  failHistory?: boolean;
  failDelete?: boolean;
  onRunAnalysis?: (body: Record<string, unknown>) => AnalysisDetail;
  onDeleteAnalysis?: (id: string) => void;
}) {
  return vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    const method = (init?.method || 'GET').toUpperCase();

    if (url.endsWith('/workspaces/session') && method === 'POST') {
      return jsonResponse({
        workspace_id: 'ws-1',
        token: 'tok-123',
        expires_at: '2026-12-28T00:00:00Z',
      }, 201);
    }
    if (url.endsWith('/workspaces/current') && method === 'GET') {
      return jsonResponse({
        workspace_id: 'ws-1',
        created_at: '2026-11-28T00:00:00Z',
        last_seen_at: '2026-11-28T00:00:00Z',
        expires_at: '2026-12-28T00:00:00Z',
      });
    }
    if (url.endsWith('/job-roles')) {
      return jsonResponse({
        roles: [
          {
            id: 'role-1',
            slug: 'web-developer',
            title: 'Web Developer',
            category: 'Software Engineering',
            is_core_mandatory: true,
            description: 'Frontend and backend APIs',
            mandatory_count: 7,
            preferred_count: 7,
          },
        ],
      });
    }
    if (url.endsWith('/resumes') && method === 'GET') {
      return jsonResponse({
        resumes: [
          {
            id: '00000000-0000-0000-0000-000000000201',
            title: 'Alex Portfolio Resume',
            source_type: 'builder',
            active_version_id: '00000000-0000-0000-0000-000000000301',
            candidate_label: 'Alex',
            word_count: 320,
            extraction_confidence: 1.0,
            warnings_count: 0,
            created_at: '2026-11-28T09:00:00Z',
          },
        ],
      });
    }
    if (url.endsWith('/analyses') && method === 'GET') {
      if (handlers.failHistory) {
        return jsonResponse({ error: { code: 'SERVER_ERROR', message: 'Database unavailable' } }, 500);
      }
      return jsonResponse({ analyses: handlers.analysesList ?? [] });
    }
    if (url.includes('/analyses/') && url.includes('/export')) {
      return new Response(new Blob(['%PDF-1.4\nmock'], { type: 'application/pdf' }), {
        status: 200,
        headers: { 'Content-Disposition': 'attachment; filename="audit_report.pdf"' },
      });
    }
    if (url.includes('/analyses/') && method === 'DELETE') {
      const id = url.split('/analyses/')[1];
      if (handlers.failDelete) {
        return jsonResponse({ error: { code: 'DELETE_ERR', message: 'Delete failed' } }, 500);
      }
      handlers.onDeleteAnalysis?.(id);
      return new Response(null, { status: 204 });
    }
    if (url.includes('/analyses/') && method === 'GET') {
      const id = url.split('/analyses/')[1];
      const found = handlers.detailById?.[id];
      if (!found) {
        return jsonResponse({ error: { code: 'ANALYSIS_NOT_FOUND', message: 'Analysis snapshot was not found.' } }, 404);
      }
      return jsonResponse(found);
    }
    if (url.includes('/analyze') && method === 'POST') {
      const parsed = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
      const result = handlers.onRunAnalysis ? handlers.onRunAnalysis(parsed) : buildMockAnalysis();
      return jsonResponse(result, 201);
    }

    return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Not found' } }, 404);
  });
}

describe('Phase 8-10 Results Dashboard & History Analytics', () => {
  it('hides Job Match Score for general audits and displays full skill filters when job match exists', async () => {
    const generalAudit = buildMockAnalysis({
      analysis_id: 'general-1',
      job_role_title: null,
      has_job_match: false,
      skill_match_pct: null,
      skill_matches: [],
    });
    const jdAudit = buildMockAnalysis({ analysis_id: 'jd-1' });

    vi.stubGlobal(
      'fetch',
      setupWorkspaceMocks({
        detailById: {
          'general-1': generalAudit,
          'jd-1': jdAudit,
        },
      }),
    );

    render(
      <MemoryRouter initialEntries={['/results/general-1']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText('84')).toBeInTheDocument();
    expect(screen.getByText('88')).toBeInTheDocument();
    expect(screen.queryByText(/Job Match Score/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Skill Evidence & Keyword Gaps/i)).not.toBeInTheDocument();
    cleanup();

    render(
      <MemoryRouter initialEntries={['/results/jd-1']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText('78%')).toBeInTheDocument();
    expect(screen.getByText(/Job Match Score · Backend Intern JD/i)).toBeInTheDocument();
    expect(screen.getByText(/Skill Evidence & Keyword Gaps/i)).toBeInTheDocument();

    // Filter skill gap cards by status
    fireEvent.click(screen.getByRole('button', { name: /Not in Text \(1\)/i }));
    expect(screen.getByText('Docker')).toBeInTheDocument();
    expect(screen.queryByText('Python')).not.toBeInTheDocument();
  });

  it('submits custom job description evaluation from /results runner', async () => {
    let capturedPayload: Record<string, unknown> | null = null;
    const created = buildMockAnalysis({ analysis_id: 'created-jd' });

    vi.stubGlobal(
      'fetch',
      setupWorkspaceMocks({
        detailById: { 'created-jd': created },
        onRunAnalysis: (body) => {
          capturedPayload = body;
          return created;
        },
      }),
    );

    render(
      <MemoryRouter initialEntries={['/results']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    await screen.findByRole('button', { name: 'Job Description' });
    fireEvent.click(screen.getByRole('button', { name: 'Job Description' }));

    fireEvent.change(screen.getByLabelText(/Job Title/i), { target: { value: 'Backend Intern JD' } });
    fireEvent.change(screen.getByLabelText(/Job Description Text/i), {
      target: { value: 'Looking for Python, SQL, and Docker.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Run Evaluation/i }));

    await waitFor(() => {
      expect(capturedPayload).toEqual({
        experience_track: 'student_fresher',
        job_description_text: 'Looking for Python, SQL, and Docker.',
        job_description_title: 'Backend Intern JD',
      });
    });
    expect(await screen.findByText('78%')).toBeInTheDocument();
  });

  it('renders honest empty unavailable states, error+retry, progress delta, and delete confirmation in HistoryPage', async () => {
    // 1. Error & retry flow
    let shouldFail = true;
    const sampleSummaries: AnalysisSummary[] = [
      {
        analysis_id: 'a-new',
        resume_id: 'res-1',
        resume_title: 'Alex Portfolio Resume',
        version_number: 2,
        job_role_title: 'Web Developer',
        quality_score: 86,
        ats_estimate: 90,
        has_job_match: true,
        skill_match_pct: 80,
        recommendations_count: 2,
        high_priority_count: 0,
        created_at: '2026-11-28T12:00:00Z',
      },
      {
        analysis_id: 'a-old',
        resume_id: 'res-1',
        resume_title: 'Alex Portfolio Resume',
        version_number: 1,
        job_role_title: null,
        quality_score: 72,
        ats_estimate: 75,
        has_job_match: false,
        skill_match_pct: null,
        recommendations_count: 5,
        high_priority_count: 3,
        created_at: '2026-11-27T12:00:00Z',
      },
    ];

    const fetchMock = setupWorkspaceMocks({ analysesList: [] });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString();
        const method = (init?.method || 'GET').toUpperCase();
        if (url.endsWith('/analyses') && method === 'GET') {
          if (shouldFail) {
            return jsonResponse({ error: { code: 'ERR', message: 'Temporary fetch failure' } }, 500);
          }
          return jsonResponse({ analyses: sampleSummaries });
        }
        return fetchMock(input, init);
      }),
    );

    render(
      <MemoryRouter initialEntries={['/history']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/Temporary fetch failure/i)).toBeInTheDocument();
    shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));

    // Shows real progress (+14 pts) and distinguishes 'Not evaluated' from percentages
    expect(await screen.findByText('+14 pts')).toBeInTheDocument();
    expect(screen.getByText('Not evaluated')).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('80%')).toBeInTheDocument();

    // Delete flow with ConfirmDialog
    const deleteBtns = screen.getAllByRole('button', { name: /Delete analysis for Alex Portfolio Resume/i });
    fireEvent.click(deleteBtns[0]);
    expect(await screen.findByText(/Delete Analysis Record\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(within(table).queryByText('80%')).not.toBeInTheDocument();
    });
    cleanup();

    // 2. Empty workspace shows Unavailable / Not evaluated instead of 0
    vi.stubGlobal('fetch', setupWorkspaceMocks({ analysesList: [] }));
    render(
      <MemoryRouter initialEntries={['/history']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/No saved analyses in this workspace yet/i)).toBeInTheDocument();
    expect(screen.getAllByText('Unavailable')).toHaveLength(2);
    expect(screen.getByText('Not evaluated')).toBeInTheDocument();
  });
});
