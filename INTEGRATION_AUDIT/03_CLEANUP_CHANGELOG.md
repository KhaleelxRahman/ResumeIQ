# 03 — Cleanup & Fix Changelog

**Status:** `PASS`

---

## 1. Files Deleted

| File Path | Reason | Verification After Deletion |
|---|---|---|
| `frontend/src/styles/designSystem.ts` | Unreferenced token file (`0` imports) conflicting with `tokens.css` | `tsc`, `vitest`, `vite build` pass |
| `frontend/src/components/ui/index.ts` | Unreferenced UI barrel (`0` external imports) | `tsc`, `vitest`, `vite build` pass |
| `frontend/src/components/ui/Button.tsx` | Unreferenced primitive (`0` external imports) | `tsc`, `vitest`, `vite build` pass |
| `frontend/src/components/ui/Card.tsx` | Unreferenced primitive (`0` external imports) | `tsc`, `vitest`, `vite build` pass |
| `frontend/src/components/ui/Input.tsx` | Unreferenced primitive (`0` external imports) | `tsc`, `vitest`, `vite build` pass |
| `frontend/src/components/ui/SegmentedControl.tsx` | Unreferenced primitive (`0` external imports) | `tsc`, `vitest`, `vite build` pass |
| `frontend/src/components/ui/TextMetadata.tsx` | Unreferenced primitive (`0` external imports) | `tsc`, `vitest`, `vite build` pass |
| `app/applet/frontend/src/pages/CinematicStudioPage.tsx` | Orphaned double-nested copy of removed Cinematic Studio feature | `pytest`, `vitest`, `vite build` pass |
| `app/applet/scripts/generate_missing_clips.py` | Orphaned placeholder ffmpeg script inside nested `app/applet/` | Verified `app/` directory removed |
| `app/applet/scripts/render_master_video.py` | Orphaned placeholder ffmpeg script inside nested `app/applet/` | Verified `app/` directory removed |
| `app/applet/docs/*` (`8` markdown/SRT files) | Orphaned duplicate production logs inside nested `app/applet/` | Verified `app/` directory removed |

---

## 2. Files Modified

| File Path | Exact Change | Purpose |
|---|---|---|
| `server.ts` | Removed dead `cachedDemoMeta` declaration (line 304) | Eliminates `TS6133` unused local error under `--noUnusedLocals` |
| `backend/tests/test_resume_upload_and_parsing.py` | Removed unused `from werkzeug.datastructures import FileStorage` (line 663) | Leaves `0` unused imports across entire Python codebase |
| `frontend/src/index.css` | Removed unused `.glass-panel`, `.glass-card`, `.btn-primary`, `.btn-secondary`, `.btn-ghost` blocks | Reduces dead CSS rules while preserving all used classes & media queries |
| `frontend/src/three/HeroVisualStage.tsx` | Raised story rail step-code opacity from `opacity-70` to `opacity-90` | Guarantees > 4.5:1 WCAG AA contrast on `11px` `#A5A3A5` step codes |
| `frontend/src/components/MotionTypography.tsx` | Replaced one-shot `innerWidth < 768` + unsafe resize destroy in `useSmoothScroll` with reactive `matchMedia` listeners and guarded `teardown()` | Prevents double-destroy errors and enables seamless desktop <-> mobile resize transitions |
| `frontend/src/pages/LandingPage.tsx` | (1) `Skip to analyze` now calls `handleSceneJump('action', true)` focusing `#scene-action` (`tabIndex={-1}`); (2) mobile/reduced-motion rail jumps now sync `scrollProgress`, annotation, and `StaticPrismFallback`; (3) reactive `isDesktopViewport` + `ResizeObserver` refresh; (4) raised inactive scene opacity to `lg:opacity-85` | Fixes keyboard skip-link focus trap, mobile story rail desync, and viewport resize `ScrollTrigger` sync |
| `frontend/src/test/App.test.tsx` | Added regression test for `Skip to analyze` focus transfer and mobile `03 Scan` story rail jump synchronization | Locks fixed behaviors into automated CI (`28` Vitest tests passing) |
