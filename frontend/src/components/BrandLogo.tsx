export function BrandLogo({ className = "size-10" }: { className?: string }) {
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-1.5 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/70 ${className}`}
    >
      <svg viewBox="0 0 48 48" fill="none" className="h-full w-full">
        {/* Bright Gold Outer Ring */}
        <circle
          cx="24"
          cy="24"
          r="20"
          stroke="url(#brightGold)"
          strokeWidth="2.4"
          fill="#0F172A"
        />

        {/* Crisp White "L" */}
        <path
          d="M15 15V32H24.5"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Bright Gold Wheat Stalk */}
        <path
          d="M30.5 32.5V15"
          stroke="#FACC15"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <ellipse
          cx="27.5"
          cy="18"
          rx="2.1"
          ry="3.3"
          transform="rotate(-32 27.5 18)"
          fill="#FEF08A"
        />
        <ellipse
          cx="33.5"
          cy="18"
          rx="2.1"
          ry="3.3"
          transform="rotate(32 33.5 18)"
          fill="#FACC15"
        />
        <ellipse
          cx="27.5"
          cy="24"
          rx="2.1"
          ry="3.3"
          transform="rotate(-32 27.5 24)"
          fill="#FEF08A"
        />
        <ellipse
          cx="33.5"
          cy="24"
          rx="2.1"
          ry="3.3"
          transform="rotate(32 33.5 24)"
          fill="#FACC15"
        />
        <circle cx="30.5" cy="12.5" r="2.2" fill="#FEF08A" />

        <defs>
          <linearGradient id="brightGold" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEF08A" />
            <stop offset="0.5" stopColor="#FACC15" />
            <stop offset="1" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
