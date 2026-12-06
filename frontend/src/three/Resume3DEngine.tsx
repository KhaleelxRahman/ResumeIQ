import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { clampMotionProgress } from '../components/motionUtils';
import { FloatingResumeModel } from './FloatingResumeModel';
import { CinematicEnvironment } from './CinematicEnvironment';
import { StaticPrismFallback } from './StaticPrismFallback';
import {
  evaluateSceneState,
  type BeatAnnotation,
  type StageMode,
} from './scrollChoreography';

const DEFAULT_ANNOTATION: BeatAnnotation = {
  beatIndex: 0,
  sceneId: 'reveal',
  sceneCode: '01',
  sceneLabel: 'Reveal',
  eyebrow: 'Example resume data',
  detail: 'Single-column A4 · Edge grain',
};

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function CameraRigController({
  scrollProgressRef,
  registerInvalidate,
  isSoftwareGl,
  active,
}: {
  scrollProgressRef: MutableRefObject<number>;
  registerInvalidate?: (fn: () => void) => () => void;
  isSoftwareGl: boolean;
  active: boolean;
}) {
  const { camera, invalidate } = useThree();
  const lookTargetRef = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (!registerInvalidate) return;
    return registerInvalidate(invalidate);
  }, [registerInvalidate, invalidate]);

  // Snap camera immediately to initial scroll position on reload to prevent frame-1 jump
  useLayoutEffect(() => {
    const evaluated = evaluateSceneState(scrollProgressRef.current);
    camera.position.set(...evaluated.cameraPosition);
    lookTargetRef.current.set(...evaluated.cameraTarget);
    camera.lookAt(lookTargetRef.current);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = evaluated.cameraFov;
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [camera, invalidate, scrollProgressRef]);

  useFrame((_, delta) => {
    const evaluated = evaluateSceneState(scrollProgressRef.current);
    const [cx, cy, cz] = evaluated.cameraPosition;
    const [tx, ty, tz] = evaluated.cameraTarget;

    if (isSoftwareGl || !active) {
      camera.position.set(cx, cy, cz);
      lookTargetRef.current.set(tx, ty, tz);
    } else {
      const dt = Math.min(0.05, delta);
      const lambda = 7;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, cx, lambda, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, cy, lambda, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, cz, lambda, dt);
      lookTargetRef.current.x = THREE.MathUtils.damp(lookTargetRef.current.x, tx, lambda, dt);
      lookTargetRef.current.y = THREE.MathUtils.damp(lookTargetRef.current.y, ty, lambda, dt);
      lookTargetRef.current.z = THREE.MathUtils.damp(lookTargetRef.current.z, tz, lambda, dt);
    }

    camera.lookAt(lookTargetRef.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov =
        isSoftwareGl || !active
          ? evaluated.cameraFov
          : THREE.MathUtils.damp(camera.fov, evaluated.cameraFov, 7, Math.min(0.05, delta));
      if (Math.abs(camera.fov - nextFov) > 0.005) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}

export interface Resume3DEngineProps {
  scrollProgressRef?: MutableRefObject<number>;
  registerInvalidate?: (fn: () => void) => () => void;
  annotation?: BeatAnnotation;
  mode?: StageMode;
  explicitMode?: StageMode | null;
  onReady?: () => void;
}

export function Resume3DEngine({
  scrollProgressRef: externalScrollRef,
  registerInvalidate,
  annotation = DEFAULT_ANNOTATION,
  mode = 'document',
  explicitMode = null,
  onReady,
}: Resume3DEngineProps = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackScrollRef = useRef(0);
  const scrollProgressRef = externalScrollRef ?? fallbackScrollRef;
  const pointerRef = useRef({ x: 0, y: 0 });

  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [maxAnisotropy, setMaxAnisotropy] = useState<number>(4);
  const [contextLost, setContextLost] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true,
  );

  const isSoftware = useMemo(() => detectSoftwareGl(), []);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.dataset.motionProgress = clampMotionProgress(
        scrollProgressRef.current,
      ).toFixed(3);
    }
    onReady?.();
  }, [onReady, scrollProgressRef]);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    let observer: IntersectionObserver | undefined;
    if (containerRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { threshold: 0.05 },
      );
      observer.observe(containerRef.current);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!canvasEl) return;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }, [canvasEl]);

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  }, []);

  const isActive = !contextLost && inView && tabVisible;
  const initialScene = evaluateSceneState(scrollProgressRef.current);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-full w-full select-none bg-[#0A0A0B]"
      data-testid="resume-3d-stage"
      data-motion-beat={annotation.beatIndex}
      data-story-scene={annotation.sceneId}
      data-motion-progress={initialScene.progress.toFixed(3)}
      data-stage-mode={mode}
    >
      {/* Soft warm-neutral studio falloff behind the transparent WebGL sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 54% 48%, rgba(76, 61, 46, 0.42) 0%, rgba(30, 26, 22, 0.22) 45%, rgba(10, 10, 11, 0) 76%)',
        }}
      />

      <div className={contextLost ? 'pointer-events-none absolute inset-0 opacity-0' : 'relative z-10 h-full w-full'}>
        <Canvas
          frameloop={isSoftware ? 'demand' : 'always'}
          shadows={!isSoftware}
          dpr={isSoftware ? 1 : [1, 2]}
          gl={{
            alpha: true,
            antialias: !isSoftware,
            powerPreference: isSoftware ? 'default' : 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.98,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          camera={{
            position: initialScene.cameraPosition,
            fov: initialScene.cameraFov,
            near: 0.1,
            far: 25,
          }}
          aria-label="Interactive 3D resume intelligence ecosystem showing an angled matte A4 resume sheet"
          role="img"
          onCreated={({ gl }) => {
            setCanvasEl(gl.domElement);
            const anisotropy =
              typeof gl?.capabilities?.getMaxAnisotropy === 'function'
                ? gl.capabilities.getMaxAnisotropy()
                : 4;
            setMaxAnisotropy(anisotropy);
          }}
          className="h-full w-full"
        >
          <Suspense fallback={null}>
            <CameraRigController
              scrollProgressRef={scrollProgressRef}
              registerInvalidate={registerInvalidate}
              isSoftwareGl={isSoftware}
              active={isActive}
            />
            <CinematicEnvironment
              isSoftwareGl={isSoftware}
              scrollProgressRef={scrollProgressRef}
              active={isActive}
            />
            <FloatingResumeModel
              maxAnisotropy={maxAnisotropy}
              isSoftwareGl={isSoftware}
              active={isActive}
              mode={mode}
              explicitMode={explicitMode}
              scrollProgressRef={scrollProgressRef}
              pointerRef={pointerRef}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Context-loss accessible fallback */}
      {contextLost && (
        <div className="relative z-10 h-full w-full" data-testid="webgl-context-lost-fallback">
          <StaticPrismFallback annotation={annotation} mode={mode} />
        </div>
      )}

      {/* One small dark annotation label overlapping the right edge of the A4 sheet */}
      {!contextLost && (
        <aside
          aria-label="Resume sample annotation"
          className="pointer-events-none absolute top-[57%] right-[4%] z-20 -translate-y-1/2 rounded-md border border-[rgba(245,243,239,0.16)] bg-[#111214]/95 px-3 py-2 shadow-[0_14px_32px_rgba(0,0,0,0.75)] transition-colors duration-200 lg:right-[7%]"
        >
          <span className="block font-mono-tabular text-[11px] font-medium tracking-wide text-[#F0A35A]">
            {annotation.eyebrow}
          </span>
          <span className="mt-0.5 block text-xs font-medium text-[#F5F3EF]">
            {annotation.detail}
          </span>
        </aside>
      )}
    </div>
  );
}

export default Resume3DEngine;
