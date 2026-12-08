import React from "react";
import { Reveal } from "@/components/ui/Reveal";
import { ChampagneMotesClient } from "@/components/public/ChampagneMotesClient";
import type { MediaAsset } from "@/types/database";

interface AtmosphericInterludeProps {
  media?: MediaAsset;
}

/**
 * Full-bleed atmospheric architectural interlude with a centered
 * Liquid Glass editorial manifesto.
 */
export function AtmosphericInterlude({ media }: AtmosphericInterludeProps) {
  const imageSrc =
    media?.public_url ?? "/images/sagasraa/banquet-doors-closed.webp";
  const imageAlt =
    media?.alt_text ??
    "Closed double timber entrance doors inside Sagasraa framed by warm lighting";

  return (
    <section className="relative flex min-h-[62vh] items-center justify-center overflow-hidden bg-[#181615] py-24 md:py-32">
      <img
        src={imageSrc}
        alt={imageAlt}
        loading="lazy"
        style={{ objectPosition: media?.focal_point ?? "50% 50%" }}
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#181615]/55 via-[#181615]/35 to-[#181615]/60"
        aria-hidden="true"
      />
      <ChampagneMotesClient />

      <div className="editorial-container relative z-10 flex justify-center">
        <Reveal className="w-full max-w-2xl">
          <div className="liquid-glass-dark rounded-[4px] px-8 py-12 text-center md:px-14 md:py-16">
            <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-[#E6C988]">
              L&rsquo;Art de Recevoir
            </p>
            <blockquote className="mt-5 font-display italic text-2xl font-normal leading-[1.35] text-[#F9F6F0] md:text-4xl">
              &ldquo;An intimate address composed for unhurried stays and cherished family gatherings.&rdquo;
            </blockquote>
            <hr className="gold-rule mx-auto mt-7 max-w-[120px]" aria-hidden="true" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
