import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SectionContent } from "@/types/cms";
import type { MediaAsset } from "@/types/database";

interface HeroSectionProps {
  content: SectionContent;
  media?: MediaAsset;
}

/**
 * Atmospheric Full-Bleed Architectural Hero:
 * - Full-bleed night facade with layered warm-walnut scrim for legible luxury typography.
 * - Cormorant Garamond display headline with luminous italic white-gold emphasis ("celebrate").
 * - Gold primary pill CTA + frosted glass secondary CTA.
 * - Architectural highlights bar anchored along the lower edge.
 */
export function HeroSection({ content, media }: HeroSectionProps) {
  const imageSrc = media?.public_url ?? "/images/sagasraa/exterior-facade-night-2.webp";
  const imageAlt =
    media?.alt_text ??
    "Illuminated exterior facade of Sagasraa at night showing warm architectural lighting and entrance signage";
  const focalPoint = media?.focal_point ?? "50% 42%";

  const heading = content.heading ?? "A place to gather, celebrate and stay";
  const highlightWord = "celebrate";
  const hasHighlight = heading.toLowerCase().includes(highlightWord);

  let beforeHighlight = heading;
  let matchedWord = "";
  let afterHighlight = "";

  if (hasHighlight) {
    const idx = heading.toLowerCase().indexOf(highlightWord);
    beforeHighlight = heading.slice(0, idx);
    matchedWord = heading.slice(idx, idx + highlightWord.length);
    afterHighlight = heading.slice(idx + highlightWord.length);
  }

  return (
    <section className="relative flex min-h-[82svh] flex-col justify-between overflow-hidden bg-[#161412] text-[#FDFBF7]">
      {/* Full-bleed background photograph */}
      <div className="absolute inset-0">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: focalPoint }}
          className="hero-ken-burns object-cover"
        />
        {/* Layered luxury scrim for contrast & depth */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(108deg, rgba(20,18,16,0.92) 0%, rgba(20,18,16,0.72) 48%, rgba(20,18,16,0.34) 100%)",
          }}
          aria-hidden="true"
        />
        {/* Subtle bottom vignette */}
        <div
          className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#161412] via-[#161412]/55 to-transparent"
          aria-hidden="true"
        />
        {/* Warm ambient gold glow */}
        <div
          className="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, #E8C97A 0%, transparent 70%)" }}
          aria-hidden="true"
        />
      </div>

      {/* Main editorial hero content */}
      <div className="editorial-container relative z-10 flex flex-1 items-center py-14 sm:py-20 md:py-28">
        <div className="hero-reveal max-w-3xl space-y-6 sm:space-y-8">
          <p className="inline-flex items-center gap-3 font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-[#E7CA7E]">
            <span className="inline-block h-[1px] w-7 bg-[#E7CA7E]" aria-hidden="true" />
            Maison Sagasraa &bull; Stay &amp; Banquet
          </p>

          <h1
            className="font-display font-normal leading-[1.06] tracking-[-0.015em] text-[#FDFBF7]"
            style={{ fontSize: "clamp(2.35rem, 7vw, 6.25rem)" }}
          >
            {hasHighlight ? (
              <>
                {beforeHighlight}
                <em className="gold-text italic font-normal">{matchedWord}</em>
                {afterHighlight}
              </>
            ) : (
              heading
            )}
          </h1>

          {content.subheading && (
            <p className="max-w-xl font-sans text-[18px] leading-[1.72] text-[#F7F3EA]/85 md:text-[19px]">
              {content.subheading}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={content.primaryCtaHref ?? "/banquet"}
              className="btn-gold group"
            >
              <span>{content.primaryCtaLabel ?? "Explore the banquet hall"}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.15}
                aria-hidden="true"
              />
            </Link>
            <Link
              href={content.secondaryCtaHref ?? "/rooms"}
              className="btn-glass"
            >
              {content.secondaryCtaLabel ?? "Enquire about rooms"}
            </Link>
          </div>
        </div>
      </div>

      {/* Liquid Glass Architectural Highlights Strip */}
      <div className="liquid-glass-dark relative z-10 border-x-0 border-b-0">
        <div className="editorial-container grid grid-cols-1 divide-y divide-[#F7F3EA]/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { label: "Accommodation", value: "10 Private Rooms" },
            { label: "Celebrations", value: "Grand Banquet Hall" },
            { label: "Concierge", value: "Direct WhatsApp Concierge" },
          ].map((item) => (
            <div key={item.label} className="px-0 py-4 sm:px-6 sm:py-5 sm:first:pl-0">
              <p className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-[#E8C97A]/85">
                {item.label}
              </p>
              <p className="mt-1 font-display text-xl text-[#FDFBF7] md:text-2xl">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
