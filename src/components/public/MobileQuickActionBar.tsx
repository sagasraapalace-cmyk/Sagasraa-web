"use client";

import React from "react";
import Link from "next/link";
import { BedDouble, Sparkles } from "lucide-react";

/**
 * Compact sticky bottom action bar for mobile visitors so room and banquet
 * enquiries are always one tap away without scrolling back to the top.
 */
export function MobileQuickActionBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-300/70 bg-[#F9F6F0]/95 px-3 py-2.5 shadow-[0_-10px_30px_-14px_rgba(24,22,21,0.16)] backdrop-blur-md md:hidden"
      role="region"
      aria-label="Quick enquiry actions"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <Link
          href="/rooms#enquiry"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#181615] bg-[#181615] px-3 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#F9F6F0] transition-colors hover:bg-[#2a2624]"
        >
          <BedDouble className="h-3.5 w-3.5 text-[#E8C97A]" strokeWidth={1.35} aria-hidden="true" />
          <span>Check Rooms</span>
        </Link>
        <Link
          href="/banquet#enquiry"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#C5A049]/80 bg-[#F4EFE4] px-3 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#181615] transition-colors hover:border-[#181615]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#A68232]" strokeWidth={1.35} aria-hidden="true" />
          <span>Banquet Hall</span>
        </Link>
      </div>
    </div>
  );
}
