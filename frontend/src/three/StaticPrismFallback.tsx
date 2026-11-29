export function StaticPrismFallback() {
  return (
    <div
      className="relative flex h-full min-h-[500px] w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#171A18] p-6 text-[#F7F6F1]"
      aria-label="Resume Intelligence Ecosystem 2D Fallback"
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[11px]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#C7F36B]" />
          <span className="font-semibold text-white">RESUMEIQ 3D ECOSYSTEM</span>
          <span className="sr-only">Calibration Prism · Static SVG</span>
        </div>
        <span className="rounded-full border border-[#C7F36B]/30 bg-[#C7F36B]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#C7F36B]">
          Verified Architecture
        </span>
      </div>

      {/* Main SVG Vector Composition */}
      <div className="relative my-auto flex items-center justify-center py-4">
        <svg
          className="h-80 w-full max-w-[440px] drop-shadow-2xl"
          viewBox="0 0 500 400"
          role="img"
          aria-label="Layered 3D resume document with animated scanning beam, floating ATS score card, and skill badges"
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="pedestalGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1E2320" />
              <stop offset="50%" stopColor="#2A322C" />
              <stop offset="100%" stopColor="#1E2320" />
            </linearGradient>
            <linearGradient id="resumeFaceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F7F5F0" />
            </linearGradient>
            <linearGradient id="sheetUnderGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EBE8DF" />
              <stop offset="100%" stopColor="#DFDCD2" />
            </linearGradient>
            <linearGradient id="scanBeamGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#315C49" stopOpacity="0" />
              <stop offset="30%" stopColor="#C7F36B" stopOpacity="0.9" />
              <stop offset="70%" stopColor="#C7F36B" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#315C49" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="scanGlowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C7F36B" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#C7F36B" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#242925" />
              <stop offset="100%" stopColor="#171A18" />
            </linearGradient>
            <filter id="shadowGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#000000" floodOpacity="0.5" />
            </filter>
            <filter id="limeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 1. Pedestal Base */}
          <ellipse cx="250" cy="355" rx="190" ry="24" fill="#0E1110" opacity="0.6" />
          <ellipse cx="250" cy="348" rx="175" ry="20" fill="url(#pedestalGrad)" stroke="#315C49" strokeWidth="1" />
          <ellipse cx="250" cy="345" rx="145" ry="15" fill="#171A18" stroke="#315C49" strokeWidth="0.8" strokeDasharray="4 4" />
          <ellipse cx="250" cy="342" rx="110" ry="11" fill="none" stroke="#C7F36B" strokeWidth="0.8" opacity="0.7" />

          {/* 2. Outer Orbital Rings */}
          <ellipse
            cx="250"
            cy="185"
            rx="210"
            ry="75"
            fill="none"
            stroke="#315C49"
            strokeWidth="1.2"
            transform="rotate(-15 250 185)"
            strokeDasharray="12 4"
            opacity="0.8"
          />
          <ellipse
            cx="250"
            cy="190"
            rx="185"
            ry="60"
            fill="none"
            stroke="#C7F36B"
            strokeWidth="1"
            transform="rotate(18 250 190)"
            opacity="0.6"
          />

          {/* 3. Layered Paper Sheets (Back Layer 3) */}
          <g transform="rotate(4 250 190)">
            <rect
              x="166"
              y="60"
              width="170"
              height="240"
              rx="6"
              fill="#D6D2C4"
              stroke="#B8B3A2"
              strokeWidth="1"
              opacity="0.8"
            />
          </g>

          {/* 4. Layered Paper Sheets (Middle Layer 2) */}
          <g transform="rotate(-3 250 190)">
            <rect
              x="160"
              y="56"
              width="170"
              height="240"
              rx="6"
              fill="url(#sheetUnderGrad)"
              stroke="#CBC7B8"
              strokeWidth="1"
              filter="url(#shadowGlow)"
            />
          </g>

          {/* 5. Main Hero Resume Document (Layer 1) */}
          <g filter="url(#shadowGlow)">
            <rect
              x="165"
              y="50"
              width="170"
              height="240"
              rx="6"
              fill="url(#resumeFaceGrad)"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />

            {/* Document Header Bar */}
            <rect x="175" y="60" width="150" height="3" rx="1.5" fill="#315C49" />
            <text x="175" y="75" fill="#171A18" fontFamily="Manrope, sans-serif" fontSize="11" fontWeight="800">
              ALEX MORGAN
            </text>
            <text x="175" y="85" fill="#52564F" fontFamily="DM Sans, sans-serif" fontSize="6.5" fontWeight="600">
              Staff AI &amp; Distributed Systems Architect
            </text>
            <line x1="175" y1="91" x2="325" y2="91" stroke="#E4E2D9" strokeWidth="1" />

            {/* Resume Body Blocks */}
            <text x="175" y="103" fill="#315C49" fontFamily="Manrope, sans-serif" fontSize="7" fontWeight="700">
              EXPERIENCE
            </text>
            <rect x="175" y="108" width="140" height="4" rx="2" fill="#52564F" opacity="0.3" />
            <rect x="175" y="115" width="130" height="4" rx="2" fill="#52564F" opacity="0.25" />
            <rect x="175" y="122" width="135" height="4" rx="2" fill="#52564F" opacity="0.25" />

            <text x="175" y="137" fill="#315C49" fontFamily="Manrope, sans-serif" fontSize="7" fontWeight="700">
              SKILLS &amp; ARCHITECTURE
            </text>
            <rect x="175" y="142" width="36" height="8" rx="4" fill="#315C49" opacity="0.15" />
            <rect x="215" y="142" width="32" height="8" rx="4" fill="#315C49" opacity="0.15" />
            <rect x="251" y="142" width="34" height="8" rx="4" fill="#315C49" opacity="0.15" />
            <rect x="289" y="142" width="36" height="8" rx="4" fill="#315C49" opacity="0.15" />

            <text x="175" y="162" fill="#315C49" fontFamily="Manrope, sans-serif" fontSize="7" fontWeight="700">
              SYSTEMS PROJECTS
            </text>
            <rect x="175" y="167" width="138" height="4" rx="2" fill="#52564F" opacity="0.3" />
            <rect x="175" y="174" width="128" height="4" rx="2" fill="#52564F" opacity="0.25" />
            <rect x="175" y="181" width="134" height="4" rx="2" fill="#52564F" opacity="0.25" />

            <text x="175" y="196" fill="#315C49" fontFamily="Manrope, sans-serif" fontSize="7" fontWeight="700">
              EDUCATION &amp; HONORS
            </text>
            <rect x="175" y="201" width="120" height="4" rx="2" fill="#52564F" opacity="0.3" />
            <rect x="175" y="208" width="105" height="4" rx="2" fill="#52564F" opacity="0.25" />

            {/* Document Watermark Seal */}
            <circle cx="312" cy="265" r="11" fill="#315C49" fillOpacity="0.1" stroke="#315C49" strokeWidth="0.8" />
            <text x="312" y="267" textAnchor="middle" fill="#315C49" fontFamily="JetBrains Mono, monospace" fontSize="6" fontWeight="700">
              ATS
            </text>
          </g>

          {/* 6. Animated Scanning Beam */}
          <g>
            <rect x="160" y="152" width="180" height="28" fill="url(#scanGlowGrad)" opacity="0.6" />
            <rect x="155" y="150" width="190" height="3" rx="1.5" fill="url(#scanBeamGrad)" filter="url(#limeGlow)" />
            <circle cx="160" cy="151.5" r="2.5" fill="#C7F36B" />
            <circle cx="340" cy="151.5" r="2.5" fill="#C7F36B" />
          </g>

          {/* 7. Floating 3D ATS Score Card (Top-Right) */}
          <g transform="translate(305, 75)" filter="url(#shadowGlow)">
            <rect x="0" y="0" width="145" height="95" rx="10" fill="url(#cardGrad)" stroke="#315C49" strokeWidth="1.2" />
            <rect x="10" y="10" width="80" height="14" rx="7" fill="#315C49" fillOpacity="0.35" />
            <text x="18" y="20" fill="#C7F36B" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700">
              ATS COMPATIBILITY
            </text>
            <text x="14" y="58" fill="#C7F36B" fontFamily="Manrope, sans-serif" fontSize="32" fontWeight="800">
              96
            </text>
            <text x="58" y="52" fill="#A8B5A0" fontFamily="DM Sans, sans-serif" fontSize="12" fontWeight="600">
              / 100
            </text>
            <text x="14" y="72" fill="#F7F6F1" fontFamily="DM Sans, sans-serif" fontSize="8" fontWeight="600">
              Parser Status: 100% Pass
            </text>
            <rect x="14" y="78" width="117" height="4" rx="2" fill="#315C49" />
            <rect x="14" y="78" width="112" height="4" rx="2" fill="#C7F36B" />
          </g>

          {/* 8. Floating Skill Badges */}
          {/* Badge 1: Top-Left */}
          <g transform="translate(45, 100)" filter="url(#shadowGlow)">
            <rect x="0" y="0" width="125" height="32" rx="16" fill="url(#cardGrad)" stroke="#315C49" strokeWidth="1" />
            <circle cx="16" cy="16" r="4.5" fill="#C7F36B" />
            <text x="26" y="15" fill="#F7F6F1" fontFamily="Manrope, sans-serif" fontSize="8" fontWeight="700">
              Python / AI Core
            </text>
            <text x="26" y="24" fill="#C7F36B" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="600">
              Exact Match · 100%
            </text>
          </g>

          {/* Badge 2: Mid-Left */}
          <g transform="translate(55, 205)" filter="url(#shadowGlow)">
            <rect x="0" y="0" width="120" height="32" rx="16" fill="url(#cardGrad)" stroke="#315C49" strokeWidth="1" />
            <circle cx="16" cy="16" r="4.5" fill="#A8B5A0" />
            <text x="26" y="15" fill="#F7F6F1" fontFamily="Manrope, sans-serif" fontSize="8" fontWeight="700">
              Cloud Architecture
            </text>
            <text x="26" y="24" fill="#A8B5A0" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="600">
              Verified · 96%
            </text>
          </g>

          {/* Badge 3: Bottom-Right */}
          <g transform="translate(320, 220)" filter="url(#shadowGlow)">
            <rect x="0" y="0" width="125" height="32" rx="16" fill="url(#cardGrad)" stroke="#315C49" strokeWidth="1" />
            <circle cx="16" cy="16" r="4.5" fill="#C7F36B" />
            <text x="26" y="15" fill="#F7F6F1" fontFamily="Manrope, sans-serif" fontSize="8" fontWeight="700">
              Standard Headings
            </text>
            <text x="26" y="24" fill="#C7F36B" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="600">
              Deterministic Valid
            </text>
          </g>
        </svg>
      </div>

      {/* Footer Specification Bar */}
      <div className="flex flex-wrap items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-[#A8B5A0]">
        <span>Resume Intelligence Ecosystem · 3D Rig</span>
        <span className="flex items-center gap-1.5 text-[#C7F36B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C7F36B]" />
          PBR Render Engine
        </span>
      </div>
    </div>
  );
}
