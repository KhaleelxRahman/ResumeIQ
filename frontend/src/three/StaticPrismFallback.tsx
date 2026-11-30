export function StaticPrismFallback() {
  return (
    <div
      className="relative flex h-full min-h-[380px] w-full flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#EBF4FD] via-[#FFFFFF] to-[#F3ECFC] p-4 sm:p-6 lg:min-h-[480px] text-[#30384A]"
      aria-label="Resume Intelligence Ecosystem Editorial Preview"
    >
      <div className="flex items-center justify-between border-b border-[#DCE5F2] pb-3 text-[11px]">
        <span className="font-semibold tracking-tight text-[#30384A]">
          Resume Intelligence Preview
        </span>
        <span className="font-mono-tabular text-[#5342C7]">
          Sample Illustrative View
        </span>
      </div>

      <div className="relative my-auto flex items-center justify-center py-2 sm:py-4">
        <svg
          className="h-64 w-full max-w-[440px] sm:h-80"
          viewBox="0 0 500 400"
          role="img"
          aria-label="Layered resume document with refractive prism, interconnected skill nodes, and sample ATS profile"
        >
          <defs>
            <linearGradient id="studioPedestal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#DCEBFA" />
              <stop offset="50%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E9E1FA" />
            </linearGradient>
            <linearGradient id="prismFace" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E9E1FA" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#DCEBFA" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FAD9C8" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id="beamRibbon" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7EB2E8" stopOpacity="0" />
              <stop offset="35%" stopColor="#F2A486" stopOpacity="0.85" />
              <stop offset="65%" stopColor="#A78BFA" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#7EB2E8" stopOpacity="0" />
            </linearGradient>
            <filter id="softPaperShadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#30384A" floodOpacity="0.12" />
            </filter>
          </defs>

          {/* Pedestal */}
          <ellipse cx="250" cy="354" rx="176" ry="20" fill="#DCEBFA" opacity="0.5" />
          <ellipse cx="250" cy="346" rx="160" ry="16" fill="url(#studioPedestal)" stroke="#C5D2E3" strokeWidth="1.2" />
          <ellipse cx="250" cy="343" rx="116" ry="11" fill="none" stroke="#A78BFA" strokeWidth="0.9" strokeDasharray="5 4" opacity="0.7" />

          {/* Orbital Gyroscope Rings */}
          <ellipse
            cx="250"
            cy="185"
            rx="200"
            ry="70"
            fill="none"
            stroke="#8CBCEB"
            strokeWidth="1.2"
            transform="rotate(-14 250 185)"
            opacity="0.75"
          />
          <ellipse
            cx="250"
            cy="188"
            rx="178"
            ry="58"
            fill="none"
            stroke="#C4B5FD"
            strokeWidth="1.1"
            transform="rotate(17 250 188)"
            opacity="0.7"
          />

          {/* Connecting Skill Lines */}
          <g stroke="#9BB4D8" strokeWidth="1" opacity="0.6">
            <line x1="250" y1="170" x2="96" y2="112" />
            <line x1="250" y1="170" x2="404" y2="122" />
            <line x1="250" y1="190" x2="88" y2="225" />
            <line x1="250" y1="210" x2="408" y2="238" />
          </g>

          {/* Layered Paper Sheets */}
          <g transform="rotate(4 250 190)">
            <rect x="166" y="58" width="170" height="240" rx="8" fill="#DCEBFA" stroke="#C5D2E3" strokeWidth="1" />
          </g>
          <g transform="rotate(-3.5 250 190)">
            <rect x="160" y="54" width="170" height="240" rx="8" fill="#E9E1FA" stroke="#D1C4F6" strokeWidth="1" />
          </g>

          {/* Main Porcelain Paper */}
          <g filter="url(#softPaperShadow)">
            <rect x="165" y="48" width="170" height="240" rx="8" fill="#FFFFFF" stroke="#D4DFEE" strokeWidth="1.4" />
            <rect x="176" y="58" width="102" height="3.5" rx="1.75" fill="#7EB2E8" />
            <rect x="282" y="58" width="42" height="3.5" rx="1.75" fill="#F2A486" />
            <text x="176" y="75" fill="#30384A" fontFamily="Manrope, sans-serif" fontSize="11" fontWeight="700">
              ANANYA SHARMA
            </text>
            <text x="176" y="85" fill="#535D73" fontFamily="DM Sans, sans-serif" fontSize="6.5" fontWeight="600">
              AI &amp; Data Systems Graduate
            </text>
            <line x1="176" y1="91" x2="324" y2="91" stroke="#E2E9F2" strokeWidth="1" />

            <text x="176" y="104" fill="#5342C7" fontFamily="Manrope, sans-serif" fontSize="7" fontWeight="700">
              EXPERIENCE &amp; PROJECTS
            </text>
            <rect x="176" y="109" width="138" height="4" rx="2" fill="#30384A" opacity="0.22" />
            <rect x="176" y="116" width="124" height="4" rx="2" fill="#30384A" opacity="0.16" />
            <rect x="176" y="123" width="132" height="4" rx="2" fill="#30384A" opacity="0.16" />

            <text x="176" y="139" fill="#5342C7" fontFamily="Manrope, sans-serif" fontSize="7" fontWeight="700">
              TECHNICAL SKILLS
            </text>
            <rect x="176" y="144" width="34" height="9" rx="3" fill="#EBF4FD" stroke="#B9D6F2" strokeWidth="0.6" />
            <rect x="214" y="144" width="32" height="9" rx="3" fill="#F3EEFC" stroke="#D4C5F9" strokeWidth="0.6" />
            <rect x="250" y="144" width="34" height="9" rx="3" fill="#FDF1EA" stroke="#F5C4AD" strokeWidth="0.6" />
            <rect x="288" y="144" width="34" height="9" rx="3" fill="#EBF4FD" stroke="#B9D6F2" strokeWidth="0.6" />

            <text x="176" y="168" fill="#5342C7" fontFamily="Manrope, sans-serif" fontSize="7" fontWeight="700">
              EDUCATION
            </text>
            <rect x="176" y="173" width="126" height="4" rx="2" fill="#30384A" opacity="0.22" />
            <rect x="176" y="180" width="104" height="4" rx="2" fill="#30384A" opacity="0.16" />

            <rect x="176" y="205" width="148" height="48" rx="6" fill="#F7FAFD" stroke="#E2E9F2" strokeWidth="0.8" />
            <rect x="184" y="216" width="128" height="4" rx="2" fill="#7EB2E8" />
            <rect x="184" y="227" width="118" height="4" rx="2" fill="#A78BFA" />
            <rect x="184" y="238" width="108" height="4" rx="2" fill="#F2A486" />
          </g>

          {/* Translucent Refractive Prism */}
          <g transform="translate(152, 86)" filter="url(#softPaperShadow)">
            <polygon points="0,-24 21,0 0,24 -21,0" fill="url(#prismFace)" stroke="#7B68EE" strokeWidth="1.2" />
            <line x1="0" y1="-24" x2="0" y2="24" stroke="#FFFFFF" strokeWidth="1" opacity="0.8" />
            <line x1="-21" y1="0" x2="21" y2="0" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.6" />
          </g>

          {/* Scanning Ribbon */}
          <rect x="155" y="150" width="190" height="3" rx="1.5" fill="url(#beamRibbon)" />

          {/* Floating Score Card */}
          <g transform="translate(306, 76)" filter="url(#softPaperShadow)">
            <rect x="0" y="0" width="144" height="94" rx="10" fill="#FFFFFF" stroke="#C5D2E3" strokeWidth="1.2" />
            <text x="12" y="22" fill="#275A8C" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700">
              QUALITY &amp; ATS
            </text>
            <text x="12" y="55" fill="#30384A" fontFamily="Manrope, sans-serif" fontSize="29" fontWeight="800">
              94
            </text>
            <text x="52" y="50" fill="#647089" fontFamily="Manrope, sans-serif" fontSize="11" fontWeight="600">
              / 100
            </text>
            <text x="12" y="70" fill="#5342C7" fontFamily="DM Sans, sans-serif" fontSize="7.5" fontWeight="600">
              Sample Illustrative Metric
            </text>
            <rect x="12" y="78" width="120" height="4" rx="2" fill="#E2E9F2" />
            <rect x="12" y="78" width="110" height="4" rx="2" fill="#7EB2E8" />
          </g>

          {/* Skill Node Cards */}
          <g transform="translate(38, 100)" filter="url(#softPaperShadow)">
            <rect x="0" y="0" width="120" height="34" rx="8" fill="#FFFFFF" stroke="#C5D2E3" strokeWidth="1" />
            <circle cx="15" cy="17" r="4.5" fill="#7EB2E8" />
            <text x="25" y="15" fill="#30384A" fontFamily="Manrope, sans-serif" fontSize="8" fontWeight="700">
              Python &amp; NLP
            </text>
            <text x="25" y="25" fill="#5342C7" fontFamily="JetBrains Mono, monospace" fontSize="6.5" fontWeight="600">
              Verified Evidence
            </text>
          </g>

          <g transform="translate(38, 206)" filter="url(#softPaperShadow)">
            <rect x="0" y="0" width="120" height="34" rx="8" fill="#FFFFFF" stroke="#C5D2E3" strokeWidth="1" />
            <circle cx="15" cy="17" r="4.5" fill="#F2A486" />
            <text x="25" y="15" fill="#30384A" fontFamily="Manrope, sans-serif" fontSize="8" fontWeight="700">
              Role Alignment
            </text>
            <text x="25" y="25" fill="#9E4322" fontFamily="JetBrains Mono, monospace" fontSize="6.5" fontWeight="600">
              Weighted Matrix
            </text>
          </g>

          <g transform="translate(324, 222)" filter="url(#softPaperShadow)">
            <rect x="0" y="0" width="126" height="34" rx="8" fill="#FFFFFF" stroke="#C5D2E3" strokeWidth="1" />
            <circle cx="15" cy="17" r="4.5" fill="#A78BFA" />
            <text x="25" y="15" fill="#30384A" fontFamily="Manrope, sans-serif" fontSize="8" fontWeight="700">
              ATS Headings
            </text>
            <text x="25" y="25" fill="#5342C7" fontFamily="JetBrains Mono, monospace" fontSize="6.5" fontWeight="600">
              Linear Hierarchy
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between border-t border-[#DCE5F2] pt-3 text-[11px] text-[#4D576E]">
        <span>Deterministic NLP &amp; ATS Preview</span>
        <span className="font-mono-tabular font-medium text-[#5342C7]">Accessible Editorial View</span>
      </div>
    </div>
  );
}
