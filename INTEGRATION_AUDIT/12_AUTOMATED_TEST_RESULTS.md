# 12 — Automated Test Results Report

**Status:** `PASS`

---

## 1. Summary of Test Suites Executed

| Test Suite | Tool / Command | Result | Summary / Details |
|---|---|---|---|
| **Backend Unit & Regression Tests** | `backend/.venv/bin/pytest backend/tests/ -q --tb=short` | `PASS` | **62 passed, 0 failed** in `18.48s` across 15 test files |
| **Database Migrations Integrity** | `alembic -c backend/alembic.ini current` & `heads` | `PASS` | `e5f6a7b8c9d0 (head)` |
| **Python Package Consistency** | `backend/.venv/bin/python -m pip check` | `PASS` | `No broken requirements found.` |
| **Frontend Component & Integration Tests** | `npm test` (`vitest run`) | `PASS` | **7 test files, 28 tests passed** in `15.49s` |
| **Frontend Pure Logic Subtests** | `tsx --test frontend/src/...` (`node:test`) | `PASS` | **19 subtests passed, 0 failed** across `builderModel`, `draftStorage`, `motionUtils`, `resumeSheetGeometry`, `scrollChoreography` |
| **Strict TypeScript Typecheck** | `npm run lint` (`tsc -p frontend/tsconfig.json --noEmit && tsc -p tsconfig.server.json --noEmit`) | `PASS` | **0 errors** |
| **Production Frontend Build** | `npm run build` (`vite build`) | `PASS` | **1,980 modules** transformed, dist bundled successfully in `820ms` |
| **Full-Stack Smoke & E2E Verification** | Live curl / Python client against port-3000 proxy | `PASS` | Workspace session (`201`), Builder create (`201`), AI Engineer analysis (`201`), PDF Exports (`200`), Cleanup delete (`204`) |
| **NPM Dependency Audit (`npm audit`)** | `npm audit --omit=dev` | `BLOCKED` | `ENOLOCK`: Project uses `bun.lock` (`bun install`), no `package-lock.json` present |
| **Git Diff Audit** | `git status` / `git diff` | `BLOCKED` | Container workspace snapshot has no `.git` metadata (`fatal: not a git repository`) |
