import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings, getEnquirySettings } from "@/lib/data/site";
import { getPublishedRoomCategories } from "@/lib/data/rooms";
import { getPublishedMediaAssets } from "@/lib/data/media";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { RoomEnquiryForm } from "@/components/public/RoomEnquiryForm";
import { RoomPhotoLibrary } from "@/components/public/RoomPhotoLibrary";
import { EditorialFaq } from "@/components/public/EditorialFaq";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Guest Rooms",
  description:
    "Sagasraa offers ten guest rooms for quiet stays. Send a room reservation enquiry directly on WhatsApp.",
};

export default async function RoomsPage() {
  const [settings, enquirySettings, publishedCategories, assets] =
    await Promise.all([
      getSiteSettings(),
      getEnquirySettings(),
      getPublishedRoomCategories(),
      getPublishedMediaAssets(),
    ]);

  const byId = new Map(assets.map((a) => [a.id, a]));
  const preferredOrder = [
    "guest-room-bed-closeup",
    "guest-room-interior-overview",
    "guest-room-angled-view",
    "guest-room-side-profile",
  ];
  const roomPhotos = assets
    .filter((a) => a.category === "Rooms")
    .sort((a, b) => {
      const ia = preferredOrder.indexOf(a.slug);
      const ib = preferredOrder.indexOf(b.slug);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  const corridorPhoto = assets.find((a) => a.slug === "guest-rooms-corridor");

  return (
    <div className="bg-[#F7F3EA]">
      {/* Calm Accommodation Header */}
      <section className="bg-ivory pt-10 pb-8 sm:pt-14 sm:pb-10">
        <div className="editorial-container space-y-6">
          <nav aria-label="Breadcrumb" className="text-xs text-taupe">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-charcoal">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-charcoal font-medium">Rooms</li>
            </ol>
          </nav>

          <div className="space-y-5">
            <p className="eyebrow-luxury">Accommodation</p>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <h1 className="font-display text-[40px] font-medium leading-[1.06] text-charcoal sm:text-[58px]">
                {settings.total_guest_rooms} Guest Rooms for Restful Stays
              </h1>
              <a
                href="#enquiry"
                className="btn-luxury shrink-0 self-start lg:self-auto"
              >
                Enquire for Rooms
              </a>
            </div>
            <hr className="gold-rule max-w-[140px]" aria-hidden="true" />
            <p className="prose-measure font-sans text-base leading-relaxed text-graphite sm:text-lg">
              Whether visiting for a family celebration in our banquet hall or planning
              a quiet overnight stay, Sagasraa offers {settings.total_guest_rooms} guest
              rooms. Share your preferred dates and room count below — our team confirms
              current availability and applicable rates directly via WhatsApp.
            </p>
          </div>
        </div>

        {/* Full-Width Room Photo Library (Horizontal + Vertical, Vertical + Horizontal) */}
        <div className="mx-auto mt-10 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          {publishedCategories.length > 0 ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {publishedCategories.map((category) => {
                  const cover = category.cover_media_id
                    ? byId.get(category.cover_media_id)
                    : undefined;
                  return (
                    <article
                      key={category.id}
                      className="overflow-hidden rounded-card border border-border bg-porcelain shadow-soft"
                    >
                      {cover && (
                        <PropertyImage
                          src={cover.public_url}
                          alt={cover.alt_text}
                          focalPoint={cover.focal_point}
                          aspectClass="aspect-[4/3]"
                        />
                      )}
                      <div className="space-y-3 p-5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h2 className="font-display text-2xl font-medium text-charcoal">
                            {category.name}
                          </h2>
                          {category.price_label && (
                            <span className="font-sans text-xs font-semibold text-bronze-deep tabular-figures">
                              {category.price_label}
                            </span>
                          )}
                        </div>
                        <p className="font-sans text-sm text-graphite">
                          {category.short_description}
                        </p>
                        {(category.max_occupancy || category.bed_configuration) && (
                          <p className="font-sans text-xs text-taupe">
                            {[
                              category.max_occupancy
                                ? `Up to ${category.max_occupancy} guests`
                                : null,
                              category.bed_configuration,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                        <a
                          href="#enquiry"
                          className="inline-flex min-h-[40px] items-center font-sans text-sm font-semibold text-bronze-deep underline underline-offset-4 hover:text-charcoal"
                        >
                          Enquire for this room
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
              {roomPhotos.length > 0 && <RoomPhotoLibrary photos={roomPhotos} />}
            </div>
          ) : roomPhotos.length > 0 ? (
            <RoomPhotoLibrary photos={roomPhotos} />
          ) : (
            /* Honest circulation-context card when bedroom interior photos are still pending owner upload */
            <div className="grid grid-cols-1 items-center gap-6 rounded-card border border-border bg-linen/70 p-6 sm:grid-cols-12">
              {corridorPhoto && (
                <figure className="space-y-2 sm:col-span-5">
                  <PropertyImage
                    src={corridorPhoto.public_url}
                    alt={corridorPhoto.alt_text}
                    focalPoint={corridorPhoto.focal_point}
                    aspectClass="aspect-[3/4]"
                    className="rounded-control border border-border"
                  />
                  <figcaption className="text-[11px] leading-snug text-taupe">
                    Guest-room corridor (circulation view only — bedroom interior
                    photographs will be added once supplied by the property).
                  </figcaption>
                </figure>
              )}
              <div className="space-y-3 sm:col-span-7">
                <h2 className="font-display text-2xl font-medium text-charcoal">
                  Enquire for availability &amp; current tariff
                </h2>
                <p className="font-sans text-sm leading-relaxed text-graphite">
                  Room categories, tariffs, and interior photographs are managed
                  directly by the Sagasraa team. Submit your check-in dates and room
                  count using the enquiry form to receive up-to-date room details and
                  rates on WhatsApp.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* French Hotel Ledger — Accommodation Overview */}
        <div className="editorial-container mt-8">
          <div className="border-y border-stone-300/60 divide-y divide-stone-300/60">
            {[
              {
                label: "Guest Rooms",
                value: `${settings.total_guest_rooms} private rooms for quiet stays`,
              },
              {
                label: "Ideal For",
                value: "Family visitors, event guests, and overnight stays",
              },
              {
                label: "Reservations",
                value: "Direct availability and tariff confirmation via WhatsApp",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#A68232] sm:col-span-4">
                  {row.label}
                </p>
                <p className="font-display italic text-lg text-[#181615] sm:col-span-8">
                  {row.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Room Enquiry Form Section Below */}
      {enquirySettings.room_cta_enabled && (
        <section className="border-t border-stone-300/60 bg-[#F4EFE4] py-10 sm:py-12">
          <div className="editorial-container">
            <div className="mx-auto max-w-3xl">
              <RoomEnquiryForm
                maxRooms={settings.total_guest_rooms}
                whatsappNumber={settings.whatsapp_number}
                primaryPhone={settings.primary_phone}
                messageTemplate={enquirySettings.room_message_template}
                publishedCategories={publishedCategories}
                storeEnquiries={enquirySettings.store_enquiries_in_db}
              />
            </div>
          </div>
        </section>
      )}

      <EditorialFaq
        heading="Guest Stay Questions"
        items={[
          {
            question: "How does a room reservation enquiry work?",
            answer:
              "Enter your check-in and check-out dates and desired room count (1 to 10 rooms). Your details are formatted into a WhatsApp message so our team can confirm current availability and applicable tariffs directly.",
          },
          {
            question: "Are the 10 guest rooms suitable for event families?",
            answer:
              "Yes. Many guests book multiple rooms for family visitors attending celebrations in the Sagasraa banquet hall.",
          },
          {
            question: "Is my reservation confirmed immediately on the website?",
            answer:
              "No automated charges or instant bookings occur on the website. All availability and rate confirmations are handled personally by our team via WhatsApp or phone.",
          },
        ]}
      />
    </div>
  );
}
