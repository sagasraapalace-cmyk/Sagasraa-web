import React from "react";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import type { BanquetSettings, MediaAsset, RoomCategory, SiteSettings } from "@/types/database";
import { isValidWhatsAppNumber } from "@/lib/whatsapp";

interface LaunchChecklistProps {
  settings: SiteSettings;
  banquet: BanquetSettings;
  rooms: RoomCategory[];
  assets: MediaAsset[];
}

export function LaunchChecklist({
  settings,
  banquet,
  rooms,
  assets,
}: LaunchChecklistProps) {
  const hasBedroomPhotos = assets.some((a) => a.category === "Rooms");

  const items = [
    {
      label: "Official WhatsApp contact number configured",
      done: isValidWhatsAppNumber(settings.whatsapp_number),
      href: "/admin/whatsapp",
      hint: "Required for room and banquet WhatsApp enquiry buttons.",
    },
    {
      label: "Primary fallback phone number entered",
      done: Boolean(settings.primary_phone),
      href: "/admin/whatsapp",
      hint: "Shown as a click-to-call fallback for visitors without WhatsApp.",
    },
    {
      label: "Verified property street address & map link",
      done: Boolean(settings.street_address && settings.city),
      href: "/admin/whatsapp",
      hint: "Hidden publicly until confirmed by the owner.",
    },
    {
      label: "Actual guest bedroom interior photographs uploaded",
      done: hasBedroomPhotos,
      href: "/admin/media",
      hint: "The corridor photo is strictly circulation context — upload real room photos.",
    },
    {
      label: "Verified room categories & rate policy published",
      done: rooms.some((r) => r.status === "published"),
      href: "/admin/rooms",
      hint: "Optional: publish room categories once confirmed.",
    },
    {
      label: "Confirmed banquet capacity & event specifications",
      done: banquet.specs_published && Boolean(banquet.verified_capacity),
      href: "/admin/banquet",
      hint: "Hidden publicly until verified and published.",
    },
  ];

  const completed = items.filter((i) => i.done).length;

  return (
    <section className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
        <div>
          <p className="eyebrow-label">OWNER LAUNCH CHECKLIST</p>
          <h2 className="mt-1 font-display text-2xl font-medium text-charcoal">
            Missing Confirmed Property Details
          </h2>
        </div>
        <span className="font-sans text-sm font-semibold text-bronze-deep tabular-figures">
          {completed} / {items.length} confirmed
        </span>
      </div>

      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li
            key={item.label}
            className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              {item.done ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-status-success"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-status-warning"
                  aria-hidden="true"
                />
              )}
              <div>
                <p className="font-sans text-sm font-medium text-charcoal">
                  {item.label}
                </p>
                <p className="font-sans text-xs text-taupe">{item.hint}</p>
              </div>
            </div>
            <Link
              href={item.href}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 font-sans text-xs font-semibold text-bronze-deep hover:text-charcoal"
            >
              <span>{item.done ? "Review" : "Configure"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
