import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import { MotionConfig } from 'framer-motion';

const NAV_ITEMS = [
  { to: '/analyze', label: 'Studio' },
  { to: '/builder', label: 'Builder' },
  { to: '/history', label: 'History' },
  { to: '/about', label: 'Methodology' },
  { to: '/studio', label: 'Cinematic Studio' },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--surface-lavender)] selection:text-[var(--text-primary)]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
            <Link
              to="/"
              className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xl font-semibold tracking-tight text-[var(--text-primary)]"
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-hover:scale-105"
              >
                <rect x="2" y="2" width="24" height="24" rx="7" fill="#DCEBFA" stroke="#C5D2E3" strokeWidth="1.2" />
                <polygon points="14,6 21,18 7,18" fill="#E9E1FA" stroke="#5342C7" strokeWidth="1.3" strokeLinejoin="round" />
                <circle cx="14" cy="14" r="2.2" fill="#30384A" />
              </svg>
              <span className="font-display text-2xl font-medium tracking-tight text-[var(--text-primary)]">
                ResumeIQ
              </span>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden items-center gap-8 md:flex">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-b-2 border-[var(--accent-secondary)] font-semibold text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-3">
              <Link
                to="/analyze"
                className="hidden min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[var(--accent-primary-hover)] md:inline-flex"
              >
                <span>Analyze Resume</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>

              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden"
              >
                {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <nav
              aria-label="Mobile Navigation"
              className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-4 shadow-lg md:hidden"
            >
              <div className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--surface-powder-soft)] font-semibold text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link
                  to="/analyze"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white"
                >
                  <span>Analyze Resume</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </nav>
          )}
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 py-7 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-start gap-2.5 sm:items-center">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[var(--accent-secondary-ink)] sm:mt-0" aria-hidden="true" />
              <span>
                ResumeIQ · Free-first student resume builder and deterministic career intelligence. ATS scores are explainable estimates, never employer guarantees.
              </span>
            </div>
            <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-5 font-medium text-[var(--text-secondary)]">
              <Link to="/analyze" className="hover:text-[var(--text-primary)]">Studio</Link>
              <Link to="/builder" className="hover:text-[var(--text-primary)]">Builder</Link>
              <Link to="/history" className="hover:text-[var(--text-primary)]">History</Link>
              <Link to="/about" className="hover:text-[var(--text-primary)]">Methodology</Link>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
