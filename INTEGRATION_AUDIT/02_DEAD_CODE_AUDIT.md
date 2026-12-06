# 02 — Dead Code, Duplicate & Technical Debt Audit

**Status:** `PASS`  
**Verification Method:** Full AST import/reference scan (`python3`), TypeScript `--noUnusedLocals --noUnusedParameters` across `frontend/tsconfig.json` and `tsconfig.server.json`, CSS class usage cross-reference against all `.tsx`/`.html` sources, and `npm`/Python dependency usage check.

---

## 1. Classification Summary

| Category | Count | Action Taken |
|---|---|---|
| **Confirmed Dead Code / Unused Variables / Unused Imports** | 3 items | Deleted cleanly |
| **Confirmed Orphaned / Unreferenced Files & Ghost Directories** | 18 files (`app/applet/`, `components/ui/`, `designSystem.ts`) | Deleted cleanly |
| **Unused CSS Utility Selectors** | 5 classes (`frontend/src/index.css`) | Deleted cleanly |
| **Required Legacy / Deployment Compatibility** | 4 items | Preserved intentionally |
| **Needs Human Confirmation (Workspace Sample Attachments)** | 6 files (`public/assets/aistudio/*`) | Preserved untouched |

---

## 2. Detailed Findings Matrix

### A. Confirmed Dead Code — Removed

1. **`server.ts:304` — `cachedDemoMeta`**
   - *Evidence:* `npx tsc -p tsconfig.server.json --noEmit --noUnusedLocals --noUnusedParameters` emitted `error TS6133: 'cachedDemoMeta' is declared but its value is never read.` Superseded by `cachedMetaByKey` on line 316.
   - *Disposition:* Removed.

2. **`backend/tests/test_resume_upload_and_parsing.py:663` — `from werkzeug.datastructures import FileStorage`**
   - *Evidence:* Python AST unused-import scan across `backend/app/` (`0` unused imports) and `backend/tests/` (`1` unused import at line 663).
   - *Disposition:* Removed.

3. **Nested Ghost Directory `/app/applet/app/applet/` (11 files)**
   - *Contents:* `app/applet/frontend/src/pages/CinematicStudioPage.tsx` (`32,231 B`), `app/applet/scripts/generate_missing_clips.py` (`725 B`), `app/applet/scripts/render_master_video.py` (`1,958 B`), and `8` stale markdown/SRT files under `app/applet/docs/`.
   - *Evidence:* Accidental double-nested directory from a removed feature (`CinematicStudioPage` was removed by migration `e5f6a7b8c9d0` and `App.test.tsx:175-184` asserts it is absent). Repo-wide scan found `0` references.
   - *Disposition:* Deleted all 11 files and empty parent folders.

4. **Orphaned Unused UI Library & Conflicting Token Mirror (7 files)**
   - `frontend/src/styles/designSystem.ts` (`1,985 B`): Defined legacy `'Fraunces'` serif & `#FF7138` / `#090B0D` tokens conflicting with Gate 1 (`tokens.css`); `0` imports anywhere in repo.
   - `frontend/src/components/ui/{Button.tsx, Card.tsx, Input.tsx, SegmentedControl.tsx, TextMetadata.tsx, index.ts}`: Unused primitive wrappers with `0` imports outside `components/ui/`.
   - *Disposition:* Deleted cleanly.

5. **Unused CSS Selectors in `frontend/src/index.css`**
   - `.glass-panel`, `.glass-card`, `.btn-primary`, `.btn-secondary`, `.btn-ghost` had `0` matches across all `.tsx`, `.html`, and `docs/` files.
   - *Disposition:* Removed unused rules while retaining `.skip-link`, `.font-display`, `.font-body`, `.font-mono-tabular`, `.resume-paper-sheet`, `.no-print`, custom scrollbar, and `@media (prefers-reduced-motion: reduce)`.

---

### B. Required Legacy / Deployment Compatibility — Preserved

1. **`frontend/src/three/HeroPrismCanvas.tsx` (`79 B`)**: Re-exports `Resume3DEngine` for `frontend/src/test/App.test.tsx:223` (`webglcontextlost`/`restored` test).
2. **`frontend/package.json` & `frontend/vite.config.ts`**: Required alongside root `package.json` & `vite.config.ts` so Vercel (`Root Directory: frontend`) and unified port-3000 `server.ts` both build cleanly.
3. **`frontend/src/services/apiClient.ts:fetchJobRoleDetail`**: Exported REST helper matching `GET /api/job-roles/:slug` backend endpoint.
4. **`frontend/src/three/scrollChoreography.ts` (`MOTION_KEYFRAMES`, `evaluateModeVisuals`) & `motionUtils.ts` (`computeBoundedStagger`)**: Tested domain utilities backing unit tests and scroll evaluation.
5. **`server.ts` `/demo-video` & MP4 endpoints + `scripts/generate_synthetic_samples.py`**: Retained capstone demonstration infrastructure.

---

### C. Needs Human Confirmation — Preserved Untouched

- `public/assets/aistudio/*` (`Ai_-_Capstone__79d52403.pdf`, `Khaleel_Rahman_ATS_Resume_f852917c.pdf`, and 4 paste archives): AI Studio session attachments; already excluded from source packaging per `SOURCE_CODE_INVENTORY.md §9`. Left untouched pending explicit owner decision.
