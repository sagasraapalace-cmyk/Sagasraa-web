import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { Reveal } from "@/components/ui/Reveal";
import type { SectionContent } from "@/types/cms";
import type { MediaAsset } from "@/types/database";

interface RoomsPreviewSectionProps {
  content: SectionContent;
  primaryMedia?: MediaAsset;
  totalGuestRooms: number;
}

/**
 * 5 / 7 Asymmetric Spread featuring the single white-gold display numeral (10),
 * an overlapping architectural inset, and a hairline-divided Stay Ledger.
 */
export function RoomsPreviewSection({
  content,
  primaryMedia,
  totalGuestRooms,
}: RoomsPreviewSectionProps) {
  return (
    <section className="section-padding bg-[#F9F6F0]">
      <div className="editorial-container">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="space-y-4">
              <figure className="space-y-3">
                <div className="relative flex items-start gap-3">
                  <span className="writing-vertical hidden pt-16 font-sans text-[10.5px] uppercase tracking-[0.26em] text-[#A68232] sm:inline-block">
                    N° 01 — Private Wing
                  </span>
                  <div className="relative flex-1">
                    <div className="arch-frame frame-boiserie">
                      <PropertyImage
                        src={primaryMedia?.public_url ?? "/images/sagasraa/guest-rooms-corridor.webp"}
                        alt={
                          primaryMedia?.alt_text ??
                          "Warmly lit interior corridor leading to the guest rooms at Sagasraa"
                        }
                        focalPoint={primaryMedia?.focal_point ?? "50% 50%"}
                        aspectClass="aspect-[3/4]"
                        className="arch-frame"
                      />
                    </div>

                    {/* Overlapping Circular Medallion Inset */}
                    <div className="hidden sm:block absolute -bottom-6 -right-6 z-10 h-32 w-32 md:h-36 md:w-36 rounded-full border border-[#C5A049]/60 bg-[#F9F6F0] p-1.5 shadow-[0_20px_45px_-14px_rgba(24,22,21,0.3)]">
                      <PropertyImage
                        src="/images/sagasraa/vip-lounge-seating.webp"
                        alt="Warmly lit guest lounge seating at Sagasraa"
                        aspectClass="aspect-square"
                        className="rounded-full"
                      />
                    </div>
                  </div>
                </div>
                <figcaption className="pt-2 font-display italic text-sm leading-relaxed text-[#595247]">
                  {content.caption ??
                    "Guest-room corridor (circulation context only). Bedroom interior photographs will be added once supplied by the property."}
                </figcaption>
              </figure>

              {/* Compact 2-tile Bento Fact Strip */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl border border-stone-300/70 bg-[#F4EFE4]/80 p-4">
                  <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-[#A68232]">
                    Room Count
                  </p>
                  <p className="mt-1 font-display text-2xl text-[#181615]">
                    {totalGuestRooms} Quiet Rooms
                  </p>
                </div>
                <div className="rounded-xl border border-stone-300/70 bg-[#F4EFE4]/80 p-4">
                  <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-[#A68232]">
                    Reservations
                  </p>
                  <p className="mt-1 font-display text-2xl text-[#181615]">
                    Direct WhatsApp
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={120} className="space-y-7 lg:col-span-6 lg:col-start-7">
            <p className="eyebrow-luxury">Accommodation</p>

            <div className="flex items-baseline gap-5 border-b border-stone-300/60 pb-6">
              <p
                className="gold-text font-display text-7xl font-normal leading-none sm:text-8xl tabular-figures"
                aria-hidden="true"
              >
                {totalGuestRooms}
              </p>
              <span className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#595247]">
                Private Guest Rooms
              </span>
            </div>

            <h2
              className="font-display font-normal leading-[1.06] tracking-[-0.015em] text-[#181615]"
              style={{ fontSize: "var(--h1)" }}
            >
              {content.heading ?? `${totalGuestRooms} guest rooms for quiet stays`}
            </h2>

            <p className="prose-measure font-sans text-[18px] leading-[1.72] text-[#5C5549]">
              {content.body ??
                `Sagasraa offers ${totalGuestRooms} guest rooms suited for family visitors, event guests, and overnight stays. Send your preferred dates and room count via WhatsApp and our team will confirm current availability and applicable rates directly.`}
            </p>

            {/* Hairline-Divided Stay Ledger */}
            <div className="border-y border-stone-300/60 divide-y divide-stone-300/60">
              {[
                {
                  index: "01 · Inventory",
                  detail: `${totalGuestRooms} private guest rooms`,
                },
                {
                  index: "02 · Occasions",
                  detail: "Family visitors, event guests & overnight stays",
                },
                {
                  index: "03 · Concierge",
                  detail: "Direct WhatsApp availability & tariff confirmation",
                },
              ].map((item) => (
                <div
                  key={item.index}
                  className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#A68232] sm:col-span-4">
                    {item.index}
                  </p>
                  <p className="font-display text-lg text-[#181615] sm:col-span-8">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                href={content.primaryCtaHref ?? "/rooms"}
                className="btn-luxury group"
              >
                <span>{content.primaryCtaLabel ?? "Enquire about rooms"}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.15}
                  aria-hidden="true"
                />
              </Link>
              <Link href="/rooms#enquiry" className="link-editorial">
                Send WhatsApp enquiry
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
