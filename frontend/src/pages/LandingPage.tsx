import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, FileText, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { fetchHealth, fetchJobRoles } from '../services/apiClient';
import type { JobRoleSummary } from '../types/api';
import { HeroVisualStage } from '../three/HeroVisualStage';

export function LandingPage() {
  const [roles, setRoles] = useState<JobRoleSummary[]>([]);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchHealth(), fetchJobRoles()]).then(([healthRes, rolesRes]) => {
      if (!active) return;
      if (healthRes.status === 'rejected') {
        setApiNotice('Service unavailable; retry when ready.');
      }
      if (rolesRes.status === 'fulfilled') {
        setRoles(rolesRes.value);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative overflow-hidden bg-[#F7F6F1] text-[#171A18] selection:bg-[#315C49] selection:text-[#C7F36B]">
      {/* Warm ambient background aura */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[700px] w-full max-w-[1400px] bg-gradient-to-b from-[#A8B5A0]/20 via-[#C7F36B]/10 to-transparent blur-[140px]" />

      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:py-20">
        
        {/* 1. Hero Section */}
        <section className="grid items-center gap-12 border-b border-[#E4E2D9] pb-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#315C49]/20 bg-[#315C49]/10 px-4 py-1.5 font-mono text-xs font-semibold text-[#315C49] shadow-sm mb-6">
              <Sparkles size={13} className="text-[#315C49]" aria-hidden="true" />
              <span>ResumeIQ Hybrid Intelligence 2.1 · Student Career Platform</span>
            </div>

            <h1 className="mb-6 font-display text-5xl font-normal tracking-tight text-[#171A18] sm:text-6xl lg:text-7xl leading-[1.05]">
              Your next career milestone <br />
              <span className="italic text-[#315C49]">starts with precision.</span>
            </h1>

            <p className="mb-8 max-w-[60ch] font-body text-base leading-relaxed text-[#52564F] sm:text-lg">
              Upload PDF or DOCX resumes or build from certified ATS templates. Evaluate across 6 candidate tracks and 8 independent dimensions—powered by deterministic NLP and hybrid semantic context.
            </p>

            <div className="mb-10 flex flex-wrap gap-4">
              <Link
                to="/analyze"
                className="inline-flex min-h-[52px] items-center gap-3 whitespace-nowrap shrink-0 rounded-xl bg-[#315C49] px-7 text-sm font-semibold text-[#F7F6F1] shadow-xl shadow-[#315C49]/20 transition-all hover:bg-[#234234] hover:scale-[1.02]"
              >
                <span>Analyse My Resume</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/builder"
                className="inline-flex min-h-[52px] items-center gap-3 whitespace-nowrap shrink-0 rounded-xl border border-[#C8C5BA] bg-white px-7 text-sm font-semibold text-[#171A18] shadow-sm transition-all hover:border-[#315C49] hover:bg-[#E8E6DE]"
              >
                <FileText size={16} className="text-[#315C49]" aria-hidden="true" />
                <span>Explore Resume Builder</span>
              </Link>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#E4E2D9] bg-white p-5 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#315C49]/10 text-[#315C49]">
                <ShieldCheck size={22} aria-hidden="true" />
              </div>
              <p className="text-xs leading-relaxed text-[#52564F]">
                <strong className="font-semibold text-[#171A18]">Zero Binary Retention Guarantee:</strong> Uploaded resume files are parsed in memory and destroyed instantly. Complete privacy by design.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-[#C8C5BA] bg-[#171A18] p-3 shadow-2xl shadow-black/10">
              <div className="absolute -top-3.5 right-6 rounded-full border border-[#C7F36B]/30 bg-[#242925] px-3.5 py-1 font-mono text-[11px] font-semibold text-[#C7F36B] shadow-sm">
                ACTIVE 3D ECOSYSTEM RIG
              </div>
              <div className="overflow-hidden rounded-2xl">
                <HeroVisualStage />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Three Core Metric Pillars */}
        <section aria-label="Three Separate Metrics" className="mt-20">
          <div className="mb-12 text-center">
            <span className="font-mono text-xs font-semibold tracking-wider text-[#315C49] uppercase">
              Rigorous Evaluation Standard
            </span>
            <h2 className="mt-2 font-display text-4xl font-normal text-[#171A18]">
              Three Independent Analysis Engines
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <article className="group relative rounded-3xl border border-[#E4E2D9] bg-white p-8 shadow-sm transition-all hover:border-[#315C49] hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#315C49]">01 · QUALITY SCORE</span>
                <Cpu size={20} className="text-[#315C49]" aria-hidden="true" />
              </div>
              <h3 className="mb-3 font-display text-2xl text-[#171A18]">Track-Aware Structural Audit</h3>
              <p className="text-sm leading-relaxed text-[#52564F]">
                Evaluates Structure, Skills, Education, Projects, Contact, and Completeness across 6 tracks—fairly crediting student projects, academic research, and internships.
              </p>
            </article>

            <article className="group relative rounded-3xl border border-[#E4E2D9] bg-white p-8 shadow-sm transition-all hover:border-[#315C49] hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#315C49]">02 · ATS ESTIMATE</span>
                <Sparkles size={20} className="text-[#315C49]" aria-hidden="true" />
              </div>
              <h3 className="mb-3 font-display text-2xl text-[#171A18]">ATS Compatibility Estimate</h3>
              <p className="text-sm leading-relaxed text-[#52564F]">
                Deterministic simulation estimating parser text extraction, multi-column layout penalties, standard heading hierarchy, and keyword density.
              </p>
            </article>

            <article className="group relative rounded-3xl border border-[#E4E2D9] bg-white p-8 shadow-sm transition-all hover:border-[#315C49] hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#315C49]">03 · SKILL PROOF &amp; GAPS</span>
                <CheckCircle2 size={20} className="text-[#315C49]" aria-hidden="true" />
              </div>
              <h3 className="mb-3 font-display text-2xl text-[#171A18]">Hybrid Context Gaps</h3>
              <p className="text-sm leading-relaxed text-[#52564F]">
                Punctuation-safe skill matching (C, C++, C#, R, Go, DSA) paired with semantic context similarity and exact line-level resume evidence.
              </p>
            </article>
          </div>
        </section>

        {/* 3. Mandatory Career Target Taxonomies */}
        <section aria-label="Core Target Roles" className="mt-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#315C49] mb-2">
                <Layers size={14} aria-hidden="true" />
                <span>TAXONOMY CATALOG</span>
              </div>
              <h2 className="font-display text-4xl text-[#171A18]">Mandatory Career Target Taxonomies</h2>
              <p className="mt-1 text-sm text-[#52564F]">
                Loaded directly from the SkillOrbit academic catalog or custom pasted job descriptions.
              </p>
            </div>
            {apiNotice && (
              <span role="status" className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 font-mono text-xs text-amber-700">
                {apiNotice}
              </span>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {roles.length > 0 ? (
              roles.map((role) => (
                <article
                  key={role.id}
                  className="group flex flex-col justify-between rounded-3xl border border-[#E4E2D9] bg-white p-7 shadow-sm transition-all hover:border-[#315C49] hover:shadow-md"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between font-mono text-xs font-bold text-[#315C49]">
                      <span>{role.category}</span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#315C49]/10 text-[#315C49]">
                        <CheckCircle2 size={15} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mb-2 font-display text-2xl text-[#171A18]">{role.title}</h3>
                    <p className="text-xs leading-relaxed text-[#52564F]">{role.description}</p>
                  </div>
                  <div className="mt-6 border-t border-[#E4E2D9] pt-4 font-mono text-xs text-[#85877F]">
                    {role.mandatory_count} mandatory · {role.preferred_count} preferred
                  </div>
                </article>
              ))
            ) : (
              ['Data Analyst', 'Web Developer', 'AI Engineer', 'Cloud Engineer'].map((fallbackTitle) => (
                <article
                  key={fallbackTitle}
                  className="rounded-3xl border border-[#E4E2D9] bg-white p-7 shadow-sm"
                >
                  <div className="mb-2 font-mono text-xs font-bold text-[#85877F]">CORE ROLE</div>
                  <h3 className="font-display text-2xl text-[#171A18]">{fallbackTitle}</h3>
                  <p className="mt-2 text-xs text-[#52564F]">Role taxonomy loads from ResumeIQ API.</p>
                </article>
              ))
            )}
          </div>
        </section>

        {/* 4. How It Works Section */}
        <section className="mt-24 rounded-3xl border border-[#C8C5BA] bg-[#171A18] p-10 text-[#F7F6F1] sm:p-14 shadow-2xl">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-xs font-bold text-[#C7F36B] tracking-wider uppercase">STREAMLINED WORKFLOW</span>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl text-[#F7F6F1]">How ResumeIQ Works</h2>
            <p className="mt-3 text-sm text-[#85877F]">Four deterministic steps from raw document to recruiter-ready profile.</p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#242925] p-6">
              <span className="font-mono text-lg font-bold text-[#C7F36B]">01</span>
              <h3 className="mt-3 font-display text-xl text-white">Upload Resume</h3>
              <p className="mt-2 text-xs text-[#85877F] leading-relaxed">Securely upload PDF or DOCX resumes with instant client-side validation.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#242925] p-6">
              <span className="font-mono text-lg font-bold text-[#C7F36B]">02</span>
              <h3 className="mt-3 font-display text-xl text-white">Parse &amp; Extract</h3>
              <p className="mt-2 text-xs text-[#85877F] leading-relaxed">PyMuPDF &amp; python-docx extract structure, headings, skills, and experience lines.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#242925] p-6">
              <span className="font-mono text-lg font-bold text-[#C7F36B]">03</span>
              <h3 className="mt-3 font-display text-xl text-white">Analyze Score</h3>
              <p className="mt-2 text-xs text-[#85877F] leading-relaxed">8 independent dimensions evaluate quality, formatting, and role alignment.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#242925] p-6">
              <span className="font-mono text-lg font-bold text-[#C7F36B]">04</span>
              <h3 className="mt-3 font-display text-xl text-white">Refine &amp; Export</h3>
              <p className="mt-2 text-xs text-[#85877F] leading-relaxed">Edit in the live builder, apply smart recommendations, and export clean PDF.</p>
            </div>
          </div>
        </section>

        {/* 5. Final CTA */}
        <section className="mt-24 text-center">
          <div className="mx-auto max-w-3xl rounded-3xl border border-[#315C49]/30 bg-[#315C49] p-12 text-[#F7F6F1] shadow-2xl">
            <h2 className="font-display text-4xl sm:text-5xl text-white">Make your resume work smarter.</h2>
            <p className="mt-4 text-base text-[#A8B5A0] max-w-xl mx-auto">
              Take the next step toward a clearer, stronger professional profile with rigorous, explainable resume feedback.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Link
                to="/analyze"
                className="inline-flex min-h-[52px] items-center gap-3 rounded-xl bg-[#C7F36B] px-8 text-sm font-bold text-[#171A18] shadow-lg transition-all hover:bg-[#B4E252]"
              >
                <span>Start Resume Analysis</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

