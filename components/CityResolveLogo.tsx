import React from 'react';

interface CityResolveLogoProps {
  size?: number;
  dark?: boolean;
  showTagline?: boolean;
}

export default function CityResolveLogo({
  size = 38,
  dark = false,
  showTagline = false,
}: CityResolveLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-label="CityResolve logo"
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={dark ? '#1E293B' : '#0F172A'}
        />
        {/* Minimal city skyline */}
        <path
          d="M12 48V30h7v18M19 48V22h9v26M36 48V26h8v22M44 48V33h8v15"
          stroke={dark ? '#64748B' : '#475569'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Location pin + checkmark */}
        <path
          d="M32 10c-7.732 0-14 6.268-14 14 0 10.5 14 25 14 25s14-14.5 14-25c0-7.732-6.268-14-14-14z"
          fill="#0D9488"
        />
        <path
          d="M26 23.5l4.2 4.2 8.3-8.7"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`text-xl font-bold tracking-tight ${
            dark ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          City<span className="text-[#0D9488]">Resolve</span>
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-medium tracking-wide mt-0.5 ${
              dark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Your City. Your Voice. Real Change.
          </span>
        )}
      </div>
    </div>
  );
}
