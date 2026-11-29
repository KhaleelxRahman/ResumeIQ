import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ResumePaperPreview } from '../features/builder/ResumePaperPreview';
import {
  createStudentStarterDocument,
  isValidOptionalUrl,
} from '../features/builder/builderModel';
import {
  clearStoredWorkspaceToken,
  ensureServerWorkspaceSession,
  getStoredWorkspaceToken,
} from '../services/apiClient';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  clearStoredWorkspaceToken();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('Phase 11 Frontend Security & Privacy Hardening', () => {
  it('stores server workspace token strictly in JS memory and never in Web Storage', async () => {
    const serverToken = 'server-issued-ephemeral-token-0123456789abcdef';
    const localSetSpy = vi.spyOn(window.localStorage, 'setItem');
    const sessionSetSpy = vi.spyOn(window.sessionStorage, 'setItem');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = (init?.method || 'GET').toUpperCase();
        if (url.endsWith('/workspaces/session') && method === 'POST') {
          return new Response(
            JSON.stringify({
              workspace_id: 'ws-mem-1',
              token: serverToken,
              expires_at: '2026-12-28T00:00:00Z',
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url.endsWith('/workspaces/current')) {
          return new Response(
            JSON.stringify({
              workspace_id: 'ws-mem-1',
              created_at: '2026-11-28T00:00:00Z',
              last_seen_at: '2026-11-28T00:00:00Z',
              expires_at: '2026-12-28T00:00:00Z',
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response('{}', { status: 200 });
      }),
    );

    await ensureServerWorkspaceSession();
    expect(getStoredWorkspaceToken()).toBe(serverToken);
    expect(localSetSpy).not.toHaveBeenCalled();
    expect(sessionSetSpy).not.toHaveBeenCalled();
    expect(window.localStorage.getItem('resumeiq_server_workspace_token')).toBeNull();
    expect(window.sessionStorage.getItem('resumeiq_server_workspace_token')).toBeNull();
  });

  it('blocks unsafe URL schemes and renders HTML-like resume payloads strictly as escaped text', () => {
    expect(isValidOptionalUrl('javascript:alert(1)')).toBe(false);
    expect(isValidOptionalUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isValidOptionalUrl('vbscript:msgbox(1)')).toBe(false);
    expect(isValidOptionalUrl('file:///etc/passwd')).toBe(false);
    expect(isValidOptionalUrl('about:blank')).toBe(false);
    expect(isValidOptionalUrl('https://github.com/student-dev')).toBe(true);

    const doc = createStudentStarterDocument('swiss-technical');
    doc.contact.full_name = '<img src=x onerror=alert(1)>';
    doc.sections[0].summaryText = '<script>window.__xss=true</script> Built secure APIs.';

    render(<ResumePaperPreview document={doc} />);
    const preview = screen.getByTestId('resume-paper-preview');
    expect(preview).toHaveTextContent('<img src=x onerror=alert(1)>');
    expect(preview).toHaveTextContent('<script>window.__xss=true</script>');
    expect(preview.querySelector('script')).toBeNull();
    expect(preview.querySelector('img')).toBeNull();
  });
});
