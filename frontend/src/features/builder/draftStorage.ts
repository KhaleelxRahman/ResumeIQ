import {
  createBlankDocument,
  documentSignature,
  type BuilderDocumentState,
  type BuilderSectionState,
} from './builderModel';

const DRAFT_KEY_PREFIX = 'resumeiq.builder.draft.v1:';
const DRAFT_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

export interface StoredLocalDraft {
  savedAt: string;
  resumeId: string | null;
  versionId: string | null;
  signature: string;
  doc: BuilderDocumentState;
}

export interface KeyValueStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function resolveStorage(explicit?: KeyValueStorageLike | null): KeyValueStorageLike | null {
  if (explicit !== undefined) return explicit;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function getDraftStorageKey(resumeId: string | null | undefined): string {
  return `${DRAFT_KEY_PREFIX}${resumeId && resumeId.trim() ? resumeId.trim() : 'new'}`;
}

function isValidSection(item: unknown): item is BuilderSectionState {
  if (!item || typeof item !== 'object') return false;
  const sec = item as Record<string, unknown>;
  return (
    typeof sec.id === 'string' &&
    typeof sec.type === 'string' &&
    typeof sec.heading === 'string' &&
    Array.isArray(sec.educationEntries) &&
    Array.isArray(sec.experienceEntries) &&
    Array.isArray(sec.projectEntries) &&
    Array.isArray(sec.skillItems) &&
    Array.isArray(sec.certificationEntries)
  );
}

function isValidBuilderDoc(raw: unknown): raw is BuilderDocumentState {
  if (!raw || typeof raw !== 'object') return false;
  const d = raw as Record<string, unknown>;
  if (typeof d.title !== 'string') return false;
  if (d.templateSlug !== 'swiss-technical' && d.templateSlug !== 'academic-editorial') return false;
  if (!d.contact || typeof d.contact !== 'object') return false;
  if (!Array.isArray(d.sections) || d.sections.length === 0) return false;
  return d.sections.every(isValidSection);
}

export function saveLocalBuilderDraft(
  doc: BuilderDocumentState,
  storage?: KeyValueStorageLike | null,
  nowMs: number = Date.now(),
): StoredLocalDraft | null {
  const store = resolveStorage(storage);
  if (!store) return null;

  const payload: StoredLocalDraft = {
    savedAt: new Date(nowMs).toISOString(),
    resumeId: doc.resumeId,
    versionId: doc.versionId,
    signature: documentSignature(doc),
    doc,
  };

  try {
    store.setItem(getDraftStorageKey(doc.resumeId), JSON.stringify(payload));
    return payload;
  } catch {
    return null;
  }
}

export function loadLocalBuilderDraft(
  resumeId: string | null | undefined,
  storage?: KeyValueStorageLike | null,
  nowMs: number = Date.now(),
): StoredLocalDraft | null {
  const store = resolveStorage(storage);
  if (!store) return null;

  const key = getDraftStorageKey(resumeId);
  let raw: string | null = null;
  try {
    raw = store.getItem(key);
  } catch {
    return null;
  }
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredLocalDraft>;
    if (
      typeof parsed.savedAt !== 'string' ||
      typeof parsed.signature !== 'string' ||
      !isValidBuilderDoc(parsed.doc)
    ) {
      store.removeItem(key);
      return null;
    }

    const savedMs = Date.parse(parsed.savedAt);
    if (!Number.isFinite(savedMs) || nowMs - savedMs > DRAFT_MAX_AGE_MS) {
      store.removeItem(key);
      return null;
    }

    const blankDefaults = createBlankDocument(parsed.doc.templateSlug);
    const mergedDoc: BuilderDocumentState = {
      ...blankDefaults,
      ...parsed.doc,
      contact: {
        ...blankDefaults.contact,
        ...parsed.doc.contact,
      },
    };

    return {
      savedAt: parsed.savedAt,
      resumeId: typeof parsed.resumeId === 'string' ? parsed.resumeId : null,
      versionId: typeof parsed.versionId === 'string' ? parsed.versionId : null,
      signature: parsed.signature,
      doc: mergedDoc,
    };
  } catch {
    try {
      store.removeItem(key);
    } catch {
      // ignore storage cleanup errors
    }
    return null;
  }
}

export function clearLocalBuilderDraft(
  resumeId: string | null | undefined,
  storage?: KeyValueStorageLike | null,
): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.removeItem(getDraftStorageKey(resumeId));
  } catch {
    // ignore storage errors
  }
}
