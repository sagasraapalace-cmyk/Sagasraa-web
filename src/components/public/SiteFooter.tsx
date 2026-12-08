import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import type { SiteSettings } from "@/types/database";
import { formatTelHref } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { sanitizeSafeHref } from "@/lib/sanitize";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const visibleNav = settings.navigation_items.filter((item) => item.visible);
  const telHref = formatTelHref(settings.primary_phone);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    "Hello Sagasraa Team, I would like to make an enquiry."
  );

  const addressParts = [
    settings.street_address,
    settings.city,
    settings.state_region,
    settings.postal_code,
    settings.country,
  ].filter(Boolean);

  return (
    <footer className="border-t border-[#C5A049]/30 bg-gradient-to-b from-[#F8F3E8] to-[#F1E8D6] text-[#181615]">
      <div className="editorial-container py-16 md:py-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5 space-y-5">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 font-display text-3xl font-semibold uppercase tracking-[0.14em] text-[#181615]"
            >
              <BrandMark className="transition-transform duration-500 group-hover:scale-105" />
              <span>{settings.brand_name}</span>
            </Link>
            <p className="max-w-sm font-sans text-sm leading-relaxed text-[#4F473B]">
              {settings.tagline}. Offering {settings.total_guest_rooms} guest rooms
              and an interior banquet hall for family stays and gatherings.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                href="/rooms#enquiry"
                className="link-editorial"
              >
                Enquire about rooms
              </Link>
              <Link
                href="/banquet#enquiry"
                className="link-editorial"
              >
                Banquet enquiry
              </Link>
            </div>
          </div>

          <div className="md:col-span-3 space-y-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#A68232]">
              Navigation
            </p>
            <ul className="space-y-2.5">
              {visibleNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-sans text-sm text-[#4F473B] transition-colors hover:text-[#1A1917]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#A68232]">
              Contact and enquiries
            </p>
            <div className="space-y-3 text-sm text-[#4F473B]">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-[#1A1917]"
                >
                  <MessageCircle className="h-4 w-4 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                  <span>Enquire via WhatsApp</span>
                </a>
              )}
              {telHref && settings.primary_phone && (
                <a
                  href={telHref}
                  className="flex items-center gap-2.5 transition-colors hover:text-[#1A1917]"
                >
                  <Phone className="h-4 w-4 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                  <span className="tabular-figures">{settings.primary_phone}</span>
                </a>
              )}
              {settings.public_email && (
                <a
                  href={`mailto:${settings.public_email}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-[#1A1917]"
                >
                  <Mail className="h-4 w-4 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                  <span>{settings.public_email}</span>
                </a>
              )}
              {addressParts.length > 0 && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A68232]" strokeWidth={1.15} aria-hidden="true" />
                  <span>{addressParts.join(", ")}</span>
                </div>
              )}
              {!whatsappUrl && !telHref && !settings.public_email && addressParts.length === 0 && (
                <p className="text-[#6E6659]">
                  Direct contact details will appear here once confirmed in the property settings.
                </p>
              )}
            </div>

            {settings.social_links.length > 0 && (
              <div className="flex flex-wrap gap-4 pt-2">
                {settings.social_links.map((link) => {
                  const safeUrl = sanitizeSafeHref(link.url);
                  if (!safeUrl) return null;
                  return (
                    <a
                      key={link.label}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#A68232] hover:text-[#1A1917]"
                    >
                      {link.label}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#C9A24D]/30 pt-8 text-xs text-[#5C5549] sm:flex-row sm:items-center">
          <p>© {year} {settings.brand_name}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/contact" className="hover:text-[#1A1917]">
              Enquiry notice
            </Link>
            <Link href="/admin" className="hover:text-[#1A1917]">
              Admin portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
