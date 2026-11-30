import { Suspense, lazy, useEffect, useState } from 'react';
import { StaticPrismFallback } from './StaticPrismFallback';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

const LazyHeroPrismCanvas = lazy(() => import('./HeroPrismCanvas'));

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

export function HeroVisualStage() {
  const [allow3D, setAllow3D] = useState(false);

  useEffect(() => {
    const evaluateEligibility = () => {
      const reducedMotion =
        typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
          : false;
      const isDesktop = window.innerWidth >= 768;
      setAllow3D(!reducedMotion && isDesktop && checkWebGLAvailable());
    };

    evaluateEligibility();
    window.addEventListener('resize', evaluateEligibility);
    return () => window.removeEventListener('resize', evaluateEligibility);
  }, []);

  return (
    <aside
      aria-label="Visual Calibration Stage"
      className="relative flex h-[380px] min-h-[380px] w-full flex-col justify-between overflow-hidden rounded-3xl border border-[#D4DFEE] bg-gradient-to-br from-[#EBF4FD] via-[#FFFFFF] to-[#F3ECFC] shadow-[0_24px_64px_-24px_rgba(48,56,74,0.16)] sm:h-[440px] lg:h-[500px] lg:min-h-[480px]"
    >
      {allow3D ? (
        <WebGLErrorBoundary fallback={<StaticPrismFallback />}>
          <Suspense fallback={<StaticPrismFallback />}>
            <LazyHeroPrismCanvas />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        <StaticPrismFallback />
      )}
    </aside>
  );
}
