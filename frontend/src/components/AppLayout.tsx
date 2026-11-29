import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldCheck, Sparkles, X } from 'lucide-react';
import { MotionConfig } from 'framer-motion';

const NAV_ITEMS = [
  { to: '/analyze', label: 'Studio' },
  { to: '/builder', label: 'Builder' },
  { to: '/history', label: 'History' },
  { to: '/about', label: 'Methodology' },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#F7F6F1] text-[#171A18] selection:bg-[#315C49] selection:text-[#C7F36B]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <header className="sticky top-0 z-50 border-b border-[#E4E2D9] bg-[#F7F6F1]/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 py-4 sm:px-6">
            <Link
              to="/"
              className="font-display group flex items-center gap-2.5 shrink-0 whitespace-nowrap text-2xl font-normal tracking-tight text-[#171A18]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#315C49] text-[#C7F36B] shadow-sm">
                <Sparkles size={16} aria-hidden="true" />
              </span>
              <span className="font-display">ResumeIQ</span>
              <span className="rounded-full border border-[#315C49]/30 bg-[#315C49]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#315C49]">
                v2.1
              </span>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden items-center gap-8 md:flex">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `whitespace-nowrap shrink-0 text-sm font-medium transition-all ${
                      isActive
                        ? 'text-[#171A18] font-bold underline decoration-[#315C49] decoration-2 underline-offset-8'
                        : 'text-[#52564F] hover:text-[#171A18]'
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
                className="hidden min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#315C49] px-5 text-xs font-semibold text-[#F7F6F1] shadow-md transition-all hover:bg-[#234234] hover:scale-[1.02] md:inline-flex"
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>Open Studio</span>
              </Link>

              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#C8C5BA] bg-white text-[#171A18] md:hidden"
              >
                {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <nav
              aria-label="Mobile Navigation"
              className="border-t border-[#E4E2D9] bg-white px-4 py-5 shadow-lg md:hidden"
            >
              <div className="flex flex-col gap-3">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium text-[#171A18] transition-colors hover:bg-[#F7F6F1]"
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link
                  to="/analyze"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#315C49] px-4 text-sm font-semibold text-white shadow-md"
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Open Studio</span>
                </Link>
              </div>
            </nav>
          )}
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-[#E4E2D9] bg-white">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 py-8 text-xs text-[#52564F] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <ShieldCheck size={18} className="shrink-0 text-[#315C49]" aria-hidden="true" />
              <span>
                Free-first student career intelligence platform. ATS compatibility is an independent deterministic simulation estimate.
              </span>
            </div>
            <div className="flex items-center gap-4 font-mono">
              <span className="flex items-center gap-1.5 text-[#315C49] font-semibold">
                <span className="h-2 w-2 rounded-full bg-[#315C49] animate-pulse" />
                System Nominal
              </span>
              <span>·</span>
              <span>ResumeIQ v2.1 Engine</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
