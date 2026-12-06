import { clampMotionProgress } from '../components/motionUtils';

export type Vec3Tuple = [number, number, number];
export type StageMode = 'document' | 'ats-scan' | 'layers';
export type StorySceneId = 'reveal' | 'inspect' | 'scan' | 'explode' | 'rebuild' | 'action';

export interface StorySceneSpec {
  index: number;
  id: StorySceneId;
  code: string;
  label: string;
  headline: string;
  start: number;
  end: number;
  anchorId: string;
  autoMode: StageMode;
  annotationDetail: string;
}

export const STORY_SCENES: readonly StorySceneSpec[] = [
  {
    index: 0,
    id: 'reveal',
    code: '01',
    label: 'Reveal',
    headline: 'Beyond the Resume',
    start: 0,
    end: 0.12,
    anchorId: 'scene-reveal',
    autoMode: 'document',
    annotationDetail: 'Single-column A4 · Edge grain',
  },
  {
    index: 1,
    id: 'inspect',
    code: '02',
    label: 'Inspect',
    headline: 'Your resume, understood',
    start: 0.12,
    end: 0.28,
    anchorId: 'scene-inspect',
    autoMode: 'document',
    annotationDetail: 'Typography pass · Reading order',
  },
  {
    index: 2,
    id: 'scan',
    code: '03',
    label: 'Scan',
    headline: 'ATS analysis',
    start: 0.28,
    end: 0.48,
    anchorId: 'scene-scan',
    autoMode: 'ats-scan',
    annotationDetail: 'Optical parse · Keyword sweep',
  },
  {
    index: 3,
    id: 'explode',
    code: '04',
    label: 'Explode',
    headline: 'Skills and gaps',
    start: 0.48,
    end: 0.68,
    anchorId: 'scene-explode',
    autoMode: 'layers',
    annotationDetail: 'Paper depth · 3-layer stack',
  },
  {
    index: 4,
    id: 'rebuild',
    code: '05',
    label: 'Rebuild',
    headline: 'Smart feedback',
    start: 0.68,
    end: 0.85,
    anchorId: 'scene-rebuild',
    autoMode: 'document',
    annotationDetail: 'Layers locked · Evidence refined',
  },
  {
    index: 5,
    id: 'action',
    code: '06',
    label: 'Action',
    headline: 'Analyze your resume',
    start: 0.85,
    end: 1.0,
    anchorId: 'scene-action',
    autoMode: 'document',
    annotationDetail: 'Ready for scoring · PDF & DOCX',
  },
] as const;

export interface SceneMotionKeyframe {
  progress: number;
  sheetPosition: Vec3Tuple;
  sheetRotation: Vec3Tuple;
  sheetScale: number;
  cameraPosition: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  cameraFov: number;
  rimIntensity: number;
  scanProgress: number;
  layerSeparation: number;
  rebuildAccent: number;
}

export interface EvaluatedSceneState extends SceneMotionKeyframe {
  scene: StorySceneSpec;
  beatIndex: number;
}

export interface BeatAnnotation {
  beatIndex: number;
  sceneId: StorySceneId;
  sceneCode: string;
  sceneLabel: string;
  eyebrow: string;
  detail: string;
}

/**
 * Six-scene keyframes preserving Gate 1 exact resting pose at progress = 0:
 * Reveal -> Inspect -> Scan -> Explode -> Rebuild -> Action.
 */
