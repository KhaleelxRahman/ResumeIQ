import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  Layers,
  Scale,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {
  KineticHeadline,
  ScrollRevealSection,
  useSmoothScroll,
} from '../components/MotionTypography';
import { fetchHealth, fetchJobRoles } from '../services/apiClient';
import { HeroVisualStage } from '../three/HeroVisualStage';
import type { JobRoleSummary } from '../types/api';

const RUBRIC_WEIGHTS = [
  { label: 'Structure & Linear Order', points: '20 pts', fill: 'bg-[#7EB2E8]', width: '100%' },
  { label: 'Technical & Role Skills', points: '20 pts', fill: 'bg-[#A78BFA]', width: '100%' },
  { label: 'Education & Academic Record', points: '15 pts', fill: 'bg-[#F2A486]', width: '75%' },
  { label: 'Projects & Practical Work', points: '15 pts', fill: 'bg-[#7EB2E8]', width: '75%' },
  { label: 'Contact & Portfolio Links', points: '10 pts', fill: 'bg-[#A78BFA]', width: '50%' },
  { label: 'Completeness, Internships & Impact', points: '20 pts', fill: 'bg-[#F2A486]', width: '100%' },
];

const FALLBACK_ROLES: Array<Pick<JobRoleSummary, 'id' | 'slug' | 'title' | 'category' | 'description' | 'mandatory_count' | 'preferred_count'>> = [
  {
    id: 'fallback-data-analyst',
    slug: 'data-analyst',
    title: 'Data Analyst',
    category: 'Analytics',
    description: 'SQL, spreadsheets, visualization tools, exploratory statistics, and structured reporting.',
    mandatory_count: 6,
    preferred_count: 6,
  },
  {
    id: 'fallback-web-developer',
    slug: 'web-developer',
    title: 'Web Developer',
    category: 'Engineering',
    description: 'HTML, CSS, JavaScript, TypeScript, accessible interfaces, and REST backend APIs.',
    mandatory_count: 6,
    preferred_count: 6,
  },
  {
    id: 'fallback-ai-engineer',
    slug: 'ai-engineer',
    title: 'AI Engineer',
    category: 'Intelligence',
    description: 'Python, NLP preprocessing, machine learning evaluation, data pipelines, and testing.',
    mandatory_count: 6,
    preferred_count: 6,
  },
  {
    id: 'fallback-cloud-engineer',
    slug: 'cloud-engineer',
    title: 'Cloud Engineer',
    category: 'Infrastructure',
    description: 'Linux fundamentals, containers, CI/CD workflows, networking, and observability.',
    mandatory_count: 6,
    preferred_count: 6,
  },
];

const SAMPLE_DIMENSIONS = [
  { name: 'Resume Quality', value: '88 / 100', tone: 'bg-[var(--surface-powder-soft)]' },
  { name: 'ATS Compatibility Estimate', value: '91 / 100', tone: 'bg-[var(--surface-lavender-soft)]' },
  { name: 'Role Skill Coverage', value: '82%', tone: 'bg-[var(--surface-peach-soft)]' },
  { name: 'Technical Skill Proof', value: '85 / 100', tone: 'bg-[var(--surface-powder-soft)]' },
  { name: 'Projects & Experience Depth', value: '84 / 100', tone: 'bg-[var(--surface-lavender-soft)]' },
  { name: 'Education Verification', value: '94 / 100', tone: 'bg-[var(--surface-peach-soft)]' },
  { name: 'Extraction Confidence', value: '96%', tone: 'bg-[var(--surface-powder-soft)]' },
  { name: 'Structure Validation', value: '90 / 100', tone: 'bg-[var(--surface-lavender-soft)]' },
];

