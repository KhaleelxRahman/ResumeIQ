export interface MotionEnvironment {
  prefersReducedMotion: boolean;
  viewportWidth: number;
}

export interface StaggerTiming {
  index: number;
  delaySeconds: number;
}

/**
 * Splits a multi-line editorial headline into trimmed non-empty display lines.
 */
export function splitHeadlineLines(headline: string): string[] {
  return headline
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/**
 * Clamps normalized scroll/motion progress safely to [0, 1].
 */
export function clampMotionProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * Determines whether smooth scroll and GSAP choreography should run.
 * Disables continuous scroll/tween choreography when reduced motion is preferred.
 */
export function shouldEnableSmoothMotion(env: MotionEnvironment): boolean {
  if (env.prefersReducedMotion) return false;
  return Number.isFinite(env.viewportWidth) && env.viewportWidth >= 320;
}

/**
 * Computes bounded stagger delays so entrance sequences stay snappy (<= 0.36s max delay).
 */
export function computeBoundedStagger(
  count: number,
  stepSeconds = 0.06,
  maxDelaySeconds = 0.3,
): StaggerTiming[] {
  if (!Number.isFinite(count) || count <= 0) return [];
  const safeCount = Math.floor(count);
  const safeStep = Math.max(0, stepSeconds);
  const safeMax = Math.max(0, maxDelaySeconds);

  return Array.from({ length: safeCount }, (_, index) => ({
    index,
    delaySeconds: Number(Math.min(index * safeStep, safeMax).toFixed(4)),
  }));
}
