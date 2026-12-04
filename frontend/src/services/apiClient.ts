import type {
  AnalysisDetail,
  AnalysisSummary,
  ApiErrorEnvelope,
  AssistantResponse,
  CreateBuilderResumeRequest,
  HealthResponse,
  JobRoleDetail,
  JobRoleSummary,
  ResumeDetail,
  ResumeListItem,
  RunAnalysisRequest,
  SaveBuilderVersionRequest,
  UpdateParsedVersionRequest,
  WorkspaceSessionResponse,
  WorkspaceStatusResponse,
} from '../types/api';

export function resolveApiBase(
  rawConfigured: string | undefined = import.meta.env.VITE_API_BASE_URL as string | undefined,
  loc: { hostname: string; port: string; origin: string } | undefined = typeof window !== 'undefined'
    ? window.location
    : undefined,
  isProd: boolean = Boolean(import.meta.env.PROD),
): string {
  const configured = rawConfigured?.trim().replace(/\/+$/, '');
  if (!configured) return '/api';
  if (loc) {
    const isLocalConfigured = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(configured);
    const isBrowserLocal = loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
    if (isLocalConfigured && (isProd || !isBrowserLocal || loc.port !== '5173')) {
      return '/api';
    }
  }
  if (/^https?:\/\//i.test(configured)) {
    try {
      const parsed = new URL(configured);
      if (parsed.pathname === '' || parsed.pathname === '/') {
        return `${configured}/api`;
      }
    } catch {
      // Fall through to configured string if URL parsing fails.
    }
  }
  return configured;
}

export function isCrossOriginApiBase(
  apiBase: string,
  browserOrigin: string | undefined = typeof window !== 'undefined' ? window.location.origin : undefined,
): boolean {
  if (!/^https?:\/\//i.test(apiBase) || !browserOrigin) return false;
  try {
    return new URL(apiBase).origin !== new URL(browserOrigin).origin;
  } catch {
    return !apiBase.startsWith(browserOrigin);
  }
}

const API_BASE = resolveApiBase();

const LEGACY_STORAGE_KEY = 'resumeiq_server_workspace_token';

// Store server-issued workspace session token strictly in JS memory (never in
// localStorage/sessionStorage), while supporting HttpOnly cookie restoration across reloads.
let inMemoryWorkspaceToken: string | null = null;
let hasCookieSession = false;
let inflightSessionPromise: Promise<WorkspaceStatusResponse> | null = null;

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: Record<string, unknown>;

  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredWorkspaceToken(): string | null {
  return inMemoryWorkspaceToken;
}

export function setWorkspaceTokenForTest(token: string | null): void {
  inMemoryWorkspaceToken = token;
  hasCookieSession = false;
  inflightSessionPromise = null;
}

export function clearStoredWorkspaceToken(): void {
  inMemoryWorkspaceToken = null;
  hasCookieSession = false;
  inflightSessionPromise = null;
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage unavailability in restricted contexts.
  }
}

function saveWorkspaceToken(token: string): void {
  inMemoryWorkspaceToken = token;
  hasCookieSession = true;
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  workspaceToken?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'ResumeIQ-SPA');
  if (workspaceToken) {
    headers.set('X-Workspace-Token', workspaceToken);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let parsed: unknown = null;
  try {
    parsed = text ? (JSON.parse(text) as unknown) : null;
  } catch {
    parsed = null;
  }

  if (!res.ok) {
    const errPayload = parsed as ApiErrorEnvelope | null;
    const code = errPayload?.error?.code ?? 'HTTP_ERROR';
    const message = errPayload?.error?.message ?? `Request failed with status ${res.status}`;
    throw new ApiClientError(res.status, code, message, errPayload?.error?.details);
  }

  return parsed as T;
}

