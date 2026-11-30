import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import {
  clearStoredWorkspaceToken,
  downloadAnalysisPdf,
  ensureServerWorkspaceSession,
  fetchWorkspaceAnalyses,
  getStoredWorkspaceToken,
  isCrossOriginApiBase,
  resolveApiBase,
} from '../services/apiClient';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  clearStoredWorkspaceToken();
  document.cookie = 'resumeiq_ws_active=; Max-Age=0; path=/';
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('Phase 12 Frontend QA & Regression Suite', () => {
  it('restores workspace session via HttpOnly cookie across simulated reload without touching Web Storage', async () => {
    document.cookie = 'resumeiq_ws_active=1; path=/';
    const localSetSpy = vi.spyOn(window.localStorage, 'setItem');
    const sessionSetSpy = vi.spyOn(window.sessionStorage, 'setItem');
    let postSessionCalls = 0;

    const fetchMock = vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();
      if (url.endsWith('/workspaces/session') && method === 'GET') {
        return new Response(
          JSON.stringify({
            authenticated: true,
            workspace_id: 'ws-cookie-restored-01',
            created_at: '2026-11-28T00:00:00Z',
            last_seen_at: '2026-11-28T01:00:00Z',
            expires_at: '2026-12-28T00:00:00Z',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.endsWith('/workspaces/session') && method === 'POST') {
        postSessionCalls += 1;
        return new Response(JSON.stringify({ workspace_id: 'new', token: 'unused' }), { status: 201 });
      }
      if (url.endsWith('/analyses') && method === 'GET') {
        return new Response(JSON.stringify({ analyses: [] }), { status: 200 });
      }
      if (url.includes('/analyses/') && url.includes('/export')) {
        return new Response(new Blob(['%PDF-1.4\n'], { type: 'application/pdf' }), {
          status: 200,
          headers: { 'Content-Disposition': 'attachment; filename="restored_report.pdf"' },
        });
      }
      return new Response('{}', { status: 200 });
    });

    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const status = await ensureServerWorkspaceSession();
    expect(status.workspace_id).toBe('ws-cookie-restored-01');
    expect(postSessionCalls).toBe(0);
    expect(getStoredWorkspaceToken()).toBeNull();
    expect(localSetSpy).not.toHaveBeenCalled();
    expect(sessionSetSpy).not.toHaveBeenCalled();

    const list = await fetchWorkspaceAnalyses();
    expect(list).toEqual([]);

    const pdfName = await downloadAnalysisPdf('analysis-123');
    expect(pdfName).toBe('restored_report.pdf');

    // Verify all fetch calls send credentials: 'include' and X-Requested-With
    for (const [, init] of fetchMock.mock.calls) {
      expect(init?.credentials).toBe('include');
      const headers = new Headers(init?.headers);
      expect(headers.get('X-Requested-With')).toBe('ResumeIQ-SPA');
    }
  });

  it('coalesces concurrent ensureServerWorkspaceSession calls into a single POST /workspaces/session', async () => {
    let postSessionCalls = 0;
    const fetchMock = vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();
      if (url.endsWith('/workspaces/session') && method === 'POST') {
        postSessionCalls += 1;
        return new Response(
          JSON.stringify({
            workspace_id: 'ws-single-1',
            token: 'single-issued-token-0123456789abcdef',
            expires_at: '2026-12-28T00:00:00Z',
          }),
          { status: 201 },
        );
      }
      if (url.endsWith('/workspaces/current')) {
        return new Response(
          JSON.stringify({
            workspace_id: 'ws-single-1',
            created_at: '2026-11-28T00:00:00Z',
            last_seen_at: '2026-11-28T00:00:00Z',
            expires_at: '2026-12-28T00:00:00Z',
          }),
          { status: 200 },
        );
      }
      return new Response('{}', { status: 200 });
    });

    vi.stubGlobal('fetch', fetchMock);

    const [a, b, c] = await Promise.all([
      ensureServerWorkspaceSession(),
      ensureServerWorkspaceSession(),
      ensureServerWorkspaceSession(),
    ]);
    expect(a.workspace_id).toBe('ws-single-1');
    expect(b.workspace_id).toBe('ws-single-1');
    expect(c.workspace_id).toBe('ws-single-1');
    expect(postSessionCalls).toBe(1);
  });

  it('explains honestly when custom JD text contains zero recognized technical skills instead of fabricating 0%', async () => {
    document.cookie = 'resumeiq_ws_active=1; path=/';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = (init?.method || 'GET').toUpperCase();
        if (url.endsWith('/workspaces/session') && method === 'GET') {
          return new Response(
            JSON.stringify({
              authenticated: true,
              workspace_id: 'ws-1',
              created_at: '2026-11-28T00:00:00Z',
              last_seen_at: '2026-11-28T00:00:00Z',
              expires_at: '2026-12-28T00:00:00Z',
            }),
            { status: 200 },
          );
        }
        if (url.endsWith('/workspaces/current')) {
          return new Response(
            JSON.stringify({
              workspace_id: 'ws-1',
              created_at: '2026-11-28T00:00:00Z',
              last_seen_at: '2026-11-28T00:00:00Z',
              expires_at: '2026-12-28T00:00:00Z',
            }),
            { status: 200 },
          );
        }
        if (url.endsWith('/job-roles')) {
          return new Response(JSON.stringify({ roles: [] }), { status: 200 });
        }
        if (url.endsWith('/resumes')) {
          return new Response(JSON.stringify({ resumes: [] }), { status: 200 });
        }
        if (url.endsWith('/analyses/no-skill-jd')) {
          return new Response(
            JSON.stringify({
              analysis_id: 'no-skill-jd',
              resume_id: 'res-1',
              version_id: 'ver-1',
              resume_title: 'Student Draft',
              version_number: 1,
              job_role_title: 'Library Desk Coordinator',
              experience_track: 'student_fresher',
              quality_score: 76,
              ats_estimate: 80,
              has_job_match: false,
              skill_match_pct: null,
              quality_breakdown: {
                structure: { score: 16, max_score: 20, deductions: [], strengths: [] },
                skills: { score: 15, max_score: 20, deductions: [], strengths: [] },
                education: { score: 15, max_score: 15, deductions: [], strengths: [] },
                projects: { score: 10, max_score: 15, deductions: [], strengths: [] },
                contact: { score: 10, max_score: 10, deductions: [], strengths: [] },
                completeness: { score: 10, max_score: 20, deductions: [], strengths: [] },
              },
              ats_breakdown: {
                parseability_score: 27,
                headings_score: 16,
                skill_density_score: 22,
                readability_score: 15,
                notes: ['Parseability index: 90% clean text extraction.'],
              },
              skill_matches: [],
              recommendations: [],
              engine_version: 'ResumeIQ-Deterministic-1.0',
              created_at: '2026-11-28T10:00:00Z',
            }),
            { status: 200 },
          );
        }
        return new Response('{}', { status: 404 });
      }),
    );

    render(
      <MemoryRouter initialEntries={['/results/no-skill-jd']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(/Not calculated — no recognized technical or soft-skill keywords were detected/i),
    ).toBeInTheDocument();
  });

  it('toggles accessible mobile navigation menu and preserves WCAG AA tokens', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ roles: [] }), { status: 200 }))),
    );

    render(
      <MemoryRouter initialEntries={['/about']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const toggleBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggleBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Close navigation menu/i })).toHaveAttribute('aria-expanded', 'true');
    });
    expect(screen.getByRole('navigation', { name: /Mobile Navigation/i })).toBeInTheDocument();

    const tokensCss = fs.readFileSync(path.resolve(__dirname, '../styles/tokens.css'), 'utf-8');
    expect(tokensCss).toContain('--bg-canvas: #F7FAFD;');
    expect(tokensCss).toContain('--text-primary: #30384A;');
    expect(tokensCss).toContain('--text-secondary: #4D576E;');
    expect(tokensCss).toContain('--accent-primary: #30384A;');
    expect(tokensCss).toContain('--surface-powder: #DCEBFA;');
    expect(tokensCss).toContain('--surface-lavender: #E9E1FA;');
    expect(tokensCss).toContain('--surface-peach: #FAD9C8;');
    expect(tokensCss).toContain('--bg-paper: #FFFFFF;');
    expect(tokensCss).not.toContain('#73746D');
  });

  it('normalizes bare-origin VITE_API_BASE_URL to /api and detects cross-origin Render API targets', () => {
    expect(
      resolveApiBase('https://resumeiq-api.onrender.com', {
        hostname: 'resumeiq.vercel.app',
        port: '',
        origin: 'https://resumeiq.vercel.app',
      }, true),
    ).toBe('https://resumeiq-api.onrender.com/api');

    expect(
      resolveApiBase('https://resumeiq-api.onrender.com/api/', {
        hostname: 'resumeiq.vercel.app',
        port: '',
        origin: 'https://resumeiq.vercel.app',
      }, true),
    ).toBe('https://resumeiq-api.onrender.com/api');

    expect(
      resolveApiBase('http://127.0.0.1:5000/api', {
        hostname: 'resumeiq.vercel.app',
        port: '',
        origin: 'https://resumeiq.vercel.app',
      }, true),
    ).toBe('/api');

    expect(isCrossOriginApiBase('https://resumeiq-api.onrender.com/api', 'https://resumeiq.vercel.app')).toBe(true);
    expect(isCrossOriginApiBase('/api', 'https://resumeiq.vercel.app')).toBe(false);
    expect(isCrossOriginApiBase('https://resumeiq.vercel.app/api', 'https://resumeiq.vercel.app')).toBe(false);
  });
});