export const MOTION_KEYFRAMES: readonly SceneMotionKeyframe[] = [
  {
    // 0% — Reveal (exact Gate 1 resting pose)
    progress: 0,
    sheetPosition: [0.02, 0.14, 0],
    sheetRotation: [-0.08, -0.34, 0.05],
    sheetScale: 1,
    cameraPosition: [0.06, -0.02, 5.75],
    cameraTarget: [0, 0, 0],
    cameraFov: 36,
    rimIntensity: 3.6,
    scanProgress: 0,
    layerSeparation: 0,
    rebuildAccent: 0,
  },
  {
    // 20% — Inspect (close pass across crisp typography)
    progress: 0.2,
    sheetPosition: [0.01, 0.09, 0.08],
    sheetRotation: [-0.03, -0.11, 0.014],
    sheetScale: 1.015,
    cameraPosition: [0.01, 0.1, 4.96],
    cameraTarget: [0, 0.08, 0],
    cameraFov: 34.5,
    rimIntensity: 4.1,
    scanProgress: 0.08,
    layerSeparation: 0,
    rebuildAccent: 0,
  },
  {
    // 38% — Scan (optical plane sweeps vertically, example skill highlights)
    progress: 0.38,
    sheetPosition: [0, 0.06, 0.1],
    sheetRotation: [-0.025, -0.08, 0.008],
    sheetScale: 1.01,
    cameraPosition: [-0.01, 0.04, 5.22],
    cameraTarget: [0, 0.03, 0],
    cameraFov: 35.2,
    rimIntensity: 4.25,
    scanProgress: 0.56,
    layerSeparation: 0,
    rebuildAccent: 0,
  },
  {
    // 58% — Explode (3 physical paper/grid/typography layers separate cleanly in Z)
    progress: 0.58,
    sheetPosition: [-0.04, 0.04, 0.08],
    sheetRotation: [0.035, 0.2, -0.022],
    sheetScale: 1,
    cameraPosition: [-0.09, 0.03, 5.36],
    cameraTarget: [0, 0.02, 0],
    cameraFov: 36,
    rimIntensity: 4.35,
    scanProgress: 0.84,
    layerSeparation: 1,
    rebuildAccent: 0,
  },
  {
    // 77% — Rebuild (layers reassemble cleanly and improved structural lines lock in)
    progress: 0.77,
    sheetPosition: [0.01, 0.05, 0.04],
    sheetRotation: [-0.045, -0.15, 0.02],
    sheetScale: 1.005,
    cameraPosition: [0.03, 0.02, 5.42],
    cameraTarget: [0, 0.02, 0],
    cameraFov: 35.5,
    rimIntensity: 3.95,
    scanProgress: 0.94,
    layerSeparation: 0,
    rebuildAccent: 1,
  },
  {
    // 100% — Action (poised resting resume beside final CTA)
    progress: 1,
    sheetPosition: [0.02, 0.04, 0],
    sheetRotation: [-0.06, -0.24, 0.03],
    sheetScale: 0.98,
    cameraPosition: [0.05, 0, 5.56],
    cameraTarget: [0, 0, 0],
    cameraFov: 36,
    rimIntensity: 3.7,
    scanProgress: 1,
    layerSeparation: 0,
    rebuildAccent: 0.35,
  },
] as const;

function smoothstep01(t: number): number {
  const c = clampMotionProgress(t);
  return c * c * (3 - 2 * c);
}

function lerpScalar(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return [
    lerpScalar(a[0], b[0], t),
    lerpScalar(a[1], b[1], t),
    lerpScalar(a[2], b[2], t),
  ];
}

/**
 * Returns the active scene specification (0..5) for normalized progress [0, 1].
 */
export function getStorySceneAtProgress(rawProgress: number): StorySceneSpec {
  const p = clampMotionProgress(rawProgress);
  for (let i = 0; i < STORY_SCENES.length; i++) {
    const scene = STORY_SCENES[i];
    if (i === STORY_SCENES.length - 1 || p < scene.end) {
      return scene;
    }
  }
  return STORY_SCENES[STORY_SCENES.length - 1];
}

/**
 * Evaluates deterministic camera, sheet, lighting, optical scan, layer separation,
 * and rebuild registration highlight along normalized scroll progress [0, 1].
 */
