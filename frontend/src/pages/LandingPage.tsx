import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import {
  KineticHeadline,
  ScrollRevealSection,
  useSmoothScroll,
} from '../components/MotionTypography';
import { clampMotionProgress } from '../components/motionUtils';
import { fetchHealth, fetchJobRoles } from '../services/apiClient';
import { HeroVisualStage } from '../three/HeroVisualStage';
import {
  STORY_SCENES,
  getBeatAnnotation,
  getStorySceneAtProgress,
  type BeatAnnotation,
  type StageMode,
  type StorySceneId,
} from '../three/scrollChoreography';
import type { JobRoleSummary } from '../types/api';

const RUBRIC_WEIGHTS = [
  { label: 'Structure & Linear Order', points: '20 pts', width: '100%' },
  { label: 'Technical & Role Skills', points: '20 pts', width: '100%' },
  { label: 'Education & Academic Record', points: '15 pts', width: '75%' },
  { label: 'Projects & Practical Work', points: '15 pts', width: '75%' },
  { label: 'Contact & Portfolio Links', points: '10 pts', width: '50%' },
  { label: 'Completeness, Internships & Impact', points: '20 pts', width: '100%' },
];

const FALLBACK_ROLES: Array<
  Pick<
    JobRoleSummary,
    'id' | 'slug' | 'title' | 'category' | 'description' | 'mandatory_count' | 'preferred_count'
  >
> = [
  {
    id: 'fallback-data-analyst',
    slug: 'data-analyst',
    title: 'Data Analyst',
    category: 'Analytics',
    description:
      'SQL, spreadsheets, visualization tools, exploratory statistics, and structured reporting.',
    mandatory_count: 6,
    preferred_count: 6,
  },
  {
    id: 'fallback-web-developer',
    slug: 'web-developer',
    title: 'Web Developer',
    category: 'Engineering',
    description:
      'HTML, CSS, JavaScript, TypeScript, accessible interfaces, and REST backend APIs.',
    mandatory_count: 6,
    preferred_count: 6,
  },
  {
    id: 'fallback-ai-engineer',
    slug: 'ai-engineer',
    title: 'AI Engineer',
    category: 'Intelligence',
    description:
      'Python, NLP preprocessing, machine learning evaluation, data pipelines, and testing.',
    mandatory_count: 6,
    preferred_count: 6,
  },
  {
    id: 'fallback-cloud-engineer',
    slug: 'cloud-engineer',
    title: 'Cloud Engineer',
    category: 'Infrastructure',
    description:
      'Linux fundamentals, containers, CI/CD workflows, networking, and observability.',
    mandatory_count: 6,
    preferred_count: 6,
  },
];

const SAMPLE_DIMENSIONS = [
  { name: 'Resume Quality', value: '88 / 100' },
  { name: 'ATS Compatibility Estimate', value: '91 / 100' },
  { name: 'Role Skill Coverage', value: '82%' },
  { name: 'Technical Skill Proof', value: '85 / 100' },
  { name: 'Projects & Experience Depth', value: '84 / 100' },
  { name: 'Education Verification', value: '94 / 100' },
  { name: 'Extraction Confidence', value: '96%' },
  { name: 'Structure Validation', value: '90 / 100' },
];

const SAMPLE_KEYWORD_MATCHES = [
  { token: 'Python 3.11 & Flask', state: 'Exact match (1.0)', evidence: 'Skills + ClearGrid Internship' },
  { token: 'SQL / PostgreSQL', state: 'Synonym match (0.75)', evidence: 'Query Telemetry Project' },
  { token: 'Docker / CI Workflows', state: 'Unverified in bullets', evidence: 'Listed in Skills without project proof' },
];

