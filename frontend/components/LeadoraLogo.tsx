"use client";

import Image from "next/image";

interface LeadoraLogoProps {
  compact?: boolean;
  showTagline?: boolean;
}

export function LeadoraLogo({
  compact = false,
  showTagline = true,
}: LeadoraLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5">
        <Image
          src="/leadora-icon.png"
          alt="Leadora"
          width={compact ? 26 : 32}
          height={compact ? 26 : 32}
          priority
          className="object-contain"
        />
      </div>

      <div className="min-w-0 leading-none">
        <span
          className={`block font-bold tracking-tight text-[#170B3B] dark:text-white ${
            compact ? "text-base" : "text-lg"
          }`}
        >
          Leadora
        </span>
        {showTagline && (
          <span className="mt-0.5 block truncate text-[10px] font-medium text-[#4A357A] dark:text-violet-300/80">
            Find Smarter. Connect Better.
          </span>
        )}
      </div>
    </div>
  );
}
