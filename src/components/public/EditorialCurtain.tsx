"use client";

import React, { useEffect, useState } from "react";
import clsx from "clsx";
import { BrandMark } from "@/components/ui/BrandMark";

/**
 * Brief (~850ms) editorial arrival curtain played once per browser session,
 * parting smoothly to unveil the Sagasraa homepage.
 */
export function EditorialCurtain({ brandName = "Sagasraa" }: { brandName?: string }) {
  const [phase, setPhase] = useState<"hidden" | "visible" | "exiting">("hidden");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    try {
      if (sessionStorage.getItem("sagasraa_curtain_seen") === "1") {
        return;
      }
      sessionStorage.setItem("sagasraa_curtain_seen", "1");
    } catch {
      // Ignore storage restrictions
    }

    setPhase("visible");
    const exitTimer = setTimeout(() => setPhase("exiting"), 650);
    const hideTimer = setTimeout(() => setPhase("hidden"), 1350);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      aria-hidden="true"
      className={clsx(
        "pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#F9F6F0] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
        phase === "exiting" ? "-translate-y-4 opacity-0" : "translate-y-0 opacity-100"
      )}
    >
      <div className="flex flex-col items-center gap-4">
        <BrandMark className="h-12 w-12" />
        <p className="font-display text-3xl font-semibold uppercase tracking-[0.26em] text-[#181615]">
          {brandName}
        </p>
        <hr className="gold-rule w-24" />
      </div>
    </div>
  );
}
