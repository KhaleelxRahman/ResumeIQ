/**
 * ResumeIQ — Canonical Design System Tokens & Constants
 * Official Identity: HYBRID — Apple + Cinematic + Futuristic
 *
 * Guidelines enforced:
 * - 60-30-10 Color Discipline: 60% Canvas (Obsidian), 30% Structural (Surface), 10% Accent (Orange/Champagne)
 * - Zero-Pill Discipline: Unboxed metadata with typographic separators
 * - Accessible Contrast: WCAG AAA / AA compliant contrast ratios
 * - Compositor Motion: Transform/opacity transitions with smooth settling curve
 */

export const DESIGN_TOKENS = {
  colors: {
    canvas: '#090B0D',         // 60% Dominant Canvas (Obsidian)
    surface: '#121519',        // 30% Structural Surface
    elevated: '#181D23',       // Elevated Card & Panel Layer
    ivory: '#F4F1E9',          // Primary Text (15.5:1 against Obsidian)
    silver: '#B8BEC5',         // Secondary Text (8.2:1 against Obsidian)
    muted: '#7E8691',          // Muted Secondary Text (4.6:1 against Obsidian)
    accentOrange: '#FF7138',   // 10% High-Intent Accent
    accentOrangeHover: '#E55C24',
    champagne: '#D7BD91',      // Luxury Secondary Accent
    champagneHover: '#C2A87C',
    emerald: '#34D399',        // Status Success
    amber: '#FBBF24',          // Status Warning
    coralRed: '#F87171',       // Status Danger
    skyBlue: '#60A5FA',        // Status Info
  },
  typography: {
    fontDisplay: "'Fraunces', Georgia, serif",
    fontSans: "'Plus Jakarta Sans', 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
  },
  radii: {
    sm: '6px',
    md: '10px',
    lg: '16px',
    xl: '22px',
    full: '9999px',
  },
  transition: {
    fast: '120ms cubic-bezier(0.16, 1, 0.3, 1)',
    normal: '180ms cubic-bezier(0.16, 1, 0.3, 1)',
    cinematic: '320ms cubic-bezier(0.16, 1, 0.3, 1)',
  },
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    desktop: 1440,
  },
} as const;

export type DesignTokenColors = typeof DESIGN_TOKENS.colors;
