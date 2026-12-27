export function BrandLogo({ className = "size-10" }: { className?: string }) {
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-900 p-1.5 shadow-lg shadow-emerald-600/25 ring-1 ring-emerald-300/40 ${className}`}
    >
      <svg viewBox="0 0 40 40" fill="none" className="h-full w-full">
        {/* နောက်ခံ ရွှေရောင် တက်နေဝန်း (Golden Sun) */}
        <circle cx="27" cy="12" r="5.5" fill="url(#leyarSun)" />

        {/* လယ်ကွင်းစိမ်း လှိုင်းတွန့်များ (Rolling Green Fields) */}
        <path
          d="M4 27C10 22.5 17 23 23 26.5C27.5 29 32 28.5 36 26V32C36 33.6569 34.6569 35 33 35H7C5.34315 35 4 33.6569 4 32V27Z"
          fill="url(#leyarField)"
        />

        {/* အလယ် ပင်စည်နှင့် ရွှေစပါးနှံ (Golden Grain & Sprout) */}
        <path
          d="M19 31V11"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* ဘယ်ဘက် အရွက်နှင့် စပါးစေ့ */}
        <path
          d="M19 23C13.5 23 10 19.2 10 14C15.2 14 19 17.5 19 23Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
        {/* ညာဘက် အရွက်နု */}
        <path
          d="M19 18.5C24 18.5 27.5 15.2 27.5 10.5C22.8 10.5 19 13.8 19 18.5Z"
          fill="#FDE68A"
        />
        {/* ထိပ်ဖျား စပါးနှံ အစေ့လေးများ */}
        <circle cx="19" cy="8.5" r="2" fill="#FBBF24" />
        <circle cx="15.8" cy="11.2" r="1.5" fill="#FDE68A" />

        <defs>
          <linearGradient id="leyarSun" x1="22" y1="7" x2="32" y2="17" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FDE047" />
            <stop offset="1" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="leyarField" x1="4" y1="23" x2="36" y2="35" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A7F3D0" stopOpacity="0.45" />
            <stop offset="1" stopColor="#047857" stopOpacity="0.7" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