export function evaluateSceneState(rawProgress: number): EvaluatedSceneState {
  const progress = clampMotionProgress(rawProgress);
  const scene = getStorySceneAtProgress(progress);
  const first = MOTION_KEYFRAMES[0];
  const last = MOTION_KEYFRAMES[MOTION_KEYFRAMES.length - 1];

  if (progress <= first.progress) {
    return { ...first, progress: 0, scene, beatIndex: scene.index };
  }
  if (progress >= last.progress) {
    return { ...last, progress: 1, scene, beatIndex: scene.index };
  }

  for (let i = 0; i < MOTION_KEYFRAMES.length - 1; i++) {
    const start = MOTION_KEYFRAMES[i];
    const end = MOTION_KEYFRAMES[i + 1];
    if (progress >= start.progress && progress <= end.progress) {
      const span = Math.max(1e-6, end.progress - start.progress);
      const localT = smoothstep01((progress - start.progress) / span);
      return {
        progress,
        scene,
        beatIndex: scene.index,
        sheetPosition: lerpVec3(start.sheetPosition, end.sheetPosition, localT),
        sheetRotation: lerpVec3(start.sheetRotation, end.sheetRotation, localT),
        sheetScale: lerpScalar(start.sheetScale, end.sheetScale, localT),
        cameraPosition: lerpVec3(start.cameraPosition, end.cameraPosition, localT),
        cameraTarget: lerpVec3(start.cameraTarget, end.cameraTarget, localT),
        cameraFov: lerpScalar(start.cameraFov, end.cameraFov, localT),
        rimIntensity: lerpScalar(start.rimIntensity, end.rimIntensity, localT),
        scanProgress: lerpScalar(start.scanProgress, end.scanProgress, localT),
        layerSeparation: lerpScalar(start.layerSeparation, end.layerSeparation, localT),
        rebuildAccent: progress >= 0.68 ? lerpScalar(start.rebuildAccent, end.rebuildAccent, localT) : 0,
      };
    }
  }

  return { ...last, progress, scene, beatIndex: scene.index };
}

/**
 * Applies bounded pointer micro-tilt to sheet rotation without exceeding safe viewing angles.
 */
export function applyPointerParallax(
  baseRotation: Vec3Tuple,
  pointerX: number,
  pointerY: number,
  maxRadians = 0.045,
): Vec3Tuple {
  const safeX = Number.isFinite(pointerX) ? Math.max(-1, Math.min(1, pointerX)) : 0;
  const safeY = Number.isFinite(pointerY) ? Math.max(-1, Math.min(1, pointerY)) : 0;
  const safeMax = Number.isFinite(maxRadians) ? Math.max(0, Math.min(0.12, maxRadians)) : 0.045;

  return [
    baseRotation[0] + safeY * safeMax * 0.72,
    baseRotation[1] + safeX * safeMax,
    baseRotation[2] - safeX * safeMax * 0.25,
  ];
}

export interface StageModeOption {
  id: StageMode;
  label: string;
  description: string;
}

export const STAGE_MODE_OPTIONS: readonly StageModeOption[] = [
  {
    id: 'document',
    label: 'Document',
    description: 'Clean single-column A4 resume presentation',
  },
  {
    id: 'ats-scan',
    label: 'ATS Scan',
    description: 'Animated optical scanning pass across reading order',
  },
  {
    id: 'layers',
    label: 'Layers',
    description: 'Separated paper stock, layout grid, and typography',
  },
] as const;

export interface EvaluatedModeVisuals {
  mode: StageMode;
  scanActive: boolean;
  scanPosition: number;
  scanOpacity: number;
  layerSeparation: number;
  layerGridOpacity: number;
  rebuildHighlight: number;
}

/**
 * Evaluates deterministic layer offsets and optical scan visuals for the active stage mode.
 */
