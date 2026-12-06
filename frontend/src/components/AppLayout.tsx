import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import { MotionConfig } from 'framer-motion';

const NAV_ITEMS = [
  { to: '/analyze', label: 'Analyzer' },
  { to: '/builder', label: 'Builder' },
  { to: '/history', label: 'History' },
  { to: '/about', label: 'Methodology' },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const isLanding = pathname === '/';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased selection:bg-[var(--accent-primary)] selection:text-[var(--text-on-accent)] ${
          isLanding
            ? '[--bg-canvas:#0A0A0B] [--bg-glass:rgba(10,10,11,0.88)] [--bg-surface:#111214] [--text-primary:#F5F3EF] [--text-secondary:#A5A3A5] [--accent-primary:#F0A35A] [--accent-primary-hover:#DF9148] [--accent-secondary:#A5A3A5] [--text-on-accent:#0A0A0B]'
            : ''
        }`}
      >
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        {/* Global Navigation Header (Strict 3-Zone Contract: Brand — Links — Primary Action) */}
        <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--bg-glass)] backdrop-blur-md">
          <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
            {/* Zone 1: Brand Wordmark */}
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
                <rect x="2" y="2" width="24" height="24" rx="7" fill="#181D23" stroke="rgba(244, 241, 233, 0.16)" strokeWidth="1.2" />
                <polygon
                  points="14,6 21,18 7,18"
                  fill={isLanding ? 'rgba(240, 163, 90, 0.18)' : 'rgba(255, 113, 56, 0.18)'}
                  stroke={isLanding ? '#F0A35A' : '#FF7138'}
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <circle cx="14" cy="14" r="2.2" fill={isLanding ? '#F4F0E8' : '#D7BD91'} />
              </svg>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-medium tracking-tight text-[var(--text-primary)]">
                  ResumeIQ
                </span>
                <span className="hidden text-[10px] font-semibold tracking-widest text-[var(--accent-secondary)] uppercase sm:inline-block">
                  Beyond the Resume
                </span>
              </div>
            </Link>

            {/* Zone 2: Navigation Links */}
            <nav aria-label="Primary Navigation" className="hidden items-center gap-8 md:flex">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-b-2 border-[var(--accent-primary)] font-semibold text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Zone 3: Primary CTA & Mobile Toggle */}
            <div className="flex shrink-0 items-center gap-3">
              <a
                href="/download-demo"
                download="ResumeIQ_Final_Demo.mp4"
                className="hidden min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-all hover:border-[var(--accent-primary)] md:inline-flex"
                title="Download 8-minute Full HD Demo Video (MP4)"
              >
                <span>Demo Video (8m)</span>
              </a>
              <Link
                to="/analyze"
                className="hidden min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--text-on-accent)] shadow-sm transition-all duration-150 hover:bg-[var(--accent-primary-hover)] active:scale-[0.98] md:inline-flex"
              >
                <span>Analyze Resume</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] md:hidden cursor-pointer"
              >
                {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <nav
              aria-label="Mobile Navigation"
              className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-4 shadow-xl md:hidden"
            >
              <div className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center rounded-[var(--radius-md)] px-4 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--bg-elevated)] font-semibold text-[var(--accent-primary)]'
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
                  className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--text-on-accent)]"
                >
                  <span>Analyze Resume</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </nav>
          )}
        </header>

        {/* Main Content Area */}
        <main id="main-content" className="flex-1">
          {children}
        </main>

        {/* Global Footer */}
        <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex max-w-[1360px] flex-col gap-4 px-4 py-8 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-start gap-2.5 sm:items-center">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[var(--accent-secondary)] sm:mt-0" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[var(--text-primary)]">ResumeIQ — Beyond the Resume.</strong> Student-first career intelligence platform. ATS scores are explainable estimates, not employer guarantees.
              </span>
            </div>
            <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6 font-medium text-[var(--text-secondary)]">
              <Link to="/analyze" className="hover:text-[var(--text-primary)] transition-colors">Analyzer</Link>
              <Link to="/builder" className="hover:text-[var(--text-primary)] transition-colors">Builder</Link>
              <Link to="/history" className="hover:text-[var(--text-primary)] transition-colors">History</Link>
              <Link to="/about" className="hover:text-[var(--text-primary)] transition-colors">Methodology</Link>
              <a href="/download-demo" download="ResumeIQ_Final_Demo.mp4" className="text-[var(--accent-primary)] hover:underline font-semibold transition-colors">Download Demo (8m MP4)</a>
              <a href="/demo-video" className="hover:text-[var(--text-primary)] transition-colors">Watch Demo</a>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
