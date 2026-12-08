import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings, getEnquirySettings } from "@/lib/data/site";
import { getBanquetSettings } from "@/lib/data/banquet";
import { getPublishedMediaAssets } from "@/lib/data/media";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { BanquetEnquiryForm } from "@/components/public/BanquetEnquiryForm";
import { EditorialFaq } from "@/components/public/EditorialFaq";
import { GoldSilkWaveClient } from "@/components/public/GoldSilkWaveClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Banquet Hall",
  description:
    "Explore the Sagasraa main banquet hall photographs and send your event enquiry directly on WhatsApp.",
};

export default async function BanquetPage() {
  const [settings, enquirySettings, banquet, assets] = await Promise.all([
    getSiteSettings(),
    getEnquirySettings(),
    getBanquetSettings(),
    getPublishedMediaAssets(),
  ]);

  const bySlug = new Map(assets.map((a) => [a.slug, a]));
  const leadPhoto =
    assets.find((a) => a.id === banquet.lead_media_id) ??
    bySlug.get("banquet-hall-wide-stage");

  const galleryOrder = [
    "banquet-hall-stage-front",
    "banquet-hall-seating-center",
    "banquet-hall-seating-diagonal",
    "banquet-hall-side-niches",
    "banquet-hall-side-alcove",
    "banquet-doors-open",
    "banquet-doors-closed",
    "vip-lounge-seating",
  ];

  const hallPhotos = galleryOrder
    .map((slug) => bySlug.get(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const targetWhatsApp =
    settings.event_whatsapp_number || settings.whatsapp_number;

  return (
    <div className="bg-[#F7F3EA]">
      {/* Top Editorial Header */}
      <section className="section-padding bg-ivory">
        <div className="editorial-container space-y-10">
          <nav aria-label="Breadcrumb" className="text-xs text-taupe">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-charcoal">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-charcoal font-medium">Banquet Hall</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <p className="eyebrow-luxury">Celebrations &amp; Gatherings</p>
              <h1 className="font-display text-[44px] font-medium leading-[1.06] text-charcoal sm:text-[58px]">
                {banquet.title}
              </h1>
              <hr className="gold-rule max-w-[140px]" aria-hidden="true" />
              <p className="prose-measure font-sans text-base leading-relaxed text-graphite sm:text-lg">
                {banquet.intro_copy}
              </p>
            </div>
            {banquet.cta_enabled && (
              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <a
                  href="#enquiry"
                  className="btn-luxury"
                >
                  Enquire About Your Event
                </a>
              </div>
            )}
          </div>

          {leadPhoto && (
            <figure className="space-y-3">
              <div className="frame-boiserie rounded-[4px]">
                <PropertyImage
                  src={leadPhoto.public_url}
                  alt={leadPhoto.alt_text}
                  focalPoint={leadPhoto.focal_point}
                  aspectClass="aspect-[4/3] lg:aspect-[16/10]"
                  priority
                  className="rounded-[2px]"
                />
              </div>
              {leadPhoto.caption && (
                <figcaption className="font-display italic text-sm text-taupe">
                  {leadPhoto.caption}
                </figcaption>
              )}
            </figure>
          )}

          {/* French Hotel Ledger — Verified Architectural Highlights */}
          <div className="border-y border-stone-300/60 divide-y divide-stone-300/60">
            {[
              {
                label: "Stage & Architecture",
                value: "Raised central stage framed by recessed illuminated wall niches",
              },
              {
                label: "Arrival & Lounge",
                value: "Double timber entrance doors with adjacent private VIP lounge",
              },
              {
                label: "Concierge Desk",
                value: "Direct WhatsApp coordination for event dates and seating preferences",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-2 py-5 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#A68232] md:col-span-4">
                  {row.label}
                </p>
                <p className="font-display italic text-xl text-[#181615] md:col-span-8">
                  {row.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Venue Specifications — shown ONLY when owner confirms & publishes */}
      {banquet.specs_published && (
        <section className="border-y border-border bg-linen py-14">
          <div className="editorial-container grid grid-cols-1 gap-6 md:grid-cols-3">
            {banquet.verified_capacity && (
              <div className="rounded-[2px] bg-porcelain p-6">
                <p className="eyebrow-label">Confirmed Capacity</p>
                <p className="mt-2 font-display text-2xl font-medium text-charcoal">
                  {banquet.verified_capacity}
                </p>
              </div>
            )}
            {banquet.verified_dimensions && (
              <div className="rounded-[2px] bg-porcelain p-6">
                <p className="eyebrow-label">Hall Dimensions</p>
                <p className="mt-2 font-display text-2xl font-medium text-charcoal">
                  {banquet.verified_dimensions}
                </p>
              </div>
            )}
            {banquet.verified_event_types.length > 0 && (
              <div className="rounded-[2px] bg-porcelain p-6">
                <p className="eyebrow-label">Suitable Occasions</p>
                <p className="mt-2 font-sans text-sm text-graphite">
                  {banquet.verified_event_types.join(" · ")}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Flowing Gold Silk Wave Interlude */}
      <div className="bg-[#F9F6F0]">
        <GoldSilkWaveClient />
      </div>

      {/* Hall Perspectives & Architectural Details */}
      <section className="section-padding bg-linen/70">
        <div className="editorial-container space-y-10">
          <div className="max-w-2xl space-y-3">
                        <h2 className="font-display text-[34px] font-medium leading-[1.12] text-charcoal sm:text-[42px]">
              Stage, seating, and architectural details
            </h2>
            <p className="font-sans text-sm leading-relaxed text-graphite">
              Explore actual interior views of the banquet hall, raised central stage,
              recessed illuminated wall niches, timber entrance doors, and VIP lounge seating area.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hallPhotos.map((photo) => (
              <figure key={photo.id} className="space-y-2.5">
                <PropertyImage
                  src={photo.public_url}
                  alt={photo.alt_text}
                  focalPoint={photo.focal_point}
                  aspectClass="aspect-[4/3]"
                  className="rounded-[2px]"
                  
                />
                <figcaption className="space-y-0.5">
                  <p className="font-sans text-sm font-medium text-charcoal">
                    {photo.display_title}
                  </p>
                  {photo.caption && (
                    <p className="font-sans text-xs text-taupe">{photo.caption}</p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Event Enquiry Section */}
      {banquet.cta_enabled && enquirySettings.event_cta_enabled && (
        <section className="section-padding bg-ivory">
          <div className="editorial-container grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
                            <h2 className="font-display text-[34px] font-medium leading-[1.12] text-charcoal sm:text-[42px]">
                Discuss dates, setup, and packages directly
              </h2>
              <p className="font-sans text-base leading-relaxed text-graphite">
                Because every celebration has different timing, seating, and guest-stay
                needs, our team responds personally to every banquet enquiry. Complete
                this short form to prepare your message for WhatsApp.
              </p>
              <div className="rounded-[2px] bg-linen/70 p-5 text-sm text-graphite space-y-2">
                <p className="font-semibold text-charcoal">Hosting out-of-town guests?</p>
                <p>
                  Sagasraa also offers {settings.total_guest_rooms} guest rooms on site.
                  Mention your accommodation requirements in the notes field or submit a
                  separate{" "}
                  <Link
                    href="/rooms#enquiry"
                    className="font-semibold text-bronze-deep underline underline-offset-4"
                  >
                    room reservation enquiry
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <BanquetEnquiryForm
                whatsappNumber={targetWhatsApp}
                primaryPhone={settings.primary_phone}
                messageTemplate={enquirySettings.event_message_template}
                storeEnquiries={enquirySettings.store_enquiries_in_db}
              />
            </div>
          </div>
        </section>
      )}

      <EditorialFaq
        heading="Banquet Hall Questions"
        items={[
          {
            question: "How do I check date availability for an event?",
            answer:
              "Use the enquiry form above with your preferred date, occasion, and estimated guest count. Submitting opens a pre-formatted WhatsApp message so our team can reply directly with availability.",
          },
          {
            question: "Can we reserve guest rooms alongside a banquet booking?",
            answer:
              "Yes. Sagasraa has 10 private guest rooms on site. You can mention your room requirement in the banquet enquiry notes or submit a dedicated request on the Rooms page.",
          },
          {
            question: "Can we visit the hall in person before confirming?",
            answer:
              "Yes — message our team via WhatsApp or call us directly to schedule a walkthrough of the banquet hall and VIP lounge.",
          },
        ]}
      />
    </div>
  );
}
