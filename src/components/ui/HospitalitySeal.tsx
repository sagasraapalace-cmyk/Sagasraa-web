import React from "react";
import clsx from "clsx";

interface HospitalitySealProps {
  className?: string;
}

/**
 * Circular Maison Sagasraa architectural seal with slowly rotating text ring.
 */
export function HospitalitySeal({ className }: HospitalitySealProps) {
  return (
    <div
      className={clsx(
        "pointer-events-none select-none flex h-24 w-24 items-center justify-center rounded-full border border-[#C5A049]/40 bg-[#F9F6F0]/90 backdrop-blur-md shadow-[0_12px_30px_-10px_rgba(24,22,21,0.22)]",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="seal-spin h-full w-full p-1">
        <defs>
          <path
            id="sagasraa-seal-circle"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text
          fill="#8A6E2F"
          fontSize="7.4"
          fontWeight="500"
          letterSpacing="2.8"
          className="font-sans uppercase"
        >
          <textPath href="#sagasraa-seal-circle" startOffset="0%">
            MAISON SAGASRAA • STAY &amp; BANQUET •
          </textPath>
        </text>
      </svg>
      <span className="absolute h-2 w-2 rotate-45 bg-[#C5A049]" />
    </div>
  );
}