async function resolveOrCreateWorkspaceSession(): Promise<WorkspaceStatusResponse> {
  const existing = getStoredWorkspaceToken();
  if (existing) {
    try {
      return await requestJson<WorkspaceStatusResponse>('/workspaces/current', {}, existing);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        clearStoredWorkspaceToken();
      } else {
        throw err;
      }
    }
  }

  if (hasCookieSession) {
    try {
      return await requestJson<WorkspaceStatusResponse>('/workspaces/current', {});
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        clearStoredWorkspaceToken();
      } else {
        throw err;
      }
    }
  }

  const hasCookieIndicator =
    hasCookieSession ||
    (typeof document !== 'undefined' &&
      document.cookie.split(';').some((part) => part.trim().startsWith('resumeiq_ws_active=1')));
  const attemptCookieRestore = hasCookieIndicator || isCrossOriginApiBase(API_BASE);

  // Attempt seamless HttpOnly cookie restoration after full page reload without touching Web Storage.
  // On cross-origin deployments (e.g. Vercel -> Render), resumeiq_ws_active lives on the API origin,
  // so we probe GET /workspaces/session directly and fall back cleanly to POST on 401.
  if (attemptCookieRestore) {
    try {
      const restored = await requestJson<WorkspaceStatusResponse & { authenticated?: boolean }>(
        '/workspaces/session',
        { method: 'GET' },
      );
      if (restored && restored.authenticated === true && typeof restored.workspace_id === 'string') {
        hasCookieSession = true;
        return {
          workspace_id: restored.workspace_id,
          created_at: restored.created_at,
          last_seen_at: restored.last_seen_at,
          expires_at: restored.expires_at,
        };
      }
    } catch (err) {
      if (!(err instanceof ApiClientError && (err.status === 401 || err.status === 404))) {
        throw err;
      }
    }
  }

  const created = await requestJson<WorkspaceSessionResponse>('/workspaces/session', {
    method: 'POST',
  });
  saveWorkspaceToken(created.token);
  return await requestJson<WorkspaceStatusResponse>('/workspaces/current', {}, created.token);
}

/**
 * Ensure a server-issued workspace session exists. Never invents client-side tokens.
 */
export async function ensureServerWorkspaceSession(): Promise<WorkspaceStatusResponse> {
  if (!inflightSessionPromise) {
    inflightSessionPromise = resolveOrCreateWorkspaceSession().finally(() => {
      inflightSessionPromise = null;
    });
  }
  return inflightSessionPromise;
}

async function requestWithWorkspace<T>(path: string, options: RequestInit = {}): Promise<T> {
  await ensureServerWorkspaceSession();
  const token = getStoredWorkspaceToken();
  try {
    return await requestJson<T>(path, options, token);
  } catch (err) {
    if (err instanceof ApiClientError && err.status === 401) {
      clearStoredWorkspaceToken();
      await ensureServerWorkspaceSession();
      return await requestJson<T>(path, options, getStoredWorkspaceToken());
    }
    throw err;
  }
}

export async function purgeCurrentWorkspace(): Promise<void> {
  const token = getStoredWorkspaceToken();
  if (!token && !hasCookieSession) return;
  await requestJson<void>('/workspaces/current', { method: 'DELETE' }, token);
  clearStoredWorkspaceToken();
}

export async function fetchHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/health');
}

export async function fetchJobRoles(): Promise<JobRoleSummary[]> {
  const data = await requestJson<{ roles?: JobRoleSummary[] }>('/job-roles');
  return Array.isArray(data?.roles) ? data.roles : [];
}

export async function fetchJobRoleDetail(slug: string): Promise<JobRoleDetail> {
  return requestJson<JobRoleDetail>(`/job-roles/${encodeURIComponent(slug)}`);
}

