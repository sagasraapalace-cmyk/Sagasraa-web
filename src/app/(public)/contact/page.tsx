import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle, ArrowRight } from "lucide-react";
import { getSiteSettings } from "@/lib/data/site";
import { formatTelHref } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { sanitizeSafeHref } from "@/lib/sanitize";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { CopyAddressButton } from "@/components/public/CopyAddressButton";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach the Sagasraa team for room reservation enquiries, banquet hall events, and general questions.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const telHref = formatTelHref(settings.primary_phone);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    "Hello Sagasraa Team, I have a general enquiry."
  );
  const safeMapUrl = sanitizeSafeHref(settings.map_url);

  const addressLines = [
    settings.street_address,
    [settings.city, settings.state_region, settings.postal_code]
      .filter(Boolean)
      .join(", "),
    settings.country,
  ].filter(Boolean);

  const fullAddress = addressLines.join(", ");

  return (
    <div className="bg-[#F9F6F0]">
      <section className="section-padding">
        <div className="editorial-container space-y-14">
          <nav aria-label="Breadcrumb" className="text-xs text-taupe">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-charcoal">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-charcoal font-medium">Contact</li>
            </ol>
          </nav>

          <div className="max-w-2xl space-y-4">
            <p className="eyebrow-luxury">Concierge &amp; Arrival</p>
            <h1 className="font-display text-[44px] font-medium leading-[1.06] text-[#181615] sm:text-[58px]">
              Speak with the Sagasraa Team
            </h1>
            <hr className="gold-rule max-w-[140px]" aria-hidden="true" />
            <p className="font-sans text-[18px] leading-relaxed text-[#595247]">
              Choose the dedicated enquiry path for room reservations or banquet hall
              functions, or reach us directly using our verified contact details below.
            </p>
          </div>

          {/* Hairline-Divided 3-Column Enquiry Paths */}
          <div className="grid grid-cols-1 divide-y divide-stone-300/60 border-y border-stone-300/60 md:grid-cols-3 md:divide-x md:divide-y-0">
            {/* 01 / Rooms */}
            <div className="flex flex-col justify-between py-10 md:pr-8 lg:pr-10">
              <div className="space-y-4">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#A68232]">
                  01 / Rooms
                </p>
                <h2 className="font-display text-3xl font-medium text-[#181615]">
                  Room Reservations
                </h2>
                <p className="font-sans text-base leading-relaxed text-[#595247]">
                  Select your check-in and check-out dates for 1 to{" "}
                  {settings.total_guest_rooms} guest rooms and send a structured WhatsApp
                  enquiry.
                </p>
              </div>
              <Link
                href="/rooms#enquiry"
                className="link-editorial mt-8 gap-2"
              >
                <span>Open Room Enquiry Form</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.15} aria-hidden="true" />
              </Link>
            </div>

            {/* 02 / Banquet */}
            <div className="flex flex-col justify-between py-10 md:px-8 lg:px-10">
              <div className="space-y-4">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#A68232]">
                  02 / Celebrate
                </p>
                <h2 className="font-display text-3xl font-medium text-[#181615]">
                  Banquet Hall Events
                </h2>
                <p className="font-sans text-base leading-relaxed text-[#595247]">
                  Share your event type, preferred date, and estimated guest count to
                  check banquet hall availability directly.
                </p>
              </div>
              <Link
                href="/banquet#enquiry"
                className="link-editorial mt-8 gap-2"
              >
                <span>Open Banquet Enquiry Form</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.15} aria-hidden="true" />
              </Link>
            </div>

            {/* 03 / Direct Contact */}
            <div className="space-y-5 py-10 md:pl-8 lg:pl-10">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#A68232]">
                03 / Direct
              </p>
              <h2 className="font-display text-3xl font-medium text-[#181615]">
                Property Contact
              </h2>

              <div className="space-y-3 text-sm text-[#595247]">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[40px] items-center gap-2.5 font-medium text-[#181615] hover:text-[#A68232]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                    <span>Message on WhatsApp</span>
                  </a>
                )}

                {telHref && settings.primary_phone && (
                  <a
                    href={telHref}
                    className="flex min-h-[40px] items-center gap-2.5 font-medium text-[#181615] hover:text-[#A68232] tabular-figures"
                  >
                    <Phone className="h-4 w-4 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                    <span>{settings.primary_phone}</span>
                  </a>
                )}

                {settings.public_email && (
                  <a
                    href={`mailto:${settings.public_email}`}
                    className="flex min-h-[40px] items-center gap-2.5 font-medium text-[#181615] hover:text-[#A68232]"
                  >
                    <Mail className="h-4 w-4 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                    <span>{settings.public_email}</span>
                  </a>
                )}

                {!whatsappUrl && !telHref && !settings.public_email && (
                  <p className="text-sm leading-relaxed text-[#595247]">
                    Verified phone and email will appear here once configured in{" "}
                    <span className="font-medium text-[#181615]">/admin/whatsapp</span>.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Getting Here & Arrival Split */}
          <div className="grid grid-cols-1 items-center gap-12 pt-4 lg:grid-cols-12 lg:gap-16">
            <div className="space-y-6 lg:col-span-6">
              <p className="eyebrow-luxury">Getting Here</p>
              <h2
                className="font-display font-medium leading-[1.08] tracking-[-0.02em] text-[#181615]"
                style={{ fontSize: "var(--h2)" }}
              >
                Arrival &amp; Directions
              </h2>

              {addressLines.length > 0 || safeMapUrl ? (
                <div className="space-y-6">
                  {addressLines.length > 0 && (
                    <div className="flex items-start gap-3 text-base text-[#595247]">
                      <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                      <div className="space-y-1">
                        {addressLines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-4">
                    {addressLines.length > 0 && <CopyAddressButton address={fullAddress} />}
                    {safeMapUrl && (
                      <a
                        href={safeMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-editorial gap-2"
                      >
                        <MapPin className="h-4 w-4 shrink-0 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                        <span>Open in Google Maps</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <p className="prose-measure font-sans text-base leading-relaxed text-[#595247]">
                  Our verified street address and Google Maps directions will appear here
                  once saved in <span className="font-medium text-[#181615]">/admin/whatsapp</span>.
                  In the meantime, message our concierge on WhatsApp for exact location pin
                  and arrival assistance.
                </p>
              )}

              <div className="border-t border-stone-300/60 pt-5 text-xs leading-relaxed text-[#595247]">
                <strong className="font-semibold text-[#181615]">Enquiry &amp; Privacy Notice:</strong>{" "}
                Submitting a room or banquet form prepares a WhatsApp message addressed to
                the property&apos;s official number. Opening WhatsApp is an enquiry only and
                does not automatically confirm availability or create a binding reservation.
              </div>
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <div className="arch-frame frame-boiserie">
                <PropertyImage
                  src="/images/sagasraa/exterior-facade-night-1.webp"
                  alt="Evening exterior facade of Sagasraa for arrival reference"
                  aspectClass="aspect-[3/4]"
                  className="arch-frame"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
