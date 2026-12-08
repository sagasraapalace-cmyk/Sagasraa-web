import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { HospitalitySeal } from "@/components/ui/HospitalitySeal";
import { Reveal } from "@/components/ui/Reveal";
import type { SectionContent } from "@/types/cms";
import type { MediaAsset } from "@/types/database";

interface EditorialIntroSectionProps {
  content: SectionContent;
  primaryMedia?: MediaAsset;
  secondaryMedia?: MediaAsset;
}

/**
 * Sticky Storytelling Split:
 * - Left column pins cleanly below the header while the right column glides past
 *   with tall architectural photography.
 */
export function EditorialIntroSection({
  content,
  primaryMedia,
  secondaryMedia,
}: EditorialIntroSectionProps) {
  return (
    <section className="section-padding bg-[#F9F6F0]">
      <div className="editorial-container">
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-6 lg:sticky lg:top-[116px] lg:col-span-5">
            <p className="eyebrow-luxury">The Property</p>
            <h2
              className="font-display font-medium leading-[1.06] tracking-[-0.02em] text-[#181615]"
              style={{ fontSize: "var(--h1)" }}
            >
              {content.heading ?? "Warm contemporary architecture for unhurried stays"}
            </h2>
            <hr className="gold-rule max-w-[140px]" aria-hidden="true" />
            {content.body && (
              <p className="prose-measure font-sans text-[18px] leading-[1.72] text-[#5C5549]">
                {content.body}
              </p>
            )}
            {content.primaryCtaLabel && (
              <div className="pt-2">
                <Link
                  href={content.primaryCtaHref ?? "/about"}
                  className="link-editorial group gap-2"
                >
                  <span>{content.primaryCtaLabel}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.15}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-12 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <figure className="relative flex flex-col space-y-3">
                <div className="relative flex items-start gap-4">
                  <div className="arch-frame frame-boiserie flex-1">
                    <PropertyImage
                      src={primaryMedia?.public_url ?? "/images/sagasraa/exterior-facade-front-night.jpg"}
                      alt={primaryMedia?.alt_text ?? "Front night view of the illuminated Sagasraa exterior facade and entrance"}
                      focalPoint={primaryMedia?.focal_point ?? "50% 45%"}
                      aspectClass="aspect-[3/4]"
                      className="arch-frame"
                    />
                  </div>
                  <span className="writing-vertical hidden pt-10 font-sans text-[10.5px] uppercase tracking-[0.26em] text-[#A68232] sm:inline-block">
                    Architecture · Night Entrance
                  </span>
                </div>
                <HospitalitySeal className="hidden sm:flex absolute -left-8 top-14 z-10" />
                {primaryMedia?.caption && (
                  <figcaption className="font-display italic text-sm tracking-wide text-[#595247]">
                    {primaryMedia.caption}
                  </figcaption>
                )}
              </figure>
            </Reveal>

            <Reveal delayMs={100}>
              <figure className="flex flex-col space-y-3">
                <div className="relative flex items-end gap-4">
                  <span className="writing-vertical hidden pb-6 font-sans text-[10.5px] uppercase tracking-[0.26em] text-[#A68232] sm:inline-block">
                    Crest &amp; Portico
                  </span>
                  <div className="flex-1 overflow-hidden border border-[#C5A049]/35 p-1.5">
                    <PropertyImage
                      src={secondaryMedia?.public_url ?? "/images/sagasraa/illuminated-signage-closeup.webp"}
                      alt={secondaryMedia?.alt_text ?? "Illuminated Sagasraa signage above the entrance"}
                      focalPoint={secondaryMedia?.focal_point ?? "50% 48%"}
                      aspectClass="aspect-[4/3]"
                      className="rounded-none"
                    />
                  </div>
                </div>
                {secondaryMedia?.caption && (
                  <figcaption className="font-display italic text-sm tracking-wide text-[#595247]">
                    {secondaryMedia.caption}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
