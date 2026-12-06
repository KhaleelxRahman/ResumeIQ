# 09 — Performance Report

**Status:** `PASS` (Headless Container) / `NEEDS HUMAN VERIFICATION` (Physical HP EliteBook 840 G7 / Intel UHD Gen 9 / Charger vs Battery)

---

## 1. WebGL & Rendering Performance Telemetry

Measured in headless Chromium (`1440×900`, DPR 1.0, SwiftShader Vulkan backend) and Vite production build (`dist/`):

| Metric | Measured Value | Target Budget | Status |
|---|---|---|---|
| **Average Frame Time (30–40 RAF frames)** | `16.66 ms` | `<= 33.3 ms` (30 FPS) | `PASS` |
| **p95 Frame Time** | `16.80 ms` | `<= 33.3 ms` | `PASS` |
| **Max Frame Time** | `16.80 ms` | `<= 50.0 ms` | `PASS` |
| **JavaScript Heap (Used / Total)** | `54.17 MB` / `73.05 MB` | `<= 150 MB` | `PASS` |
| **Memory Growth across Mount/Unmount / Back Navigation** | `0.00 MB` (`54.17 MB` -> `54.17 MB`) | `<= 2.0 MB` | `PASS` |
| **Canvas Count per Route** | `1` (Landing), `0` (Analyze/Builder/History/About) | `1` max | `PASS` |
| **Draw Calls (Document Mode)** | `2` (Shadow + Sheet) | `<= 15` | `PASS` |
| **Draw Calls (Layers / Explode Mode)** | `4` (Shadow + Back + Sheet + Grid) | `<= 20` | `PASS` |
| **Triangle Count (Document Mode)** | `11,338` triangles | `<= 50,000` | `PASS` |
| **Triangle Count (Explode Mode)** | `28,130` triangles | `<= 75,000` | `PASS` |
| **Texture GPU Memory (5 Textures)** | `35.94 MB` RGBA raw (`2048×2896` A4 resume + `1024×1448` grid/rebuild + `512×512` grain/shadow) | `<= 64 MB` | `PASS` |

---

## 2. Resource Optimization Strategy

1. **Lazy 3D Loading (`Suspense` + `lazy`)**: Three.js engine and heavy geometry/textures load asynchronously only when the hero stage is mounted on desktop viewports with WebGL and motion enabled.
2. **Tab Visibility & Viewport Culling (`IntersectionObserver` + `visibilitychange`)**: `Resume3DEngine` pauses continuous rendering and RAF loops when out of viewport or when the browser tab is hidden.
3. **Software GL Demand Rendering**: Headless or software-rendered WebGL environments (e.g. SwiftShader) automatically switch `frameloop` to `'demand'` and limit DPR to 1, preventing CPU throttling.
4. **Compositor-Only Motion**: GSAP and Lenis use transform and opacity properties exclusively, avoiding layout thrashing and paint bottlenecks.
