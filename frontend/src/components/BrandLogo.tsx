export function BrandLogo({ className = "size-10" }: { className?: string }) {
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-950 p-1.5 shadow-lg shadow-emerald-600/30 ring-1 ring-emerald-300/40 ${className}`}
    >
      <svg viewBox="0 0 48 48" fill="none" className="h-full w-full">
        {/* Outer Gold & Emerald Hexagon Emblem */}
        <path
          d="M24 3.5L41.5 13.6V34.4L24 44.5L6.5 34.4V13.6L24 3.5Z"
          fill="url(#leyarBgGlow)"
          stroke="url(#leyarGoldGrad)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Inner Subtle Ring */}
        <path
          d="M24 7.5L38 15.6V32.4L24 40.5L10 32.4V15.6L24 7.5Z"
          stroke="#A7F3D0"
          strokeOpacity="0.25"
          strokeWidth="1"
        />

        {/* Bold Architectural "L" Monogram */}
        <path
          d="M15.5 15.5V31.5H24.5"
          stroke="#FFFFFF"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Golden Wheat Stalk (Right Side) */}
        <path
          d="M30 32V15.5"
          stroke="url(#leyarGoldGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Wheat Grains */}
        <ellipse
          cx="27.3"
          cy="18.2"
          rx="1.9"
          ry="3.1"
          transform="rotate(-32 27.3 18.2)"
          fill="#FEF08A"
        />
        <ellipse
          cx="32.7"
          cy="18.2"
          rx="1.9"
          ry="3.1"
          transform="rotate(32 32.7 18.2)"
          fill="#F59E0B"
        />
        <ellipse
          cx="27.3"
          cy="23.5"
          rx="1.9"
          ry="3.1"
          transform="rotate(-32 27.3 23.5)"
          fill="#FEF08A"
        />
        <ellipse
          cx="32.7"
          cy="23.5"
          rx="1.9"
          ry="3.1"
          transform="rotate(32 32.7 23.5)"
          fill="#F59E0B"
        />
        <circle cx="30" cy="13.2" r="2" fill="#FDE047" />

        <defs>
          <linearGradient id="leyarBgGlow" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#064E3B" stopOpacity="0.85" />
            <stop offset="1" stopColor="#022C22" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="leyarGoldGrad" x1="12" y1="5" x2="38" y2="43" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEF08A" />
            <stop offset="0.5" stopColor="#FACC15" />
            <stop offset="1" stopColor="#D97706" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
