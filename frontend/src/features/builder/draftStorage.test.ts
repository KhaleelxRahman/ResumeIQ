import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createBlankDocument, documentSignature } from './builderModel.ts';
import {
  clearLocalBuilderDraft,
  getDraftStorageKey,
  loadLocalBuilderDraft,
  saveLocalBuilderDraft,
  type KeyValueStorageLike,
} from './draftStorage.ts';

function createMemoryStorage(): KeyValueStorageLike {
  const map = new Map<string, string>();
  return {
    getItem(key) {
      return map.get(key) ?? null;
    },
    setItem(key, value) {
      map.set(key, value);
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

describe('draftStorage autosave helper', () => {
  it('saves, loads, and clears scoped local drafts without data loss', () => {
    const store = createMemoryStorage();
    const doc = createBlankDocument('swiss-technical');
    doc.resumeId = 'resume-123';
    doc.versionId = 'ver-1';
    doc.title = 'Internship Draft';
    doc.contact.full_name = 'Aarav Sharma';
    doc.sections[0].summaryText = 'Computer science student.';

    const now = Date.parse('2026-12-01T12:00:00Z');
    const saved = saveLocalBuilderDraft(doc, store, now);
    assert.ok(saved);
    assert.equal(saved.signature, documentSignature(doc));

    const loaded = loadLocalBuilderDraft('resume-123', store, now + 60_000);
    assert.ok(loaded);
    assert.equal(loaded.doc.title, 'Internship Draft');
    assert.equal(loaded.doc.contact.full_name, 'Aarav Sharma');
    assert.equal(loaded.doc.sections[0].summaryText, 'Computer science student.');

    clearLocalBuilderDraft('resume-123', store);
    assert.equal(loadLocalBuilderDraft('resume-123', store, now + 60_000), null);
  });

  it('rejects corrupted or expired drafts safely', () => {
    const store = createMemoryStorage();
    store.setItem(getDraftStorageKey(null), '{broken-json');
    assert.equal(loadLocalBuilderDraft(null, store), null);
    assert.equal(store.getItem(getDraftStorageKey(null)), null);

    const doc = createBlankDocument('academic-editorial');
    doc.contact.full_name = 'Expired Student';
    const createdAt = Date.parse('2026-10-01T00:00:00Z');
    saveLocalBuilderDraft(doc, store, createdAt);
    const threeWeeksLater = createdAt + 21 * 24 * 60 * 60 * 1000;
    assert.equal(loadLocalBuilderDraft(null, store, threeWeeksLater), null);
  });
});
