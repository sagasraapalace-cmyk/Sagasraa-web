"use client";

import React from "react";
import Link from "next/link";
import { BedDouble, MessageCircle, Sparkles } from "lucide-react";

interface MobileQuickActionBarProps {
  whatsappUrl?: string | null;
}

/**
 * Compact sticky bottom action bar for mobile visitors so room, banquet,
 * and WhatsApp concierge enquiries are always one tap away.
 */
export function MobileQuickActionBar({ whatsappUrl }: MobileQuickActionBarProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-300/70 bg-[#F9F6F0]/95 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-14px_rgba(24,22,21,0.16)] backdrop-blur-md md:hidden"
      role="region"
      aria-label="Quick enquiry actions"
    >
      <div className="mx-auto flex max-w-md items-center gap-2">
        <Link
          href="/rooms#enquiry"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#181615] bg-[#181615] px-3 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#F9F6F0] transition-colors hover:bg-[#2a2624]"
        >
          <BedDouble className="h-3.5 w-3.5 shrink-0 text-[#E8C97A]" strokeWidth={1.35} aria-hidden="true" />
          <span>Rooms</span>
        </Link>
        <Link
          href="/banquet#enquiry"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#C5A049]/80 bg-[#F4EFE4] px-3 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#181615] transition-colors hover:border-[#181615]"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#A68232]" strokeWidth={1.35} aria-hidden="true" />
          <span>Banquet</span>
        </Link>
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Sagasraa Concierge on WhatsApp"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#C5A049]/60 bg-[#181615] px-3 text-[#E6C988] transition-colors hover:bg-[#2a2624]"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}
