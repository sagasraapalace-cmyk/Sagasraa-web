import React from "react";
import clsx from "clsx";

interface BrandMarkProps {
  className?: string;
}

/**
 * Geometric Lotus Crest inspired by the illuminated facade emblem at Sagasraa,
 * rendered in a warm brushed-champagne gradient (#C5A059 to #E6C988).
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={clsx("h-8 w-8 shrink-0", className)}
    >
      <defs>
        <linearGradient id="sagasraa-gold" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C5A059" />
          <stop offset="50%" stopColor="#E6C988" />
          <stop offset="100%" stopColor="#C5A059" />
        </linearGradient>
      </defs>
      {/* Outer delicate diamond halo */}
      <path
        d="M18 2.5L33.5 18L18 33.5L2.5 18L18 2.5Z"
        stroke="url(#sagasraa-gold)"
        strokeWidth="1"
        strokeOpacity="0.5"
      />
      {/* Center lotus petal */}
      <path
        d="M18 7.5C15.5 12 15.5 17.5 18 23C20.5 17.5 20.5 12 18 7.5Z"
        stroke="url(#sagasraa-gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Left & right lotus petals */}
      <path
        d="M18 23C13.5 21 10.5 17 10 12C13.5 13.5 16 17 18 23Z"
        stroke="url(#sagasraa-gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M18 23C22.5 21 25.5 17 26 12C22.5 13.5 20 17 18 23Z"
        stroke="url(#sagasraa-gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Base horizon */}
      <path
        d="M10.5 25.5H25.5"
        stroke="url(#sagasraa-gold)"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
}