export function evaluateModeVisuals(
  mode: StageMode,
  elapsedSeconds = 0,
  reducedMotion = false,
): EvaluatedModeVisuals {
  if (mode === 'ats-scan') {
    const safeTime = Number.isFinite(elapsedSeconds) && elapsedSeconds > 0 ? elapsedSeconds : 0;
    if (reducedMotion) {
      return {
        mode,
        scanActive: true,
        scanPosition: 0.44,
        scanOpacity: 0.76,
        layerSeparation: 0,
        layerGridOpacity: 0.14,
        rebuildHighlight: 0,
      };
    }
    const sweep = 0.5 - 0.5 * Math.cos(safeTime * 1.45);
    return {
      mode,
      scanActive: true,
      scanPosition: 0.08 + sweep * 0.84,
      scanOpacity: 0.68 + 0.14 * Math.sin(safeTime * 2.9),
      layerSeparation: 0,
      layerGridOpacity: 0.18,
      rebuildHighlight: 0,
    };
  }

  if (mode === 'layers') {
    return {
      mode,
      scanActive: false,
      scanPosition: 0.5,
      scanOpacity: 0,
      layerSeparation: 1,
      layerGridOpacity: 0.9,
      rebuildHighlight: 0,
    };
  }

  return {
    mode: 'document',
    scanActive: false,
    scanPosition: 0.5,
    scanOpacity: 0,
    layerSeparation: 0,
    layerGridOpacity: 0,
    rebuildHighlight: 0,
  };
}

/**
 * Combines explicit user mode selection with continuous 6-scene scroll choreography.
 * When `explicitMode === null`, scroll progress drives Scan sweep (28-48%),
 * Layer explosion (48-68%), and Rebuild lock highlights (68-85%) reversibly.
 */
export function resolveStoryVisuals(
  rawProgress: number,
  explicitMode: StageMode | null,
  elapsedSeconds = 0,
  reducedMotion = false,
): EvaluatedModeVisuals {
  const sceneState = evaluateSceneState(rawProgress);
  if (explicitMode !== null) {
    return evaluateModeVisuals(explicitMode, elapsedSeconds, reducedMotion);
  }

  const p = sceneState.progress;
  const inScanScene = p >= 0.28 && p < 0.48;
  const localScanT = inScanScene ? smoothstep01((p - 0.28) / 0.2) : 0;
  const scrollScanPos = 0.12 + localScanT * 0.76;

  const sep = sceneState.layerSeparation;
  const rebuild = p >= 0.68 ? sceneState.rebuildAccent : 0;
  const gridOpacity = Math.max(
    sep * 0.9,
    inScanScene ? 0.18 : 0,
    rebuild * 0.22,
  );

  return {
    mode: sceneState.scene.autoMode,
    scanActive: inScanScene,
    scanPosition: inScanScene ? scrollScanPos : 0.5,
    scanOpacity: inScanScene ? 0.78 : 0,
    layerSeparation: sep,
    layerGridOpacity: gridOpacity,
    rebuildHighlight: rebuild,
  };
}

/**
 * Maps scroll progress and active inspection mode to restrained metadata
 * for the single right-edge annotation.
 */
export function getBeatAnnotation(
  rawProgress: number,
  explicitMode: StageMode | null = null,
): BeatAnnotation {
  const p = clampMotionProgress(rawProgress);
  const scene = getStorySceneAtProgress(p);

  if (explicitMode === 'ats-scan') {
    return {
      beatIndex: scene.index,
      sceneId: scene.id,
      sceneCode: scene.code,
      sceneLabel: scene.label,
      eyebrow: 'Example resume data',
      detail: 'Linear order · Optical parse',
    };
  }
  if (explicitMode === 'layers') {
    return {
      beatIndex: scene.index,
      sceneId: scene.id,
      sceneCode: scene.code,
      sceneLabel: scene.label,
      eyebrow: 'Example resume data',
      detail: 'Paper depth · 3-layer stack',
    };
  }

  return {
    beatIndex: scene.index,
    sceneId: scene.id,
    sceneCode: scene.code,
    sceneLabel: scene.label,
    eyebrow: 'Example resume data',
    detail: scene.annotationDetail,
  };
}