export function LandingPage() {
  useSmoothScroll(true);

  const [roles, setRoles] = useState<JobRoleSummary[]>([]);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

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

  const displayedRoles = roles.length > 0 ? roles : FALLBACK_ROLES;

  return (
    <div className="relative overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Subtle Pastel Studio Atmospheric Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-gradient-to-br from-[#DCEBFA]/55 via-[#F7FAFD] to-[#E9E1FA]/45"
      />

      <div className="relative mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:py-16">
        {/* Scene 1 — Cinematic Studio Hero */}
        <section
          aria-label="ResumeIQ Overview"
          className="grid items-center gap-10 border-b border-[var(--border-hairline)] pb-16 lg:grid-cols-12 lg:gap-12 lg:pb-20"
        >
          <div className="lg:col-span-6">
            <p className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-[var(--accent-secondary-ink)]">
              <span>SkillOrbit Capstone</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--accent-powder-ink)]">Smart Resume Intelligence</span>
            </p>

            <KineticHeadline
              lines={['Your Resume.', 'Your Potential.', 'Your Next Opportunity.']}
              accentLineIndex={2}
              className="mb-5 font-display text-[clamp(2.35rem,4.3vw,3.85rem)] font-medium leading-[1.06] tracking-tight text-[var(--text-primary)]"
            />

            <p className="mb-3 font-body text-lg font-medium text-[var(--text-primary)]">
              Understand your strengths. Discover your gaps. Build a stronger resume.
            </p>

            <p className="mb-8 max-w-[58ch] font-body text-base leading-relaxed text-[var(--text-secondary)]">
              Upload PDF or DOCX resumes or author directly from two ATS-friendly templates. Every score is calculated deterministically across six student-fair rubric areas, role keyword comparisons, and line-level evidence checks.
            </p>

            <div className="mb-8 flex flex-wrap items-center gap-4">
              <Link
                to="/analyze"
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl bg-[var(--accent-primary)] px-6 text-sm font-semibold text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
              >
                <span>Analyze My Resume</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/builder"
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:bg-[var(--surface-powder-soft)]"
              >
                <FileText size={16} className="text-[var(--accent-secondary-ink)]" aria-hidden="true" />
                <span>Open Resume Builder</span>
              </Link>
            </div>

            <div className="flex items-start gap-3 border-t border-[var(--border-hairline)] pt-5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[var(--accent-powder-ink)]" aria-hidden="true" />
              <p>
                <strong className="font-semibold text-[var(--text-primary)]">Zero Binary Retention:</strong>{' '}
                Uploaded PDF and DOCX files are parsed in memory and removed immediately once text extraction completes.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 shadow-sm">
              <HeroVisualStage />
            </div>
          </div>
        </section>

        {/* Scene 2 — Module 1: Extraction & Structural Verification */}
        <ScrollRevealSection
          ariaLabel="Resume Extraction and Verification"
          className="border-b border-[var(--border-hairline)] py-16 lg:py-20"
        >
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5" data-scroll-item>
              <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-powder-ink)]">
                01. Extraction &amp; Structure
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Clean parsing before any score is assigned
              </h2>
              <p className="mt-4 font-body text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                PyMuPDF and python-docx inspect reading order, multi-column layout risks, hyperlink targets, and masked contact flags before you verify or score a single line.
              </p>
              <div className="mt-6">
                <Link
                  to="/analyze"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-secondary-ink)] hover:underline"
                >
                  <span>Try Upload &amp; Parse Studio</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <article
                data-scroll-item
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-powder-soft)] text-[var(--accent-powder-ink)]">
                  <FileCheck2 size={20} aria-hidden="true" />
                </div>
                <h3 className="font-sans text-base font-semibold text-[var(--text-primary)]">
                  PDF &amp; DOCX Inspection
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Detects image-only scanned PDFs, validates 5 MB limits and document signatures safely, and flags dense multi-column layouts that confuse automated readers.
                </p>
              </article>

              <article
                data-scroll-item
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-lavender-soft)] text-[var(--accent-secondary-ink)]">
                  <Layers size={20} aria-hidden="true" />
                </div>
                <h3 className="font-sans text-base font-semibold text-[var(--text-primary)]">
                  Editable Section Review
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Adjust detected headings or section classifications directly while preserving the original extracted source text for verifiable audit traceability.
                </p>
              </article>
            </div>
          </div>
        </ScrollRevealSection>

        {/* Scene 3 — Modules 2 & 3: Rubric Weights + SkillOrbit Target Taxonomies */}
        <ScrollRevealSection
          ariaLabel="Evaluation Rubric and Target Career Roles"
          className="border-b border-[var(--border-hairline)] py-16 lg:py-20"
        >
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-secondary-ink)]">
                02. Rubric &amp; Target Taxonomies
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Transparent scoring paired with role benchmarks
              </h2>
            </div>
            {apiNotice && (
              <span
                role="status"
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-peach-soft)] px-3.5 py-2 text-xs font-medium text-[var(--accent-peach-ink)]"
              >
                {apiNotice}
              </span>
            )}
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* 100-Point Rubric Breakdown */}
            <div
              data-scroll-item
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 lg:col-span-5"
            >
              <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  100-Point Quality Rubric
                </h3>
                <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-powder-ink)]">
                  Student-Fair Tracks
                </span>
              </div>

              <div className="space-y-3.5">
                {RUBRIC_WEIGHTS.map((item) => (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                      <span className="font-mono-tabular font-semibold text-[var(--text-secondary)]">
                        {item.points}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      <div className={`h-full rounded-full ${item.fill}`} style={{ width: item.width }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-xl bg-[var(--surface-powder-soft)] p-4">
                <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                  ATS Compatibility Estimate
                </h3>
                <p className="mt-1 font-mono-tabular text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  30% Parseability · 20% Standard Headings · 35% Skill Coverage · 15% Readability
                </p>
              </div>
            </div>

            {/* Live SkillOrbit Career Roles */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {displayedRoles.map((role, idx) => {
                const tintClass =
                  idx % 3 === 0
                    ? 'bg-[var(--surface-powder-soft)] text-[var(--accent-powder-ink)]'
                    : idx % 3 === 1
                      ? 'bg-[var(--surface-lavender-soft)] text-[var(--accent-secondary-ink)]'
                      : 'bg-[var(--surface-peach-soft)] text-[var(--accent-peach-ink)]';

                return (
                  <article
                    key={role.id}
                    data-scroll-item
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-tabular font-semibold text-[var(--text-secondary)]">
                          {role.category}
                        </span>
                        <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${tintClass}`}>
                          <Target size={14} aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-medium text-[var(--text-primary)]">
                        {role.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {role.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5 text-xs">
                      <span className="font-mono-tabular text-[var(--text-secondary)]">
                        {role.mandatory_count} mandatory · {role.preferred_count} preferred
                      </span>
                      <Link
                        to="/results"
                        className="font-semibold text-[var(--accent-secondary-ink)] hover:underline"
                      >
                        Evaluate
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </ScrollRevealSection>

        {/* Scene 4 — Module 4: Evidence-Backed Audit & Skill Attribution */}
        <ScrollRevealSection
          ariaLabel="Evidence Honesty and Consistency Audits"
          className="border-b border-[var(--border-hairline)] py-16 lg:py-20"
        >
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5" data-scroll-item>
              <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-peach-ink)]">
                03. Audit &amp; Skill Attribution
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Every flag traces to actual resume evidence
              </h2>
              <p className="mt-4 font-body text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                ResumeIQ refuses to fabricate missing numbers, invent skills, or claim employer ATS guarantees. Keyword comparisons distinguish exact evidence, recognized synonyms, and terms absent from extracted text.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              <article
                data-scroll-item
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <Scale size={18} className="text-[var(--accent-powder-ink)]" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  Punctuation-Safe Matching
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Accurately detects technical tokens such as C, C++, C#, R, Go, and DSA without false substring matches.
                </p>
              </article>

              <article
                data-scroll-item
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <CheckCircle2 size={18} className="text-[var(--accent-secondary-ink)]" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  Chronology &amp; Consistency
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Catches inverted date spans, conflicting GPA scales, and skills listed without supporting project bullets.
                </p>
              </article>

              <article
                data-scroll-item
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <ShieldCheck size={18} className="text-[var(--accent-peach-ink)]" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  Grounded Q&amp;A Assistant
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Answers follow-up questions strictly from your saved evaluation metrics and the ResumeIQ ATS Knowledge Base.
                </p>
              </article>
            </div>
          </div>
        </ScrollRevealSection>

        {/* Scene 5 — Module 5: Illustrative Evaluation Profile & Builder Templates */}
        <ScrollRevealSection
          ariaLabel="Sample Evaluation Dashboard and Builder Templates"
          className="border-b border-[var(--border-hairline)] py-16 lg:py-20"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-secondary-ink)]">
                04. Reports &amp; ATS Templates · Sample Illustrative View
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Eight independent scores and clean PDF exports
              </h2>
            </div>
            <p className="max-w-[46ch] text-xs text-[var(--text-secondary)]">
              Figures below are illustrative layout examples only. Your actual evaluation scores are calculated deterministically from your uploaded or drafted resume.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div
              data-scroll-item
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 lg:col-span-8"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  8-Dimension Evaluation Layout
                </h3>
                <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                  Sample Illustrative Values
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {SAMPLE_DIMENSIONS.map((dim) => (
                  <div
                    key={dim.name}
                    className={`rounded-xl border border-[var(--border-hairline)] p-3.5 ${dim.tone}`}
                  >
                    <p className="text-xs text-[var(--text-secondary)]">{dim.name}</p>
                    <p className="mt-1.5 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                      {dim.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              data-scroll-item
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 lg:col-span-4"
            >
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Two Single-Column ATS Templates
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Build from scratch or load the 5-section Student Starter, reorder entries, manage saved snapshots, and export clean PDFs via ReportLab.
                </p>
                <dl className="mt-5 space-y-3 border-t border-[var(--border-hairline)] pt-4 text-xs">
                  <div>
                    <dt className="font-semibold text-[var(--text-primary)]">Swiss Technical</dt>
                    <dd className="text-[var(--text-secondary)]">
                      Crisp sans-serif grid optimized for engineering and data roles.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[var(--text-primary)]">Academic Editorial</dt>
                    <dd className="text-[var(--text-secondary)]">
                      Centered serif layout suited for research internships and coursework.
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6">
                <Link
                  to="/builder"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)] hover:bg-[var(--surface-lavender-soft)]"
                >
                  <span>Launch Resume Builder</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </ScrollRevealSection>

        {/* Scene 6 — Final Student CTA */}
        <ScrollRevealSection ariaLabel="Get Started" className="pt-16 pb-6 lg:pt-20">
          <div
            data-scroll-item
            className="rounded-3xl border border-[var(--border-hairline)] bg-gradient-to-br from-[#FDF1EA] via-[#FFFFFF] to-[#EBF4FD] p-10 text-center shadow-sm sm:p-14"
          >
            <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-peach-ink)]">
              Free-First · Privacy-Conscious · Explainable
            </p>
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Build and verify your resume with clear evidence
            </h2>
            <p className="mx-auto mt-4 max-w-xl font-body text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Upload your current draft for a full rubric and keyword check, or start cleanly from the Student Starter template.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/analyze"
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl bg-[var(--accent-primary)] px-7 text-sm font-semibold text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
              >
                <span>Analyze Your Resume</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
              >
                <span>Read Scoring Methodology</span>
              </Link>
            </div>
          </div>
        </ScrollRevealSection>
      </div>
    </div>
  );
}
