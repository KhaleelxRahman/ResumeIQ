import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
} from 'react';
import { StaticPrismFallback } from './StaticPrismFallback';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import {
  STAGE_MODE_OPTIONS,
  STORY_SCENES,
  getBeatAnnotation,
  type BeatAnnotation,
  type StageMode,
  type StorySceneId,
} from './scrollChoreography';

const LazyResume3DEngine = lazy(() => import('./Resume3DEngine'));

function checkWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export interface HeroVisualStageProps {
  scrollProgressRef?: MutableRefObject<number>;
  scrollProgress?: number;
  registerInvalidate?: (fn: () => void) => () => void;
  annotation?: BeatAnnotation;
  mode?: StageMode;
  explicitMode?: StageMode | null;
  onModeChange?: (mode: StageMode) => void;
  onSceneJump?: (sceneId: StorySceneId) => void;
  onEngineReady?: () => void;
}

export function HeroVisualStage({
  scrollProgressRef,
  scrollProgress = 0,
  registerInvalidate,
  annotation,
  mode: controlledMode,
  explicitMode = null,
  onModeChange,
  onSceneJump,
  onEngineReady,
}: HeroVisualStageProps = {}) {
  const [allow3D, setAllow3D] = useState(false);
  const [uncontrolledMode, setUncontrolledMode] = useState<StageMode>('document');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeMode = controlledMode ?? uncontrolledMode;
  const resolvedAnnotation =
    annotation ?? getBeatAnnotation(scrollProgressRef?.current ?? scrollProgress, explicitMode);

  const selectMode = (next: StageMode) => {
    if (onModeChange) {
      onModeChange(next);
    } else {
      setUncontrolledMode(next);
    }
  };

  useEffect(() => {
    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const evaluateEligibility = () => {
      const reducedMotion = mediaQuery ? mediaQuery.matches : false;
      const isDesktop = window.innerWidth >= 768;
      setAllow3D(!reducedMotion && isDesktop && checkWebGLAvailable());
    };

    evaluateEligibility();
    window.addEventListener('resize', evaluateEligibility);
    mediaQuery?.addEventListener?.('change', evaluateEligibility);
    return () => {
      window.removeEventListener('resize', evaluateEligibility);
      mediaQuery?.removeEventListener?.('change', evaluateEligibility);
    };
  }, []);

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const total = STAGE_MODE_OPTIONS.length;
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % total;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextOption = STAGE_MODE_OPTIONS[nextIndex];
      selectMode(nextOption.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const progressPct = Math.round(Math.max(0, Math.min(1, scrollProgress)) * 100);

  return (
    <aside
      aria-label="Visual Calibration Stage"
      className="relative flex w-full flex-col bg-[#0A0A0B]"
    >
      <div
        id="resume-stage-viewport"
        role="tabpanel"
        aria-labelledby={`stage-tab-${activeMode}`}
        className="relative h-[430px] w-full overflow-hidden sm:h-[490px] lg:h-[550px]"
      >
        {allow3D ? (
          <WebGLErrorBoundary
            fallback={<StaticPrismFallback annotation={resolvedAnnotation} mode={activeMode} />}
          >
            <Suspense
              fallback={<StaticPrismFallback annotation={resolvedAnnotation} mode={activeMode} />}
            >
              <LazyResume3DEngine
                scrollProgressRef={scrollProgressRef}
                registerInvalidate={registerInvalidate}
                annotation={resolvedAnnotation}
                mode={activeMode}
                explicitMode={explicitMode}
                onReady={onEngineReady}
              />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          <StaticPrismFallback annotation={resolvedAnnotation} mode={activeMode} />
        )}
      </div>

      {/* Six-Scene Story Progress Rail */}
      <div className="relative z-20 border-t border-[rgba(245,243,239,0.08)] pt-2.5 pb-1.5">
        <div
          aria-hidden="true"
          className="h-[2px] w-full overflow-hidden bg-[rgba(245,243,239,0.08)]"
        >
          <div
            className="h-full bg-[#F0A35A] transition-[width] duration-150"
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>

        <nav
          aria-label="Story scenes"
          className="mt-2 flex flex-wrap items-center justify-between gap-1.5"
        >
          {STORY_SCENES.map((scene) => {
            const isActiveScene = resolvedAnnotation.sceneId === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                aria-current={isActiveScene ? 'step' : undefined}
                onClick={() => onSceneJump?.(scene.id)}
                className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 px-2 py-1 font-mono-tabular text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A35A] ${
                  isActiveScene
                    ? 'font-semibold text-[#F0A35A]'
                    : 'text-[#A5A3A5] hover:text-[#F5F3EF]'
                }`}
              >
                <span className="opacity-70">{scene.code}</span>
                <span>{scene.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Keyboard & Touch Accessible Inspection Mode Switcher */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 pt-1.5 pb-1">
        <div
          role="tablist"
          aria-label="Resume inspection mode"
          className="inline-flex items-center gap-1 rounded-[10px] border border-[rgba(245,243,239,0.12)] bg-[#111214] p-1"
        >
          {STAGE_MODE_OPTIONS.map((option, idx) => {
            const isSelected = activeMode === option.id;
            return (
              <button
                key={option.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`stage-tab-${option.id}`}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls="resume-stage-viewport"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectMode(option.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md px-3.5 text-xs font-medium tracking-wide transition-colors duration-150 select-none touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A35A] sm:text-[13px] ${
                  isSelected
                    ? 'border border-[rgba(240,163,90,0.45)] bg-[#1B1C20] font-semibold text-[#F5F3EF]'
                    : 'border border-transparent text-[#A5A3A5] hover:bg-[#16171B] hover:text-[#F5F3EF]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p
          aria-live="polite"
          className="font-mono-tabular text-[11px] text-[#A5A3A5]"
        >
          {STAGE_MODE_OPTIONS.find((opt) => opt.id === activeMode)?.description}
        </p>
      </div>
    </aside>
  );
}
