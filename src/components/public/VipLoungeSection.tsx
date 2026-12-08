import React from "react";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { Reveal } from "@/components/ui/Reveal";
import type { SectionContent } from "@/types/cms";
import type { MediaAsset } from "@/types/database";

interface VipLoungeSectionProps {
  content: SectionContent;
  primaryMedia?: MediaAsset;
  secondaryMedia?: MediaAsset;
}

/**
 * 7 / 5 Asymmetric Interior Diptych on alternating Cream (#F4EFE6) ground.
 */
export function VipLoungeSection({
  content,
  primaryMedia,
  secondaryMedia,
}: VipLoungeSectionProps) {
  return (
    <section className="section-padding border-y border-[rgba(26,25,23,0.08)] bg-[#F4EFE6]">
      <div className="editorial-container space-y-12">
        <Reveal className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="eyebrow-luxury">Private Spaces</p>
            <h2
              className="font-display font-normal leading-[1.06] tracking-[-0.02em] text-[#1A1917]"
              style={{ fontSize: "var(--h1)" }}
            >
              {content.heading ?? "VIP lounge and arrival details"}
            </h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="prose-measure font-sans text-[18px] leading-[1.72] text-[#5C5549]">
              {content.body ??
                "An intimate lounge seating corner finished in warm neutral tones and soft architectural lighting. Speak with our team regarding lounge arrangements when planning your visit or function."}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <figure className="space-y-3">
              <div className="relative">
                <div className="frame-boiserie rounded-none">
                  <PropertyImage
                    src={primaryMedia?.public_url ?? "/images/sagasraa/vip-lounge-seating.webp"}
                    alt={primaryMedia?.alt_text ?? "VIP lounge seating area at Sagasraa"}
                    focalPoint={primaryMedia?.focal_point ?? "50% 50%"}
                    aspectClass="aspect-[4/3] lg:aspect-auto lg:h-[460px]"
                    className="rounded-none"
                  />
                </div>
                {/* Asymmetric Circular Medallion Inset */}
                <div className="hidden sm:block absolute -bottom-6 -right-6 z-10 h-32 w-32 md:h-40 md:w-40 rounded-full border border-[#C5A049]/60 bg-[#F9F6F0] p-1.5 shadow-[0_18px_40px_-14px_rgba(24,22,21,0.3)]">
                  <PropertyImage
                    src="/images/sagasraa/wall-logo-detail.webp"
                    alt="Sagasraa interior wall emblem detail"
                    aspectClass="aspect-square"
                    className="rounded-full"
                  />
                </div>
              </div>
              <figcaption className="flex items-center justify-between border-t border-[rgba(24,22,21,0.1)] pt-3 text-sm text-[#595247]">
                <span className="font-display italic">{primaryMedia?.caption ?? "VIP lounge seating corner"}</span>
                <span className="font-sans text-[10.5px] uppercase tracking-[0.22em] text-[#A68232]">
                  I · Lounge
                </span>
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delayMs={140} className="lg:col-span-5">
            <figure className="space-y-3">
              <div className="arch-frame frame-boiserie">
                <PropertyImage
                  src={secondaryMedia?.public_url ?? "/images/sagasraa/banquet-doors-open.webp"}
                  alt={secondaryMedia?.alt_text ?? "Open timber entrance doors into the banquet hall"}
                  focalPoint={secondaryMedia?.focal_point ?? "50% 50%"}
                  aspectClass="aspect-[4/3] lg:aspect-auto lg:h-[460px]"
                  className="arch-frame"
                />
              </div>
              <figcaption className="flex items-center justify-between border-t border-[rgba(24,22,21,0.1)] pt-2.5 text-sm text-[#595247]">
                <span className="font-display italic">{secondaryMedia?.caption ?? "Timber banquet entrance"}</span>
                <span className="font-sans text-[10.5px] uppercase tracking-[0.22em] text-[#A68232]">
                  II · Arrival
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
