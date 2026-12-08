"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import clsx from "clsx";

interface FloatingConciergeProps {
  whatsappUrl: string | null;
}

/**
 * Sleek frosted glass concierge pill in the lower-right corner that appears
 * smoothly after scrolling past the hero.
 */
export function FloatingConcierge({ whatsappUrl }: FloatingConciergeProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const content = (
    <>
      <Bell className="h-4 w-4 text-[#E6C988]" strokeWidth={1.15} aria-hidden="true" />
      <span className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-stone-50">
        Concierge
      </span>
    </>
  );

  const sharedClass = clsx(
    "liquid-glass-dark fixed bottom-20 right-4 z-40 inline-flex items-center gap-2.5 rounded-full px-5 py-3 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#E6C988]/55 md:bottom-6 md:right-6",
    visible
      ? "pointer-events-auto translate-y-0 opacity-100"
      : "pointer-events-none translate-y-4 opacity-0"
  );

  if (whatsappUrl) {
    return (
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sagasraa Concierge on WhatsApp"
        className={sharedClass}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href="/rooms#enquiry"
      aria-label="Enquire with Sagasraa Concierge"
      className={sharedClass}
    >
      {content}
    </Link>
  );
}
