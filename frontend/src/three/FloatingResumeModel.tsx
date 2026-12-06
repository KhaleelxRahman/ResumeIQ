import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  A4_ASPECT_RATIO,
  computeSheetCurlZ,
  createCurledA4SheetGeometry,
} from './resumeSheetGeometry';
import {
  applyPointerParallax,
  evaluateSceneState,
  resolveStoryVisuals,
  type StageMode,
} from './scrollChoreography';

export interface FloatingResumeModelProps {
  maxAnisotropy?: number;
  isSoftwareGl?: boolean;
  active?: boolean;
  mode?: StageMode;
  explicitMode?: StageMode | null;
  scrollProgressRef?: MutableRefObject<number>;
  pointerRef?: MutableRefObject<{ x: number; y: number }>;
}

/**
 * Generates a tileable grayscale fine cotton-paper fiber grain map
 * used as bumpMap and roughnessMap (linear NoColorSpace).
 */
function createPaperGrainTexture(size = 512): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  let seed = 133791;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const base = 188 + (nextRand() - 0.5) * 44;
      const fiber = Math.sin(x * 0.25 + y * 0.08) * 6 + (nextRand() > 0.96 ? 24 : 0);
      const v = Math.max(110, Math.min(248, Math.round(base + fiber)));
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 6);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws an ultra-crisp 2048x2896 A4 physical resume texture (#F4F0E8 matte warm paper,
 * #B8641E paper-accessible accent, clean candidate typography, zero decorative pill clutter).
 */
function createA4ResumeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 2048;
  const height = 2896; // Exact 1 : sqrt(2) A4 proportion
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#F4F0E8';
  ctx.fillRect(0, 0, width, height);

  let seed = 424242;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 18000; i++) {
    const px = nextRand() * width;
    const py = nextRand() * height;
    const isWarm = nextRand() > 0.45;
    ctx.fillStyle = isWarm ? 'rgba(176, 144, 108, 0.065)' : 'rgba(34, 30, 26, 0.036)';
    ctx.fillRect(px, py, 2, 2);
  }

  const marginX = 148;
  const contentW = width - marginX * 2;

  ctx.fillStyle = '#111214';
  ctx.fillRect(marginX, 118, contentW, 5);
  ctx.fillStyle = '#B8641E';
  ctx.fillRect(marginX, 118, 340, 5);

  ctx.fillStyle = '#0B0C0E';
  ctx.font = '700 88px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('ANANYA KULKARNI', marginX, 242);

  ctx.fillStyle = '#24252A';
  ctx.font = '600 37px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('B.Tech Computer Science & Engineering  ·  Class of 2026', marginX, 304);

  ctx.fillStyle = '#313238';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('pune.edu/akulkarni   ·   ananya.k@college.edu   ·   github.com/ananyak', marginX, 362);

  ctx.fillStyle = 'rgba(14, 15, 18, 0.28)';
  ctx.fillRect(marginX, 408, contentW, 2.5);

  const drawSectionHeader = (num: string, title: string, y: number) => {
    ctx.fillStyle = '#A65614';
    ctx.font = '700 29px "JetBrains Mono", monospace';
    ctx.fillText(`${num}   ${title}`, marginX, y);
    ctx.fillStyle = 'rgba(166, 86, 20, 0.42)';
    ctx.fillRect(marginX, y + 18, contentW, 2.5);
  };

  drawSectionHeader('01', 'SUMMARY', 488);
  ctx.fillStyle = '#141518';
  ctx.font = '500 34px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(
    'Final-year engineering student focused on deterministic NLP pipelines, clean REST APIs,',
    marginX,
    558,
  );
  ctx.fillText(
    'and accessible TypeScript web interfaces backed by relational database schemas.',
    marginX,
    612,
  );

  drawSectionHeader('02', 'TECHNICAL SKILLS', 720);
  const skills: Array<[string, string]> = [
    ['Languages', 'Python 3.11, TypeScript, SQL (PostgreSQL), C++'],
    ['Backend & Data', 'Flask 3, SQLAlchemy 2, Alembic, PyMuPDF, spaCy, NLTK'],
    ['Frontend', 'React 18, Vite, Tailwind CSS, Three.js, WCAG 2.1 AA'],
    ['Testing & Ops', 'Pytest, Vitest, Docker, GitHub Actions, ReportLab'],
  ];
  skills.forEach(([group, items], idx) => {
    const rowY = 794 + idx * 64;
    ctx.fillStyle = '#0B0C0E';
    ctx.font = '700 32px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(group, marginX, rowY);

    ctx.fillStyle = '#17181C';
    ctx.font = '500 32px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(items, marginX + 340, rowY);
  });

  drawSectionHeader('03', 'EXPERIENCE', 1106);

  ctx.fillStyle = '#0B0C0E';
  ctx.font = '700 38px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('Software Engineering Intern — ClearGrid Systems', marginX, 1182);

  ctx.fillStyle = '#A65614';
  ctx.font = '600 27px "JetBrains Mono", monospace';
  ctx.fillText('May 2025 – Jul 2025   ·   Bengaluru (Remote)', marginX, 1228);

  const expBullets = [
    '• Built Pydantic request validation schemas reducing invalid payload errors by 38% across 6 endpoints.',
    '• Authored 24 automated Pytest integration checks covering PDF text extraction and database rollbacks.',
    '• Refactored React tabular audit views for keyboard-only navigation and WCAG 2.1 AA contrast.',
  ];
  ctx.fillStyle = '#141518';
  ctx.font = '500 32px "Plus Jakarta Sans", -apple-system, sans-serif';
  expBullets.forEach((line, idx) => {
    ctx.fillText(line, marginX, 1292 + idx * 54);
  });

  drawSectionHeader('04', 'SELECTED ENGINEERING PROJECTS', 1522);

  ctx.fillStyle = '#0B0C0E';
  ctx.font = '700 37px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('Deterministic ATS Keyword & Evidence Auditor', marginX, 1598);

  ctx.fillStyle = '#313238';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText('Python · Flask · PyMuPDF · spaCy · SQLite   |   Jan 2026 – Apr 2026', marginX, 1642);

  ctx.fillStyle = '#141518';
  ctx.font = '500 32px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(
    '• Implemented boundary-guarded matching for C, C++, C#, R, and Go without false substring hits.',
    marginX,
    1704,
  );
  ctx.fillText(
    '• Designed 100-point student-fair rubric scoring with direct line-level evidence citations.',
    marginX,
    1756,
  );

  ctx.fillStyle = '#0B0C0E';
  ctx.font = '700 37px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('SQL Query & Indexing Telemetry Workbench', marginX, 1864);

  ctx.fillStyle = '#313238';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText('PostgreSQL · SQLAlchemy · React · Vitest   |   Aug 2025 – Dec 2025', marginX, 1908);

  ctx.fillStyle = '#141518';
  ctx.font = '500 32px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(
    '• Cut p95 aggregation latency by 42% using composite B-tree indexes across 18 test workloads.',
    marginX,
    1970,
  );
  ctx.fillText(
    '• Generated reproducible single-column PDF diagnostics exported through ReportLab.',
    marginX,
    2022,
  );

  drawSectionHeader('05', 'EDUCATION', 2144);

  ctx.fillStyle = '#0B0C0E';
  ctx.font = '700 37px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('Bachelor of Technology in Computer Science & Engineering', marginX, 2220);

  ctx.fillStyle = '#24252A';
  ctx.font = '600 32px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('Pune Institute of Computer Technology   ·   CGPA: 9.04 / 10.0   ·   2022 – 2026', marginX, 2274);

  ctx.fillStyle = '#313238';
  ctx.font = '500 30px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(
    'Coursework: Data Structures, Operating Systems, Database Management, Natural Language Processing',
    marginX,
    2328,
  );

  ctx.fillStyle = 'rgba(14, 15, 18, 0.28)';
  ctx.fillRect(marginX, 2652, contentW, 2.5);

  ctx.fillStyle = '#313238';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('EXAMPLE RESUME DATA  ·  SINGLE-COLUMN A4 ATS LAYOUT', marginX, 2714);

  ctx.fillStyle = '#A65614';
  ctx.fillText('PAGE 1 / 1', width - marginX - 150, 2714);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an architectural single-column structure & margin grid texture
 * rendered on the separated top plane in Layers/Explode and subtly in Scan mode.
 */
function createStructureGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 1448;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, width, height);

  const marginX = 74;
  const contentW = width - marginX * 2;

  ctx.fillStyle = 'rgba(240, 163, 90, 0.05)';
  ctx.fillRect(marginX, 54, contentW, height - 108);

  ctx.strokeStyle = 'rgba(240, 163, 90, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(marginX, 54, contentW, height - 108);

  const sectionBands: Array<{ label: string; y: number; h: number }> = [
    { label: '01 · SUMMARY', y: 222, h: 108 },
    { label: '02 · SKILLS', y: 344, h: 174 },
    { label: '03 · EXPERIENCE', y: 534, h: 192 },
    { label: '04 · PROJECTS', y: 742, h: 294 },
    { label: '05 · EDUCATION', y: 1054, h: 158 },
  ];

  ctx.font = '700 18px "JetBrains Mono", monospace';
  sectionBands.forEach((band) => {
    ctx.fillStyle = 'rgba(240, 163, 90, 0.08)';
    ctx.fillRect(marginX + 12, band.y, contentW - 24, band.h);

    ctx.strokeStyle = 'rgba(184, 100, 30, 0.78)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(marginX + 12, band.y, contentW - 24, band.h);
    ctx.setLineDash([]);

    ctx.fillStyle = '#111214';
    ctx.fillRect(marginX + 16, band.y - 12, 178, 22);
    ctx.fillStyle = '#F0A35A';
    ctx.fillText(band.label, marginX + 24, band.y + 5);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Crisp evidence-registration and improved-line callouts revealed subtly during the Rebuild scene.
 */
function createRebuildHighlightTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 1448;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, width, height);

  const marginX = 74;
  const contentW = width - marginX * 2;

  // Precision perimeter registration marks
  ctx.strokeStyle = 'rgba(184, 100, 30, 0.85)';
  ctx.lineWidth = 3;
  const arm = 26;
  const corners = [
    [marginX, 54, 1, 1],
    [marginX + contentW, 54, -1, 1],
    [marginX, height - 54, 1, -1],
    [marginX + contentW, height - 54, -1, -1],
  ];
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + arm * dy);
    ctx.lineTo(x, y);
    ctx.lineTo(x + arm * dx, y);
    ctx.stroke();
  });

  // Subtle amber verification underlines highlighting strengthened impact & skill rows
  const highlights = [
    { y: 400, w: 690, tag: 'EXACT SKILLS VERIFIED' },
    { y: 650, w: 770, tag: 'QUANTIFIED OUTCOME' },
    { y: 856, w: 740, tag: 'BOUNDARY-SAFE KEYWORDS' },
    { y: 988, w: 720, tag: 'SINGLE-COLUMN LOCKED' },
  ];

  ctx.font = '700 15px "JetBrains Mono", monospace';
  highlights.forEach((item) => {
    ctx.fillStyle = 'rgba(240, 163, 90, 0.14)';
    ctx.fillRect(marginX + 6, item.y - 16, item.w, 22);

    ctx.fillStyle = '#B8641E';
    ctx.fillRect(marginX + 6, item.y + 4, item.w, 2.5);

    ctx.fillStyle = '#111214';
    ctx.fillRect(marginX + item.w - 224, item.y - 36, 230, 19);
    ctx.fillStyle = '#F0A35A';
    ctx.fillText(item.tag, marginX + item.w - 216, item.y - 22);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 244);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.96)');
    grad.addColorStop(0.42, 'rgba(0, 0, 0, 0.62)');
    grad.addColorStop(0.76, 'rgba(0, 0, 0, 0.2)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Single-face curved overlay geometry aligned with the A4 sheet curvature for Layers/Rebuild planes.
 */
function createCurledOverlayGeometry(
  width = 2.04,
  segX = 44,
  segY = 62,
  curlStrength = 0.13,
  zOffset = 0.022,
): THREE.BufferGeometry {
  const height = width / A4_ASPECT_RATIO;
  const cols = segX + 1;
  const rows = segY + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);

  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const idx = iy * cols + ix;
      const u = ix / segX;
      const v = iy / segY;
      const nu = u - 0.5;
      const nv = v - 0.5;
      positions[idx * 3] = nu * width;
      positions[idx * 3 + 1] = nv * height;
      positions[idx * 3 + 2] = computeSheetCurlZ(nu, nv, curlStrength) + zOffset;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  const indices: number[] = [];
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createCurvedScanRibbonGeometry(
  width = 2.04,
  curlStrength = 0.13,
  ribbonHeight = 0.02,
): THREE.BufferGeometry {
  const segX = 44;
  const cols = segX + 1;
  const positions = new Float32Array(cols * 2 * 3);
  const indices: number[] = [];

  for (let ix = 0; ix < cols; ix++) {
    const u = ix / segX;
    const nu = u - 0.5;
    const x = nu * width;
    const z = computeSheetCurlZ(nu, 0, curlStrength) + 0.026;
    const topIdx = ix * 2;
    const botIdx = topIdx + 1;
    positions[topIdx * 3] = x;
    positions[topIdx * 3 + 1] = ribbonHeight / 2;
    positions[topIdx * 3 + 2] = z;

    positions[botIdx * 3] = x;
    positions[botIdx * 3 + 1] = -ribbonHeight / 2;
    positions[botIdx * 3 + 2] = z;
  }

  for (let ix = 0; ix < segX; ix++) {
    const t0 = ix * 2;
    const b0 = t0 + 1;
    const t1 = t0 + 2;
    const b1 = t0 + 3;
    indices.push(t0, b0, b1, t0, b1, t1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function FloatingResumeModel({
  maxAnisotropy = 4,
  isSoftwareGl = false,
  active = true,
  mode = 'document',
  explicitMode = null,
  scrollProgressRef,
  pointerRef,
}: FloatingResumeModelProps) {
  const sheetGroupRef = useRef<THREE.Group>(null);
  const backLayerMeshRef = useRef<THREE.Mesh>(null);
  const gridLayerMeshRef = useRef<THREE.Mesh>(null);
  const rebuildLayerMeshRef = useRef<THREE.Mesh>(null);
  const scanMeshRef = useRef<THREE.Mesh>(null);
  const scanAuraMeshRef = useRef<THREE.Mesh>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const layerSepRef = useRef(0);
  const invalidate = useThree((s) => s.invalidate);

  const sheetWidth = 2.04;
  const sheetHeight = sheetWidth / A4_ASPECT_RATIO;

  const { resumeTex, gridTex, rebuildTex, paperGrainTex, shadowTex } = useMemo(() => {
    const effectiveAniso = Math.min(8, Math.max(1, maxAnisotropy));
    return {
      resumeTex: createA4ResumeTexture(effectiveAniso),
      gridTex: createStructureGridTexture(effectiveAniso),
      rebuildTex: createRebuildHighlightTexture(effectiveAniso),
      paperGrainTex: createPaperGrainTexture(512),
      shadowTex: createContactShadowTexture(),
    };
  }, [maxAnisotropy]);

  const { sheetGeometry, gridGeometry, rebuildGeometry, scanGeometry, scanAuraGeometry } = useMemo(() => {
    return {
      sheetGeometry: createCurledA4SheetGeometry({
        width: sheetWidth,
        thickness: 0.036,
        segX: 44,
        segY: 62,
        curlStrength: 0.13,
      }),
      gridGeometry: createCurledOverlayGeometry(sheetWidth, 44, 62, 0.13, 0.022),
      rebuildGeometry: createCurledOverlayGeometry(sheetWidth, 44, 62, 0.13, 0.024),
      scanGeometry: createCurvedScanRibbonGeometry(sheetWidth, 0.13, 0.022),
      scanAuraGeometry: createCurvedScanRibbonGeometry(sheetWidth, 0.13, 0.16),
    };
  }, [sheetWidth]);

  const {
    frontMaterial,
    edgeBackMaterial,
    backingMaterial,
    gridMaterial,
    rebuildMaterial,
    shadowMaterial,
    scanMaterial,
    scanAuraMaterial,
  } = useMemo(() => {
    const front = new THREE.MeshStandardMaterial({
      color: '#F7F3EA',
      map: resumeTex,
      bumpMap: paperGrainTex,
      bumpScale: 0.011,
      roughnessMap: paperGrainTex,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.14,
    });

    const edgeBack = new THREE.MeshStandardMaterial({
      color: '#E6E1D8',
      bumpMap: paperGrainTex,
      bumpScale: 0.006,
      roughness: 0.44,
      metalness: 0.02,
      envMapIntensity: 0.62,
    });

    const backing = new THREE.MeshStandardMaterial({
      color: '#CDC6B8',
      bumpMap: paperGrainTex,
      bumpScale: 0.009,
      roughness: 0.85,
      metalness: 0.0,
      envMapIntensity: 0.25,
    });

    const grid = new THREE.MeshBasicMaterial({
      map: gridTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const rebuild = new THREE.MeshBasicMaterial({
      map: rebuildTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const shadow = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });

    const scan = new THREE.MeshBasicMaterial({
      color: '#F0A35A',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const scanAura = new THREE.MeshBasicMaterial({
      color: '#F0A35A',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    return {
      frontMaterial: front,
      edgeBackMaterial: edgeBack,
      backingMaterial: backing,
      gridMaterial: grid,
      rebuildMaterial: rebuild,
      shadowMaterial: shadow,
      scanMaterial: scan,
      scanAuraMaterial: scanAura,
    };
  }, [resumeTex, gridTex, rebuildTex, paperGrainTex, shadowTex]);

  // Snap initial pose directly to the current scroll progress on mount to avoid flash on reload
  useLayoutEffect(() => {
    if (!sheetGroupRef.current) return;
    const progress = scrollProgressRef?.current ?? 0;
    const evaluated = evaluateSceneState(progress);
    const activeOverride = explicitMode !== undefined ? explicitMode : mode === 'document' ? null : mode;
    const visuals = resolveStoryVisuals(progress, activeOverride, 0, isSoftwareGl);

    sheetGroupRef.current.position.set(...evaluated.sheetPosition);
    sheetGroupRef.current.rotation.set(
      evaluated.sheetRotation[0],
      evaluated.sheetRotation[1] + visuals.layerSeparation * 0.14,
      evaluated.sheetRotation[2],
    );
    sheetGroupRef.current.scale.setScalar(evaluated.sheetScale);
    layerSepRef.current = visuals.layerSeparation;
    invalidate();
  }, [explicitMode, invalidate, isSoftwareGl, mode, scrollProgressRef]);

  useEffect(() => {
    invalidate();
  }, [invalidate, resumeTex, sheetGeometry, mode, explicitMode]);

  // Dispose every GPU allocation cleanly on unmount
  useEffect(() => {
    return () => {
      sheetGeometry.dispose();
      gridGeometry.dispose();
      rebuildGeometry.dispose();
      scanGeometry.dispose();
      scanAuraGeometry.dispose();
      resumeTex.dispose();
      gridTex.dispose();
      rebuildTex.dispose();
      paperGrainTex.dispose();
      shadowTex.dispose();
      frontMaterial.dispose();
      edgeBackMaterial.dispose();
      backingMaterial.dispose();
      gridMaterial.dispose();
      rebuildMaterial.dispose();
      shadowMaterial.dispose();
      scanMaterial.dispose();
      scanAuraMaterial.dispose();
    };
  }, [
    sheetGeometry,
    gridGeometry,
    rebuildGeometry,
    scanGeometry,
    scanAuraGeometry,
    resumeTex,
    gridTex,
    rebuildTex,
    paperGrainTex,
    shadowTex,
    frontMaterial,
    edgeBackMaterial,
    backingMaterial,
    gridMaterial,
    rebuildMaterial,
    shadowMaterial,
    scanMaterial,
    scanAuraMaterial,
  ]);

  // Synchronized scroll choreography + active inspection mode + bounded pointer parallax
  useFrame((state, delta) => {
    if (!sheetGroupRef.current) return;
    const progress = scrollProgressRef?.current ?? 0;
    const evaluated = evaluateSceneState(progress);
    const t = state.clock.getElapsedTime();
    const activeOverride =
      explicitMode !== undefined ? explicitMode : mode === 'document' ? null : mode;
    const modeVisuals = resolveStoryVisuals(progress, activeOverride, t, isSoftwareGl);

    const px = !isSoftwareGl && pointerRef ? pointerRef.current.x : 0;
    const py = !isSoftwareGl && pointerRef ? pointerRef.current.y : 0;
    const targetRot = applyPointerParallax(evaluated.sheetRotation, px, py, 0.04);

    // Subtle idle vertical float when resting near hero start on GPU
    const idleWeight = isSoftwareGl || !active ? 0 : Math.max(0, 1 - progress * 8);
    const idleBreathY = Math.sin(t * 0.9) * 0.016 * idleWeight;
    const idleYaw = Math.sin(t * 0.55) * 0.012 * idleWeight;

    // Gentle parallax turn during Layers/Explode so paper stack depth reads crisply
    const layerYawOffset = modeVisuals.layerSeparation * 0.14;

    const tx = evaluated.sheetPosition[0];
    const ty = evaluated.sheetPosition[1] + idleBreathY;
    const tz = evaluated.sheetPosition[2];
    const rx = targetRot[0];
    const ry = targetRot[1] + idleYaw + layerYawOffset;
    const rz = targetRot[2];
    const s = evaluated.sheetScale;

    if (isSoftwareGl || !active) {
      sheetGroupRef.current.position.set(tx, ty, tz);
      sheetGroupRef.current.rotation.set(rx, ry, rz);
      sheetGroupRef.current.scale.setScalar(s);
      layerSepRef.current = modeVisuals.layerSeparation;
    } else {
      const dt = Math.min(0.05, delta);
      const lambda = 7.5;
      sheetGroupRef.current.position.x = THREE.MathUtils.damp(sheetGroupRef.current.position.x, tx, lambda, dt);
      sheetGroupRef.current.position.y = THREE.MathUtils.damp(sheetGroupRef.current.position.y, ty, lambda, dt);
      sheetGroupRef.current.position.z = THREE.MathUtils.damp(sheetGroupRef.current.position.z, tz, lambda, dt);
      sheetGroupRef.current.rotation.x = THREE.MathUtils.damp(sheetGroupRef.current.rotation.x, rx, lambda, dt);
      sheetGroupRef.current.rotation.y = THREE.MathUtils.damp(sheetGroupRef.current.rotation.y, ry, lambda, dt);
      sheetGroupRef.current.rotation.z = THREE.MathUtils.damp(sheetGroupRef.current.rotation.z, rz, lambda, dt);
      const nextScale = THREE.MathUtils.damp(sheetGroupRef.current.scale.x, s, lambda, dt);
      sheetGroupRef.current.scale.setScalar(nextScale);
      layerSepRef.current = THREE.MathUtils.damp(
        layerSepRef.current,
        modeVisuals.layerSeparation,
        7.5,
        dt,
      );
    }

    const sep = layerSepRef.current;

    // Layer 1: Paper stock backing plate separates cleanly behind printed typography in Explode/Layers
    if (backLayerMeshRef.current) {
      backLayerMeshRef.current.visible = sep > 0.015;
      backLayerMeshRef.current.position.set(0.055 * sep, -0.03 * sep, -0.16 * sep);
    }

    // Layer 3: Structural margin & reading-zone guide layer separates forward in Explode/Layers
    if (gridLayerMeshRef.current) {
      const targetGridOpacity = modeVisuals.layerGridOpacity;
      gridMaterial.opacity =
        isSoftwareGl || !active
          ? targetGridOpacity
          : THREE.MathUtils.damp(gridMaterial.opacity, targetGridOpacity, 8, Math.min(0.05, delta));
      gridLayerMeshRef.current.visible = gridMaterial.opacity > 0.015;
      gridLayerMeshRef.current.position.set(-0.05 * sep, 0.025 * sep, 0.16 * sep);
    }

    // Rebuild improvement verification highlights locked flat onto the reassembled A4 face
    if (rebuildLayerMeshRef.current) {
      const targetRebuildOpacity = modeVisuals.rebuildHighlight * 0.92;
      rebuildMaterial.opacity =
        isSoftwareGl || !active
          ? targetRebuildOpacity
          : THREE.MathUtils.damp(rebuildMaterial.opacity, targetRebuildOpacity, 8, Math.min(0.05, delta));
      rebuildLayerMeshRef.current.visible = rebuildMaterial.opacity > 0.02;
    }

    // Grounding shadow responds gently to sheet elevation and rotation
    if (shadowMeshRef.current) {
      shadowMeshRef.current.rotation.z = -0.26 + sheetGroupRef.current.rotation.y * 0.35;
      shadowMeshRef.current.position.x = 0.1 + sheetGroupRef.current.position.x * 0.6;
    }

    // Optical ATS hairline + aura sweep strictly across the front surface in Scan scene / ATS Scan mode
    if (scanMeshRef.current && scanAuraMeshRef.current) {
      scanMeshRef.current.visible = modeVisuals.scanActive;
      scanAuraMeshRef.current.visible = modeVisuals.scanActive;
      if (modeVisuals.scanActive) {
        const yPos = (0.46 - modeVisuals.scanPosition * 0.92) * sheetHeight;
        scanMeshRef.current.position.y = yPos;
        scanAuraMeshRef.current.position.y = yPos;
        scanMaterial.opacity = Math.min(0.92, modeVisuals.scanOpacity + 0.12);
        scanAuraMaterial.opacity = modeVisuals.scanOpacity * 0.16;
      } else {
        scanMaterial.opacity = 0;
        scanAuraMaterial.opacity = 0;
      }
    }
  });

  return (
    <group>
      {/* Deep soft grounding shadow underneath the tilted A4 sheet */}
      <mesh
        ref={shadowMeshRef}
        position={[0.1, -1.5, -0.22]}
        rotation={[-Math.PI / 2, 0, -0.26]}
        material={shadowMaterial}
      >
        <planeGeometry args={[3.9, 1.85]} />
      </mesh>

      {/* Hero A4 Physical Curled Paper Sheet & Synchronized Inspection Layers */}
      <group
        ref={sheetGroupRef}
        position={[0.02, 0.14, 0]}
        rotation={[-0.08, -0.34, 0.05]}
      >
        {/* Separated Back Paper Stock Plate (Explode / Layers) */}
        <mesh
          ref={backLayerMeshRef}
          geometry={sheetGeometry}
          material={backingMaterial}
          visible={false}
        />

        {/* Primary Printed A4 Resume Sheet */}
        <mesh
          geometry={sheetGeometry}
          material={[frontMaterial, edgeBackMaterial]}
          castShadow={!isSoftwareGl}
          receiveShadow={!isSoftwareGl}
        />

        {/* Separated Front Structural Grid & Section Zone Overlay */}
        <mesh
          ref={gridLayerMeshRef}
          geometry={gridGeometry}
          material={gridMaterial}
          visible={false}
        />

        {/* Rebuild Scene: Locked Verification Registration & Improved Lines Overlay */}
        <mesh
          ref={rebuildLayerMeshRef}
          geometry={rebuildGeometry}
          material={rebuildMaterial}
          visible={false}
        />

        {/* Animated Optical ATS Parse Beam + Soft Glow Skirt */}
        <mesh
          ref={scanAuraMeshRef}
          geometry={scanAuraGeometry}
          material={scanAuraMaterial}
          visible={false}
        />
        <mesh
          ref={scanMeshRef}
          geometry={scanGeometry}
          material={scanMaterial}
          visible={false}
        />
      </group>
    </group>
  );
}
