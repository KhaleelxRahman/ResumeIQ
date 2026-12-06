# 08 — Debugging & Bug Fixes Report

**Status:** `PASS`

---

## 1. Bugs Identified & Resolved During Integration Audit

### Bug 1 — `Skip to analyze` Did Not Move Keyboard Focus
- **Symptom:** Activating `<a href="#scene-action">Skip to analyze</a>` on `LandingPage.tsx` prevented default anchor navigation and called `scrollIntoView`, visually scrolling the viewport while leaving keyboard focus at the top link.
- **Root Cause:** `handleSceneJump('action')` omitted focus transfer, and `<section id="scene-action">` was not programmatically focusable (`tabIndex={-1}`).
- **Fix:** Added `focusTarget = false` parameter to `handleSceneJump` (`LandingPage.tsx:190-217`), passed `true` from `Skip to analyze` (`LandingPage.tsx:323`), and added `tabIndex={-1}` + `focus:outline-none` on `#scene-action` (`LandingPage.tsx:494-497`).
- **Verification:** Live Playwright verified `document.activeElement.id === "scene-action"` after activating `Skip to analyze`; locked in `App.test.tsx:281-318`.

### Bug 2 — Mobile (`< 768px`) Story Progress Rail Desynchronized from Fallback Stage
- **Symptom:** On mobile viewports (`< 768px`) where GSAP `ScrollTrigger` is intentionally disabled, tapping scene buttons (`03 Scan`, `04 Explode`, etc.) scrolled to the section, but the progress bar and `StaticPrismFallback` remained stuck at `01 Reveal`.
- **Root Cause:** `LandingPage.tsx:205` only updated `scrollProgress` on scene jump when `prefersReducedMotion` was true, ignoring the `!scrollTriggerRef.current` (mobile) case.
- **Fix:** Updated condition to `(!scrollTriggerRef.current || prefersReducedMotion) && sceneSpec` (`LandingPage.tsx:205`).
- **Verification:** Live Playwright (`390×844`) verified clicking `03 Scan` sets `data-stage-mode="ats-scan"`; locked in `App.test.tsx:311-317`.

### Bug 3 — Viewport Resize Lifecycle Gaps in `ScrollTrigger` & `Lenis` (`useSmoothScroll`)
- **Symptom:** Crossing the `768px` breakpoint after initial mount left `ScrollTrigger` active on narrow viewports or uninitialized on expanded viewports; `MotionTypography.tsx` also risked double `lenis.destroy()` when shrinking below `768px` and later unmounting.
- **Root Cause:** Both effects checked `window.innerWidth < 768` once on mount without reactive `matchMedia('(min-width: 768px)')` synchronization or `ResizeObserver` refresh.
- **Fix:** Added reactive `isDesktopViewport` + `ResizeObserver` in `LandingPage.tsx` (`104-132`, `235-278`) and guarded single-teardown `matchMedia` listeners in `MotionTypography.tsx:30-95`.
- **Verification:** Live Playwright resized cleanly across `1440 -> 1366 -> 1152 -> 1024 -> 960 -> 390 -> 320 -> 1440` with `0` uncaught errors and exact `canvasCount` switching (`1 -> 0 -> 1`).

### Bug 4 — Low-Contrast Step Codes on Story Rail (`< 4.5:1`)
- **Symptom:** `11px` `#A5A3A5` scene codes (`01`..`06`) rendered with `opacity-70` over `#0A0A0B` computed to ~`4.24:1` contrast (below WCAG 2.1 AA `4.5:1` threshold for small text).
- **Fix:** Raised step-code opacity to `opacity-90` (`HeroVisualStage.tsx:185`) and inactive scene opacity to `lg:opacity-85` (`LandingPage.tsx:279`), lifting contrast comfortably above `5.8:1`.