export async function uploadResumeFile(file: File, title?: string): Promise<ResumeDetail> {
  const formData = new FormData();
  formData.append('file', file);
  if (title && title.trim()) {
    formData.append('title', title.trim());
  }
  return requestWithWorkspace<ResumeDetail>('/resumes/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function fetchWorkspaceResumes(): Promise<ResumeListItem[]> {
  const data = await requestWithWorkspace<{ resumes?: ResumeListItem[] }>('/resumes');
  return Array.isArray(data?.resumes) ? data.resumes : [];
}

export async function fetchResumeDetail(resumeId: string, versionId?: string): Promise<ResumeDetail> {
  const query = versionId ? `?version_id=${encodeURIComponent(versionId)}` : '';
  return requestWithWorkspace<ResumeDetail>(`/resumes/${encodeURIComponent(resumeId)}${query}`);
}

export async function createBuilderResume(payload: CreateBuilderResumeRequest): Promise<ResumeDetail> {
  return requestWithWorkspace<ResumeDetail>('/resumes/builder', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function saveBuilderVersion(
  resumeId: string,
  payload: SaveBuilderVersionRequest,
): Promise<ResumeDetail> {
  return requestWithWorkspace<ResumeDetail>(
    `/resumes/${encodeURIComponent(resumeId)}/versions`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export async function updateParsedVersion(
  resumeId: string,
  versionId: string,
  payload: UpdateParsedVersionRequest,
): Promise<ResumeDetail> {
  return requestWithWorkspace<ResumeDetail>(
    `/resumes/${encodeURIComponent(resumeId)}/versions/${encodeURIComponent(versionId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export async function downloadResumePdf(
  resumeId: string,
  versionId: string,
  fallbackFilename = 'resume.pdf',
): Promise<string> {
  await ensureServerWorkspaceSession();
  let token = getStoredWorkspaceToken();
  const path = `/resumes/${encodeURIComponent(resumeId)}/versions/${encodeURIComponent(versionId)}/export?format=pdf`;

  const buildDownloadHeaders = (t: string | null): HeadersInit => {
    const h: Record<string, string> = { 'X-Requested-With': 'ResumeIQ-SPA' };
    if (t) h['X-Workspace-Token'] = t;
    return h;
  };

  let res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    credentials: 'include',
    headers: buildDownloadHeaders(token),
  });

  if (res.status === 401) {
    clearStoredWorkspaceToken();
    await ensureServerWorkspaceSession();
    token = getStoredWorkspaceToken();
    res = await fetch(`${API_BASE}${path}`, {
      method: 'GET',
      credentials: 'include',
      headers: buildDownloadHeaders(token),
    });
  }

  if (!res.ok) {
    const text = await res.text();
    let parsed: ApiErrorEnvelope | null = null;
    try {
      parsed = text ? (JSON.parse(text) as ApiErrorEnvelope) : null;
    } catch {
      parsed = null;
    }
    throw new ApiClientError(
      res.status,
      parsed?.error?.code ?? 'EXPORT_ERROR',
      parsed?.error?.message ?? 'Could not generate the PDF export right now.',
      parsed?.error?.details,
    );
  }

  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') ?? '';
  const match = /filename="?([^"]+)"?/i.exec(disposition);
  const fileName = match?.[1] || fallbackFilename;

  const objectUrl = window.URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
  }

  return fileName;
}

export async function deleteResume(resumeId: string): Promise<void> {
  await requestWithWorkspace<void>(`/resumes/${encodeURIComponent(resumeId)}`, {
    method: 'DELETE',
  });
}

export async function runResumeAnalysis(
  resumeId: string,
  versionId: string,
  payload: RunAnalysisRequest,
): Promise<AnalysisDetail> {
  return requestWithWorkspace<AnalysisDetail>(
    `/resumes/${encodeURIComponent(resumeId)}/versions/${encodeURIComponent(versionId)}/analyze`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export async function fetchAnalysisDetail(analysisId: string): Promise<AnalysisDetail> {
  return requestWithWorkspace<AnalysisDetail>(`/analyses/${encodeURIComponent(analysisId)}`);
}

export async function fetchWorkspaceAnalyses(): Promise<AnalysisSummary[]> {
  const data = await requestWithWorkspace<{ analyses?: AnalysisSummary[] }>('/analyses');
  return Array.isArray(data?.analyses) ? data.analyses : [];
}

export async function deleteAnalysis(analysisId: string): Promise<void> {
  await requestWithWorkspace<void>(`/analyses/${encodeURIComponent(analysisId)}`, {
    method: 'DELETE',
  });
}

export async function downloadAnalysisPdf(
  analysisId: string,
  fallbackFilename = 'analysis_audit_report.pdf',
): Promise<string> {
  await ensureServerWorkspaceSession();
  let token = getStoredWorkspaceToken();
  const path = `/analyses/${encodeURIComponent(analysisId)}/export?format=pdf`;

  const buildDownloadHeaders = (t: string | null): HeadersInit => {
    const h: Record<string, string> = { 'X-Requested-With': 'ResumeIQ-SPA' };
    if (t) h['X-Workspace-Token'] = t;
    return h;
  };

  let res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    credentials: 'include',
    headers: buildDownloadHeaders(token),
  });

  if (res.status === 401) {
    clearStoredWorkspaceToken();
    await ensureServerWorkspaceSession();
    token = getStoredWorkspaceToken();
    res = await fetch(`${API_BASE}${path}`, {
      method: 'GET',
      credentials: 'include',
      headers: buildDownloadHeaders(token),
    });
  }

  if (!res.ok) {
    const text = await res.text();
    let parsed: ApiErrorEnvelope | null = null;
    try {
      parsed = text ? (JSON.parse(text) as ApiErrorEnvelope) : null;
    } catch {
      parsed = null;
    }
    throw new ApiClientError(
      res.status,
      parsed?.error?.code ?? 'EXPORT_ERROR',
      parsed?.error?.message ?? 'Could not generate the analysis PDF export right now.',
      parsed?.error?.details,
    );
  }

  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') ?? '';
  const match = /filename="?([^"]+)"?/i.exec(disposition);
  const fileName = match?.[1] || fallbackFilename;

  const objectUrl = window.URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
  }

  return fileName;
}

export async function askAnalysisAssistant(
  analysisId: string,
  question: string,
): Promise<AssistantResponse> {
  return requestWithWorkspace<AssistantResponse>(
    `/analyses/${encodeURIComponent(analysisId)}/assistant`,
    {
      method: 'POST',
      body: JSON.stringify({ question }),
    },
  );
}