export function LandingPage() {
  const [roles, setRoles] = useState<JobRoleSummary[]>([]);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [explicitMode, setExplicitMode] = useState<StageMode | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );
  const [annotation, setAnnotation] = useState<BeatAnnotation>(() =>
    getBeatAnnotation(0, null),
  );

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const explicitModeRef = useRef<StageMode | null>(null);
  const selectedAtProgressRef = useRef(0);
  const currentSceneIdRef = useRef<StorySceneId>('reveal');
  const currentDetailRef = useRef(annotation.detail);
  const invalidateListenersRef = useRef<Set<() => void>>(new Set());

  useSmoothScroll(true);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopMq = window.matchMedia('(min-width: 768px)');
    const syncPrefs = () => setPrefersReducedMotion(reducedMq.matches);
    const syncViewport = () => setIsDesktopViewport(desktopMq.matches || window.innerWidth >= 768);
    syncPrefs();
    syncViewport();
    reducedMq.addEventListener?.('change', syncPrefs);
    desktopMq.addEventListener?.('change', syncViewport);
    return () => {
      reducedMq.removeEventListener?.('change', syncPrefs);
      desktopMq.removeEventListener?.('change', syncViewport);
    };
  }, []);

  const registerInvalidate = useCallback((fn: () => void) => {
    invalidateListenersRef.current.add(fn);
    return () => {
      invalidateListenersRef.current.delete(fn);
    };
  }, []);

  const syncStageState = useCallback((progress: number, modeOverride: StageMode | null) => {
    const nextAnnotation = getBeatAnnotation(progress, modeOverride);
    const sceneChanged = nextAnnotation.sceneId !== currentSceneIdRef.current;
    const detailChanged = nextAnnotation.detail !== currentDetailRef.current;

    if (sceneChanged || detailChanged) {
      currentSceneIdRef.current = nextAnnotation.sceneId;
      currentDetailRef.current = nextAnnotation.detail;
      setAnnotation(nextAnnotation);
    }

    const stageEl = scrollTrackRef.current?.querySelector<HTMLElement>(
      '[data-testid="resume-3d-stage"]',
    );
    if (stageEl) {
      stageEl.dataset.motionProgress = progress.toFixed(3);
      stageEl.dataset.motionBeat = String(nextAnnotation.beatIndex);
      stageEl.dataset.storyScene = nextAnnotation.sceneId;
      const effectiveMode =
        modeOverride ?? getStorySceneAtProgress(progress).autoMode;
      stageEl.dataset.stageMode = effectiveMode;
    }
  }, []);

  const applyScrollProgress = useCallback(
    (rawProgress: number) => {
      const progress = clampMotionProgress(rawProgress);
      scrollProgressRef.current = progress;
      setScrollProgress((prev) => (Math.abs(prev - progress) >= 0.008 ? progress : prev));

      // Hand back control cleanly to scroll choreography when user scrolls into a new story scene
      if (
        explicitModeRef.current !== null &&
        Math.abs(progress - selectedAtProgressRef.current) > 0.14
      ) {
        explicitModeRef.current = null;
        setExplicitMode(null);
      }

      invalidateListenersRef.current.forEach((fn) => fn());
      syncStageState(progress, explicitModeRef.current);
    },
    [syncStageState],
  );

  const handleModeChange = useCallback(
    (nextMode: StageMode) => {
      explicitModeRef.current = nextMode;
      selectedAtProgressRef.current = scrollProgressRef.current;
      setExplicitMode(nextMode);
      syncStageState(scrollProgressRef.current, nextMode);
      invalidateListenersRef.current.forEach((fn) => fn());
    },
    [syncStageState],
  );

  const handleSceneJump = useCallback(
    (sceneId: StorySceneId, focusTarget = false) => {
      explicitModeRef.current = null;
      setExplicitMode(null);

      const targetEl = document.getElementById(`scene-${sceneId}`);
      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
        if (focusTarget) {
          targetEl.focus({ preventScroll: true });
        }
      }

      const sceneSpec = STORY_SCENES.find((s) => s.id === sceneId);
      if ((!scrollTriggerRef.current || prefersReducedMotion) && sceneSpec) {
        const midpoint = (sceneSpec.start + sceneSpec.end) / 2;
        scrollProgressRef.current = midpoint;
        setScrollProgress(midpoint);
        syncStageState(midpoint, null);
      }
    },
    [prefersReducedMotion, syncStageState],
  );

  const handleEngineReady = useCallback(() => {
    const st = scrollTriggerRef.current;
    if (st) {
      st.refresh();
      applyScrollProgress(st.progress);
    }
  }, [applyScrollProgress]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchHealth(), fetchJobRoles()]).then(([healthRes, rolesRes]) => {
      if (!active) return;
      if (healthRes.status === 'rejected') {
        setApiNotice('Analysis service is starting up. Role previews remain visible below.');
      }
      if (rolesRes.status === 'fulfilled') {
        setRoles(rolesRes.value);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const trackEl = scrollTrackRef.current;
    if (!trackEl || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    if (prefersReducedMotion || !isDesktopViewport) {
      scrollTriggerRef.current = null;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: trackEl,
        start: 'top 69px',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          applyScrollProgress(self.progress);
        },
        onRefresh: (self) => {
          applyScrollProgress(self.progress);
        },
      });
      scrollTriggerRef.current = trigger;
      applyScrollProgress(trigger.progress);
    }, trackEl);

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        scrollTriggerRef.current?.refresh();
      });
      resizeObserver.observe(trackEl);
    }

    return () => {
      resizeObserver?.disconnect();
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [applyScrollProgress, isDesktopViewport, prefersReducedMotion]);

  const displayedRoles = roles.length > 0 ? roles : FALLBACK_ROLES;
  const activeSceneId = annotation.sceneId;
  const resolvedStageMode =
    explicitMode ?? getStorySceneAtProgress(scrollProgress).autoMode;

  const sceneClassName = (id: StorySceneId) => {
    const isActive = activeSceneId === id || prefersReducedMotion;
    return `border-l-2 pl-5 transition-opacity duration-200 ${
      isActive
        ? 'border-[#F0A35A] opacity-100'
        : 'border-[rgba(245,243,239,0.16)] lg:opacity-85'
    }`;
  };

  return (
    <div className="relative overflow-x-clip bg-[#0A0A0B] text-[#F5F3EF]">
      {/* Sticky Six-Scene Scroll Story Track (Reveal -> Inspect -> Scan -> Explode -> Rebuild -> Action) */}
      <div
        ref={scrollTrackRef}
        className="mx-auto max-w-[1320px] border-b border-[rgba(245,243,239,0.08)] px-5 sm:px-8"
      >
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Scene 01 — Reveal (0-12%): Mobile 1st, Desktop Top-Left */}
          <section
            id="scene-reveal"
            aria-label="Scene 1: Beyond the Resume"
            data-story-scene="reveal"
            className="pt-8 pb-4 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:flex lg:min-h-[calc(100vh-72px)] lg:flex-col lg:justify-center lg:py-10"
          >
            <KineticHeadline
              lines={['Beyond the', 'Resume.']}
              accentLineIndex={-1}
              className="font-sans text-[clamp(2.75rem,4.9vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#F5F3EF]"
            />

            <p className="mt-6 max-w-[44ch] text-base leading-relaxed text-[#F5F3EF]/85 sm:text-lg">
              See how automated screening reads your layout, skills, and project evidence.
            </p>
            <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-[#A5A3A5] sm:text-base">
              Deterministic student scoring, ATS keyword matching, and clean A4 PDF authoring.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/analyze"
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[10px] bg-[#F0A35A] px-6 text-sm font-semibold text-[#0A0A0B] transition-colors duration-150 hover:bg-[#DF9148] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A35A]"
              >
                <span>Analyze my resume</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <a
                href="#scene-action"
                onClick={(e) => {
                  e.preventDefault();
                  handleSceneJump('action', true);
                }}
                className="inline-flex min-h-[44px] items-center text-xs font-medium tracking-wide text-[#A5A3A5] underline decoration-[rgba(245,243,239,0.28)] underline-offset-4 transition-colors hover:text-[#F5F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A35A]"
              >
                Skip to analyze
              </a>
            </div>
          </section>

          {/* Sticky Right 3D Stage (Mobile 2nd directly below Hero, Desktop Sticky Right Span across all 6 scenes) */}
          <div
            className={`${
              prefersReducedMotion ? '' : 'lg:sticky lg:top-[68px]'
            } lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-start lg:py-6`}
          >
            <HeroVisualStage
              scrollProgressRef={scrollProgressRef}
              scrollProgress={scrollProgress}
              registerInvalidate={registerInvalidate}
              annotation={annotation}
              mode={resolvedStageMode}
              explicitMode={explicitMode}
              onModeChange={handleModeChange}
              onSceneJump={handleSceneJump}
              onEngineReady={handleEngineReady}
            />
          </div>

          {/* Scenes 02 to 06 — Synchronized Left Narrative Column (~5.5-6 viewports on desktop) */}
          <div className="space-y-12 border-t border-[rgba(245,243,239,0.08)] py-10 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:space-y-0 lg:border-t-0 lg:py-0">
            {/* Scene 02 — Inspect (12-28%) */}
            <section
              id="scene-inspect"
              aria-label="Scene 2: Your resume, understood"
              data-story-scene="inspect"
              className="lg:flex lg:min-h-[82vh] lg:flex-col lg:justify-center lg:py-16"
            >
              <div className={sceneClassName('inspect')}>
                <p className="font-mono-tabular text-xs font-medium text-[#F0A35A]">
                  02 · Inspect
                </p>
                <h2 className="mt-3 font-sans text-3xl font-semibold tracking-[-0.025em] text-[#F5F3EF] sm:text-4xl">
                  Your Resume. Understood clearly.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#A5A3A5] sm:text-base">
                  PyMuPDF and python-docx trace physical reading order, inspect margin alignment, extract hyperlinks, and flag image-only PDFs or masked contact details before scoring begins.
                </p>

                <dl className="mt-6 space-y-3 border-t border-[rgba(245,243,239,0.08)] pt-4 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="font-semibold text-[#F5F3EF]">Supported Uploads</dt>
                    <dd className="font-mono-tabular text-[#A5A3A5]">PDF &amp; DOCX · 5 MB max</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-semibold text-[#F5F3EF]">Section Review</dt>
                    <dd className="font-mono-tabular text-[#A5A3A5]">Editable with source trace</dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Scene 03 — Scan (28-48%) */}
            <section
              id="scene-scan"
              aria-label="Scene 3: ATS analysis"
              data-story-scene="scan"
              className="lg:flex lg:min-h-[84vh] lg:flex-col lg:justify-center lg:py-16"
            >
              <div className={sceneClassName('scan')}>
                <p className="font-mono-tabular text-xs font-medium text-[#F0A35A]">
                  03 · Scan
                </p>
                <h2 className="mt-3 font-sans text-3xl font-semibold tracking-[-0.025em] text-[#F5F3EF] sm:text-4xl">
                  ATS analysis
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#A5A3A5] sm:text-base">
                  Optical keyword passes compare extracted text against target roles using punctuation-safe token boundaries for C, C++, C#, R, Go, and DSA — separating exact matches, synonyms, and unmentioned terms.
                </p>

                <div className="mt-6 border border-[rgba(245,243,239,0.08)] bg-[#111214] p-4">
                  <div className="mb-3 flex items-center justify-between border-b border-[rgba(245,243,239,0.08)] pb-2">
                    <span className="font-mono-tabular text-[11px] font-medium text-[#F5F3EF]">
                      Sample evidence sweep
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#F0A35A]">
                      Example resume data
                    </span>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    {SAMPLE_KEYWORD_MATCHES.map((item) => (
                      <div key={item.token} className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-[#F5F3EF]">{item.token}</p>
                          <p className="text-[11px] text-[#A5A3A5]">{item.evidence}</p>
                        </div>
                        <span className="shrink-0 font-mono-tabular text-[11px] text-[#F0A35A]">
                          {item.state}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Scene 04 — Explode (48-68%) */}
            <section
              id="scene-explode"
              aria-label="Scene 4: Skills and gaps"
              data-story-scene="explode"
              className="lg:flex lg:min-h-[84vh] lg:flex-col lg:justify-center lg:py-16"
            >
              <div className={sceneClassName('explode')}>
                <p className="font-mono-tabular text-xs font-medium text-[#F0A35A]">
                  04 · Explode
                </p>
                <h2 className="mt-3 font-sans text-3xl font-semibold tracking-[-0.025em] text-[#F5F3EF] sm:text-4xl">
                  Skills and gaps
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#A5A3A5] sm:text-base">
                  Separating paper stock, typography, and structural zones reveals where mandatory role requirements (weight 2x) vs preferred skills (weight 1x) lack concrete project or internship proof.
                </p>

                <div className="mt-6 space-y-2.5 border-t border-[rgba(245,243,239,0.08)] pt-4">
                  {RUBRIC_WEIGHTS.map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-xs">
                      <span className="text-[#F5F3EF]">{item.label}</span>
                      <span className="font-mono-tabular text-[#A5A3A5]">{item.points}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Scene 05 — Rebuild (68-85%) */}
            <section
              id="scene-rebuild"
              aria-label="Scene 5: Smart feedback"
              data-story-scene="rebuild"
              className="lg:flex lg:min-h-[84vh] lg:flex-col lg:justify-center lg:py-16"
            >
              <div className={sceneClassName('rebuild')}>
                <p className="font-mono-tabular text-xs font-medium text-[#F0A35A]">
                  05 · Rebuild
                </p>
                <h2 className="mt-3 font-sans text-3xl font-semibold tracking-[-0.025em] text-[#F5F3EF] sm:text-4xl">
                  Smart feedback
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#A5A3A5] sm:text-base">
                  Layers lock back into a verified single-column A4 page with prioritized formatting suggestions, technical project prompts, certification guidance, and chronology checks — never inventing candidate facts.
                </p>

                <dl className="mt-6 space-y-3 border-t border-[rgba(245,243,239,0.08)] pt-4 text-xs">
                  <div>
                    <dt className="font-semibold text-[#F5F3EF]">Swiss Technical</dt>
                    <dd className="mt-0.5 text-[#A5A3A5]">
                      Crisp single-column hierarchy suited for engineering and data roles.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#F5F3EF]">Academic Editorial</dt>
                    <dd className="mt-0.5 text-[#A5A3A5]">
                      Balanced structure suited for coursework, labs, and research internships.
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Scene 06 — Action (85-100%) */}
            <section
              id="scene-action"
              tabIndex={-1}
              aria-label="Scene 6: Analyze your resume"
              data-story-scene="action"
              className="focus:outline-none lg:flex lg:min-h-[88vh] lg:flex-col lg:justify-center lg:pt-16 lg:pb-28"
            >
              <div className={sceneClassName('action')}>
                <p className="font-mono-tabular text-xs font-medium text-[#F0A35A]">
                  06 · Action
                </p>
                <h2 className="mt-3 font-sans text-3xl font-semibold tracking-[-0.025em] text-[#F5F3EF] sm:text-4xl">
                  Analyze your resume
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#A5A3A5] sm:text-base">
                  Upload your PDF or DOCX draft for deterministic rubric scoring and role keyword feedback, or compose a clean single-column resume from scratch.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    to="/analyze"
                    className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[10px] bg-[#F0A35A] px-6 text-sm font-semibold text-[#0A0A0B] transition-colors duration-150 hover:bg-[#DF9148] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A35A]"
                  >
                    <span>Analyze my resume</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link
                    to="/builder"
                    className="inline-flex min-h-[48px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] border border-[rgba(245,243,239,0.18)] bg-[#111214] px-5 text-sm font-semibold text-[#F5F3EF] transition-colors hover:border-[#F0A35A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A35A]"
                  >
                    <span>Open resume builder</span>
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Reference Strip — Required Job Roles, ATS Compatibility Weighting & 8-Dimension Layout */}
      <ScrollRevealSection
        ariaLabel="Evaluation Rubric and Target Career Roles"
        className="mx-auto max-w-[1320px] border-b border-[rgba(245,243,239,0.08)] px-5 py-16 sm:px-8 lg:py-20"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-tabular text-xs font-medium text-[#F0A35A]">
              Target Roles &amp; Deterministic Benchmarks
            </p>
            <h2 className="mt-2 font-sans text-2xl font-semibold tracking-[-0.025em] text-[#F5F3EF] sm:text-3xl">
              ATS Compatibility Estimate
            </h2>
            <p className="mt-2 font-mono-tabular text-xs text-[#A5A3A5]">
              30% Parseability · 20% Standard Headings · 35% Skill Coverage · 15% Readability
            </p>
          </div>
          {apiNotice && (
            <span
              role="status"
              className="rounded-lg border border-[rgba(240,163,90,0.35)] bg-[#161310] px-3.5 py-2 text-xs font-medium text-[#F0A35A]"
            >
              {apiNotice}
            </span>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {displayedRoles.map((role) => (
            <article
              key={role.id}
              data-scroll-item
              className="flex flex-col justify-between rounded-xl border border-[rgba(245,243,239,0.08)] bg-[#111214] p-5 transition-colors hover:border-[rgba(245,243,239,0.18)]"
            >
              <div>
                <span className="font-mono-tabular text-xs font-medium text-[#A5A3A5]">
                  {role.category}
                </span>
                <h3 className="mt-2 font-sans text-lg font-semibold text-[#F5F3EF]">
                  {role.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A5A3A5]">
                  {role.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[rgba(245,243,239,0.08)] pt-3.5 text-xs">
                <span className="font-mono-tabular text-[#A5A3A5]">
                  {role.mandatory_count} mandatory · {role.preferred_count} preferred
                </span>
                <Link
                  to="/results"
                  className="font-semibold text-[#F0A35A] transition-colors hover:text-[#F5F3EF]"
                >
                  Evaluate
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-[rgba(245,243,239,0.08)] bg-[#111214] p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(245,243,239,0.08)] pb-3">
            <h3 className="text-sm font-semibold text-[#F5F3EF]">
              8-Dimension Evaluation Layout
            </h3>
            <span className="font-mono-tabular text-xs text-[#F0A35A]">
              Example resume data · Exportable PDF report
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_DIMENSIONS.map((dim) => (
              <div
                key={dim.name}
                className="rounded-lg border border-[rgba(245,243,239,0.08)] bg-[#0A0A0B] p-3.5"
              >
                <p className="text-xs text-[#A5A3A5]">{dim.name}</p>
                <p className="mt-1.5 font-mono-tabular text-lg font-semibold text-[#F5F3EF]">
                  {dim.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(245,243,239,0.08)] pt-4 text-xs text-[#A5A3A5]">
            <span>
              Figures above show Example resume data only. Actual results trace directly to your uploaded resume text.
            </span>
            <Link
              to="/about"
              className="font-semibold text-[#F0A35A] transition-colors hover:text-[#F5F3EF]"
            >
              Read scoring methodology
            </Link>
          </div>
        </div>
      </ScrollRevealSection>
    </div>
  );
}
