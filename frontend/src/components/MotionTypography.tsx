import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { shouldEnableSmoothMotion, splitHeadlineLines } from './motionUtils';

let scrollTriggerRegistered = false;

function ensureScrollTrigger(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  if (!scrollTriggerRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    scrollTriggerRegistered = true;
  }
  return true;
}

function getReducedMotionPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smooth Lenis + GSAP ScrollTrigger bridge with strict reduced-motion fallback and cleanup.
 */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const desktopMq = window.matchMedia('(min-width: 768px)');
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    const teardown = () => {
      if (tick) {
        gsap.ticker.remove(tick);
        tick = null;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
    };

    const sync = () => {
      const shouldRun =
        desktopMq.matches &&
        shouldEnableSmoothMotion({
          prefersReducedMotion: reducedMq.matches,
          viewportWidth: window.innerWidth,
        });

      if (!shouldRun) {
        teardown();
        return;
      }

      if (lenis) return;

      ensureScrollTrigger();
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on('scroll', ScrollTrigger.update);

      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };

    sync();
    desktopMq.addEventListener?.('change', sync);
    reducedMq.addEventListener?.('change', sync);

    return () => {
      desktopMq.removeEventListener?.('change', sync);
      reducedMq.removeEventListener?.('change', sync);
      teardown();
    };
  }, [enabled]);
}

interface KineticHeadlineProps {
  lines: string[];
  accentLineIndex?: number;
  className?: string;
}

/**
 * Editorial kinetic headline using compositor-only transform choreography.
 * Leaves initial opacity readable so primary content is never trapped invisible.
 */
export function KineticHeadline({
  lines,
  accentLineIndex = lines.length - 1,
  className = '',
}: KineticHeadlineProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;
    if (getReducedMotionPreference()) return;

    const ctx = gsap.context(() => {
      const spans = el.querySelectorAll<HTMLElement>('[data-kinetic-line]');
      if (spans.length === 0) return;
      gsap.from(spans, {
        y: 22,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, el);

    return () => ctx.revert();
  }, [lines]);

  const normalizedLines = splitHeadlineLines(lines.join('\n'));

  return (
    <h1 ref={containerRef} className={className}>
      {normalizedLines.map((line, idx) => (
        <span key={`${line}-${idx}`} className="block overflow-hidden pb-1">
          <span
            data-kinetic-line
            className={`block ${
              idx === accentLineIndex ? 'italic text-[var(--accent-secondary-ink)]' : ''
            }`}
          >
            {line}
          </span>
        </span>
      ))}
    </h1>
  );
}

interface ScrollRevealSectionProps {
  children: ReactNode;
  className?: string;
  id?: string;
  ariaLabel?: string;
}

/**
 * Scroll-triggered subtle vertical settling using compositor-only transform.
 * Keeps elements visible at opacity 1 even if ScrollTrigger has not fired yet.
 */
export function ScrollRevealSection({
  children,
  className = '',
  id,
  ariaLabel,
}: ScrollRevealSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;
    if (getReducedMotionPreference()) return;
    if (!ensureScrollTrigger()) return;

    const ctx = gsap.context(() => {
      const cards = el.querySelectorAll<HTMLElement>('[data-scroll-item]');
      const targets = cards.length > 0 ? cards : el;

      gsap.from(targets, {
        y: 18,
        duration: 0.55,
        stagger: cards.length > 0 ? 0.06 : 0,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id={id} aria-label={ariaLabel} className={className}>
      {children}
    </section>
  );
}
