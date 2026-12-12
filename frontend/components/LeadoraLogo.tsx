"use client";

interface LeadoraLogoProps {
  compact?: boolean;
  showTagline?: boolean;
}

export function LeadoraLogo({
  compact = false,
  showTagline = true,
}: LeadoraLogoProps) {
  const size = compact ? 28 : 34;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="leadoraBrand"
            x1="8"
            y1="56"
            x2="54"
            y2="10"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#2E1065" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
        <path
          d="M10 14C10 9.58172 13.5817 6 18 6H22V34C22 41.732 15.732 48 8 48V14H10Z"
          fill="url(#leadoraBrand)"
        />
        <path
          d="M8 52C14 40 28 34 44 34H54C50 48 36 56 18 56H8V52Z"
          fill="url(#leadoraBrand)"
        />
        <path
          d="M24 38C32 35 39 29 44 21L38 19L53 11L51 27L47 23C41 32 33 38 24 41V38Z"
          fill="url(#leadoraBrand)"
        />
      </svg>

      <div className="min-w-0 leading-none">
        <span
          className={`block font-bold tracking-tight text-[#2E1065] dark:text-[#F5F3FF] ${
            compact ? "text-base" : "text-lg"
          }`}
        >
          Leadora
        </span>
        {showTagline && (
          <span className="mt-0.5 block truncate text-[10px] font-medium text-[#7C3AED] dark:text-[#A78BFA]">
            Find Smarter. Connect Better.
          </span>
        )}
      </div>
    </div>
  );
}
