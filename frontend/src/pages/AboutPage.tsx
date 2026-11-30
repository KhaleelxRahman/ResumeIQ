import { Cpu, Layers, Scale, ShieldCheck } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6">
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-secondary-ink)]">
          Transparency, Privacy &amp; Methodology
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
          How ResumeIQ Evaluates Resumes
        </h1>
        <p className="mt-2.5 max-w-[72ch] font-body text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          ResumeIQ combines deterministic, rule-verified NLP auditing with optional local semantic similarity matching—preserving transparent separation across 8 independent evaluation dimensions and 6 candidate experience tracks.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-powder-soft)] text-[var(--accent-powder-ink)]">
              <Scale size={18} aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              100-Point Deterministic Quality Weights
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
            <li className="flex justify-between"><span>Resume Structure &amp; Readability</span><span className="font-mono-tabular font-semibold text-[var(--text-primary)]">20 pts</span></li>
            <li className="flex justify-between"><span>Skills Section &amp; Calibration</span><span className="font-mono-tabular font-semibold text-[var(--text-primary)]">20 pts</span></li>
            <li className="flex justify-between"><span>Education Details</span><span className="font-mono-tabular font-semibold text-[var(--text-primary)]">15 pts</span></li>
            <li className="flex justify-between"><span>Projects Section</span><span className="font-mono-tabular font-semibold text-[var(--text-primary)]">15 pts</span></li>
            <li className="flex justify-between"><span>Contact Information</span><span className="font-mono-tabular font-semibold text-[var(--text-primary)]">10 pts</span></li>
            <li className="flex justify-between"><span>Completeness, Experience &amp; Achievements</span><span className="font-mono-tabular font-semibold text-[var(--text-primary)]">20 pts</span></li>
          </ul>
          <p className="mt-4 border-t border-[var(--border-hairline)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            Track-fair calibration: Supports Student / Fresher, Internship, Academic / Research, Career Transition, Junior, and Mid-Level tracks—substituting project, hackathon, research, or certification depth fairly when corporate history is not expected.
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-lavender-soft)] text-[var(--accent-secondary-ink)]">
              <ShieldCheck size={18} aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Privacy, Retention &amp; Deletion Policy
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li><strong className="text-[var(--text-primary)]">Uploaded Files:</strong> Deleted immediately in a guaranteed cleanup block once text extraction finishes (zero permanent binary retention).</li>
            <li><strong className="text-[var(--text-primary)]">Workspace Isolation:</strong> Scoped to a 256-bit server-issued session token stored solely as a SHA-256 hash.</li>
            <li><strong className="text-[var(--text-primary)]">Right to Purge:</strong> Delete individual resumes or purge your entire workspace session at any time via cascade deletion.</li>
            <li><strong className="text-[var(--text-primary)]">ATS Estimate Disclaimer:</strong> ATS scores simulate standard parser heuristics and never guarantee passing an employer&apos;s specific ATS.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-peach-soft)] text-[var(--accent-peach-ink)]">
              <Layers size={18} aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              8 Independent Evaluation Dimensions
            </h2>
          </div>
          <p className="mb-3 text-xs text-[var(--text-secondary)]">
            Each metric is calculated from verified evidence without collapsing unrelated signals into a single opaque score:
          </p>
          <ul className="grid gap-2 text-xs text-[var(--text-secondary)] sm:grid-cols-2">
            <li><strong className="text-[var(--text-primary)]">Resume Quality:</strong> 100-pt rubric score</li>
            <li><strong className="text-[var(--text-primary)]">ATS Compatibility:</strong> Parser simulation</li>
            <li><strong className="text-[var(--text-primary)]">Job Match:</strong> Role / JD skill coverage</li>
            <li><strong className="text-[var(--text-primary)]">Technical Skills Proof:</strong> Evidence ratio</li>
            <li><strong className="text-[var(--text-primary)]">Experience &amp; Projects:</strong> Depth &amp; outcomes</li>
            <li><strong className="text-[var(--text-primary)]">Education Verification:</strong> Degree &amp; timeline</li>
            <li><strong className="text-[var(--text-primary)]">Extraction Confidence:</strong> Text &amp; layout health</li>
            <li><strong className="text-[var(--text-primary)]">Structure Validation:</strong> Section clarity</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-powder-soft)] text-[var(--accent-powder-ink)]">
              <Cpu size={18} aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Hybrid Semantic &amp; Benchmark Calibration
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <li><strong className="text-[var(--text-primary)]">Authoritative Deterministic Core:</strong> Factual consistency checks, date chronology audits, spelling/grammar flags, and skill evidence extraction run deterministically against the 21-category ResumeIQ ATS Knowledge Base.</li>
            <li><strong className="text-[var(--text-primary)]">Zero-Dependency Semantic Fallback:</strong> Contextual similarity uses local sublinear TF-IDF cosine similarity by default, with optional local Hugging Face embeddings (<span className="font-mono-tabular">BAAI/bge-small-en-v1.5</span>) when explicitly enabled.</li>
            <li><strong className="text-[var(--text-primary)]">18-Resume Calibration Corpus:</strong> Continuously verified against an anonymized 18-resume benchmark spanning all 6 experience tracks and quality tiers.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
