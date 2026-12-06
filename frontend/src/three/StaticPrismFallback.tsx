import type { BeatAnnotation, StageMode } from './scrollChoreography';

const DEFAULT_ANNOTATION: BeatAnnotation = {
  beatIndex: 0,
  sceneId: 'reveal',
  sceneCode: '01',
  sceneLabel: 'Reveal',
  eyebrow: 'Example resume data',
  detail: 'Single-column A4 · Edge grain',
};

export function StaticPrismFallback({
  annotation = DEFAULT_ANNOTATION,
  mode = 'document',
}: {
  annotation?: BeatAnnotation;
  mode?: StageMode;
} = {}) {
  const isScan = mode === 'ats-scan';
  const isLayers = mode === 'layers';
  const isRebuild = annotation.sceneId === 'rebuild' && !isScan && !isLayers;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0A0A0B] select-none"
      aria-label="Resume Intelligence Preview"
      data-testid="static-prism-fallback"
      data-stage-mode={mode}
      data-story-scene={annotation.sceneId}
    >
      <span className="sr-only">Resume Intelligence Preview</span>

      {/* Matching warm-neutral studio radial falloff */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 54% 48%, rgba(76, 61, 46, 0.42) 0%, rgba(30, 26, 22, 0.22) 45%, rgba(10, 10, 11, 0) 76%)',
        }}
      />

      {/* Tilted A4 Resume SVG matching 3D framing, light, and proportions */}
      <svg
        className="relative h-full max-h-[540px] w-full max-w-[440px] sm:max-h-[600px]"
        viewBox="0 0 440 580"
        role="img"
        aria-label={
          isLayers
            ? 'Exploded three-layer view of the A4 resume showing cardstock base, printed sheet, and structural section layout grid'
            : isScan
              ? 'Warm-white A4 resume sheet with an optical amber ATS reading-order scan line'
              : isRebuild
                ? 'Reassembled single-column A4 resume with highlighted verified impact lines'
                : 'Tilted warm-white A4 resume sheet on obsidian backdrop with cool right-edge rim highlight'
        }
      >
        <defs>
          <linearGradient id="a4PaperSurface" x1="0" y1="0" x2="1" y2="0.9">
            <stop offset="0%" stopColor="#F4F0E8" />
            <stop offset="68%" stopColor="#EFEAE0" />
            <stop offset="100%" stopColor="#E4DEC8" />
          </linearGradient>

          <linearGradient id="coolRightRim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C2DCFF" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#94BCEF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C2DCFF" stopOpacity="0.82" />
          </linearGradient>

          <linearGradient id="atsScanBand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0A35A" stopOpacity="0" />
            <stop offset="50%" stopColor="#F0A35A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#F0A35A" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="deepContactShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Deep soft contact shadow */}
        <ellipse cx="186" cy="524" rx="150" ry="26" fill="url(#deepContactShadow)" />

        {/* Back Paper Stock Layer (visible in Layers / Explode mode) */}
        {isLayers && (
          <g transform="translate(192, 290) skewY(-4.5) scale(0.9, 1) translate(-135, -191)">
            <rect
              x="0"
              y="0"
              width="270"
              height="382"
              rx="1.5"
              fill="#C7BFB0"
              stroke="rgba(194, 220, 255, 0.36)"
              strokeWidth="0.9"
            />
          </g>
        )}

        {/* Perspective-tilted A4 Sheet (210:297 ~ 1:1.414) */}
        <g
          transform={
            isLayers
              ? 'translate(174, 276) skewY(-4.5) scale(0.9, 1) translate(-135, -191)'
              : 'translate(172, 278) skewY(-4.5) scale(0.9, 1) translate(-135, -191)'
          }
        >
          {/* Right thickness edge & cool rim */}
          <polygon points="270,2 276,5 276,385 270,382" fill="url(#coolRightRim)" />
          {/* Bottom edge thickness */}
          <polygon points="2,382 270,382 276,385 6,385" fill="#CFC8BA" />

          {/* Matte Warm-White A4 Paper */}
          <rect
            x="0"
            y="0"
            width="270"
            height="382"
            rx="1.5"
            fill="url(#a4PaperSurface)"
            stroke="rgba(194, 220, 255, 0.25)"
            strokeWidth="0.75"
          />

          {/* Top rule */}
          <rect x="20" y="18" width="230" height="1.4" fill="#18181A" />
          <rect x="20" y="18" width="46" height="1.4" fill="#B8641E" />

          {/* Name & Title */}
          <text
            x="20"
            y="36"
            fill="#0E0F12"
            fontSize="11.5"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, -apple-system, sans-serif"
          >
            ANANYA KULKARNI
          </text>
          <text
            x="20"
            y="47"
            fill="#2F3036"
            fontSize="5.4"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, -apple-system, sans-serif"
          >
            B.Tech Computer Science &amp; Engineering · Class of 2026
          </text>
          <text
            x="20"
            y="56"
            fill="#3F4046"
            fontSize="4.2"
            fontFamily="JetBrains Mono, monospace"
          >
            pune.edu/akulkarni · ananya.k@college.edu · github.com/ananyak
          </text>

          <line x1="20" y1="64" x2="250" y2="64" stroke="rgba(24,24,26,0.22)" strokeWidth="0.7" />

          {/* 01 SUMMARY */}
          <text x="20" y="77" fill="#B8641E" fontSize="5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            01  SUMMARY
          </text>
          <rect x="20" y="84" width="224" height="3" fill="#1C1D21" opacity="0.82" />
          <rect x="20" y="91" width="206" height="3" fill="#1C1D21" opacity="0.76" />

          {/* 02 SKILLS */}
          <text x="20" y="110" fill="#B8641E" fontSize="5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            02  TECHNICAL SKILLS
          </text>
          <rect x="20" y="118" width="218" height="3" fill="#1C1D21" opacity="0.84" />
          <rect x="20" y="126" width="228" height="3" fill="#1C1D21" opacity="0.78" />
          <rect x="20" y="134" width="194" height="3" fill="#1C1D21" opacity="0.78" />
          <rect x="20" y="142" width="212" height="3" fill="#1C1D21" opacity="0.74" />

          {/* 03 EXPERIENCE */}
          <text x="20" y="164" fill="#B8641E" fontSize="5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            03  EXPERIENCE
          </text>
          <rect x="20" y="173" width="144" height="4.5" fill="#0E0F12" />
          <rect x="20" y="182" width="226" height="3" fill="#1E1F24" opacity="0.76" />
          <rect x="20" y="190" width="214" height="3" fill="#1E1F24" opacity="0.72" />
          <rect x="20" y="198" width="200" height="3" fill="#1E1F24" opacity="0.72" />

          {/* 04 PROJECTS */}
          <text x="20" y="220" fill="#B8641E" fontSize="5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            04  SELECTED ENGINEERING PROJECTS
          </text>
          <rect x="20" y="229" width="156" height="4.2" fill="#0E0F12" />
          <rect x="20" y="238" width="224" height="3" fill="#1E1F24" opacity="0.74" />
          <rect x="20" y="246" width="208" height="3" fill="#1E1F24" opacity="0.7" />
          <rect x="20" y="260" width="138" height="4.2" fill="#0E0F12" />
          <rect x="20" y="269" width="218" height="3" fill="#1E1F24" opacity="0.74" />
          <rect x="20" y="277" width="196" height="3" fill="#1E1F24" opacity="0.7" />

          {/* 05 EDUCATION */}
          <text x="20" y="300" fill="#B8641E" fontSize="5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            05  EDUCATION
          </text>
          <rect x="20" y="309" width="174" height="4" fill="#0E0F12" />
          <rect x="20" y="318" width="210" height="3" fill="#2F3036" opacity="0.76" />

          {/* Example data registration */}
          <line x1="20" y1="354" x2="250" y2="354" stroke="rgba(24,24,26,0.2)" strokeWidth="0.7" />
          <text x="20" y="366" fill="#3F4046" fontSize="3.8" fontFamily="JetBrains Mono, monospace">
            EXAMPLE RESUME DATA · SINGLE-COLUMN A4 ATS LAYOUT
          </text>

          {/* Rebuild registration & improved lines highlight */}
          {isRebuild && (
            <g data-testid="fallback-rebuild-overlay">
              <rect
                x="14"
                y="14"
                width="242"
                height="354"
                fill="none"
                stroke="#B8641E"
                strokeWidth="1"
              />
              <line x1="20" y1="186" x2="246" y2="186" stroke="#B8641E" strokeWidth="1.4" />
              <line x1="20" y1="242" x2="244" y2="242" stroke="#B8641E" strokeWidth="1.4" />
            </g>
          )}

          {/* ATS Optical Scan Visualization (static in reduced-motion / mobile fallback) */}
          {isScan && (
            <g data-testid="fallback-ats-scan-overlay">
              <rect
                x="14"
                y="14"
                width="242"
                height="354"
                fill="none"
                stroke="rgba(184, 100, 30, 0.42)"
                strokeWidth="0.9"
                strokeDasharray="4 3"
              />
              <rect x="0" y="148" width="270" height="34" fill="url(#atsScanBand)" />
              <rect x="0" y="164" width="270" height="2.4" fill="#F0A35A" />
            </g>
          )}
        </g>

        {/* Separated Foreground Structural Grid Layer (Layers / Explode mode) */}
        {isLayers && (
          <g
            data-testid="fallback-layers-overlay"
            transform="translate(154, 264) skewY(-4.5) scale(0.9, 1) translate(-135, -191)"
          >
            <rect
              x="0"
              y="0"
              width="270"
              height="382"
              rx="1.5"
              fill="rgba(240, 163, 90, 0.06)"
              stroke="#F0A35A"
              strokeWidth="1.2"
            />
            {[69, 102, 155, 211, 291].map((bandY, idx) => (
              <rect
                key={bandY}
                x="16"
                y={bandY}
                width="238"
                height={idx === 3 ? 64 : 34}
                fill="rgba(240, 163, 90, 0.09)"
                stroke="#B8641E"
                strokeWidth="0.9"
                strokeDasharray="4 3"
              />
            ))}
          </g>
        )}
      </svg>

      {/* Matching single dark right-edge annotation */}
      <aside
        aria-label="Resume sample annotation"
        className="pointer-events-none absolute top-[57%] right-1 z-20 -translate-y-1/2 rounded-md border border-[rgba(245,243,239,0.16)] bg-[#111214]/95 px-2.5 py-1.5 shadow-[0_14px_32px_rgba(0,0,0,0.75)] sm:right-[7%] sm:px-3 sm:py-2"
      >
        <span className="block font-mono-tabular text-[10px] font-medium tracking-wide text-[#F0A35A] sm:text-[11px]">
          {annotation.eyebrow}
        </span>
        <span className="mt-0.5 block text-[11px] font-medium text-[#F5F3EF] sm:text-xs">
          {annotation.detail}
        </span>
      </aside>
    </div>
  );
}

export default StaticPrismFallback;
