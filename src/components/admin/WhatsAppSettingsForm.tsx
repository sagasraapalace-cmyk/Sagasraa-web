"use client";

import React, { useMemo, useState } from "react";
import { Save, RotateCcw, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import {
  buildEventWhatsAppMessage,
  buildRoomWhatsAppMessage,
  buildWhatsAppUrl,
  isValidWhatsAppNumber,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp";
import {
  DEFAULT_EVENT_WHATSAPP_TEMPLATE,
  DEFAULT_ROOM_WHATSAPP_TEMPLATE,
} from "@/lib/defaults/initial-content";
import type { EnquirySettings, SiteSettings } from "@/types/database";

export function WhatsAppSettingsForm({
  initialSite,
  initialEnquiry,
}: {
  initialSite: SiteSettings;
  initialEnquiry: EnquirySettings;
}) {
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialSite.whatsapp_number ?? ""
  );
  const [eventWhatsappNumber, setEventWhatsappNumber] = useState(
    initialSite.event_whatsapp_number ?? ""
  );
  const [primaryPhone, setPrimaryPhone] = useState(initialSite.primary_phone ?? "");
  const [publicEmail, setPublicEmail] = useState(initialSite.public_email ?? "");
  const [streetAddress, setStreetAddress] = useState(
    initialSite.street_address ?? ""
  );
  const [city, setCity] = useState(initialSite.city ?? "");
  const [stateRegion, setStateRegion] = useState(initialSite.state_region ?? "");
  const [postalCode, setPostalCode] = useState(initialSite.postal_code ?? "");
  const [country, setCountry] = useState(initialSite.country ?? "");
  const [mapUrl, setMapUrl] = useState(initialSite.map_url ?? "");

  const [roomTemplate, setRoomTemplate] = useState(
    initialEnquiry.room_message_template
  );
  const [eventTemplate, setEventTemplate] = useState(
    initialEnquiry.event_message_template
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const normalized = normalizeWhatsAppNumber(whatsappNumber);
  const validWa = isValidWhatsAppNumber(normalized);

  const sampleRoomMessage = useMemo(
    () =>
      buildRoomWhatsAppMessage(
        {
          guestName: "Sample Guest",
          checkIn: "15 Dec 2026",
          checkOut: "17 Dec 2026",
          nights: 2,
          adults: 2,
          children: 0,
          roomCount: 1,
          roomPreference: "Not specified",
          specialRequest: "Evening arrival around 7 PM",
        },
        roomTemplate
      ),
    [roomTemplate]
  );

  const sampleEventMessage = useMemo(
    () =>
      buildEventWhatsAppMessage(
        {
          contactName: "Sample Host",
          eventType: "Family Reception",
          eventDate: "22 Dec 2026",
          guestCount: "100 guests",
          timePreference: "Evening",
          requirements: "Looking for banquet hall availability",
        },
        eventTemplate
      ),
    [eventTemplate]
  );

  const previewWaUrl = buildWhatsAppUrl(normalized, sampleRoomMessage);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: {
            whatsapp_number: whatsappNumber,
            event_whatsapp_number: eventWhatsappNumber,
            primary_phone: primaryPhone,
            public_email: publicEmail,
            street_address: streetAddress,
            city,
            state_region: stateRegion,
            postal_code: postalCode,
            country,
            map_url: mapUrl,
          },
          enquiry: {
            room_cta_enabled: true,
            event_cta_enabled: true,
            store_enquiries_in_db: initialEnquiry.store_enquiries_in_db,
            room_message_template: roomTemplate,
            event_message_template: eventTemplate,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save settings");

      setToast({ tone: "success", text: "WhatsApp, contact details, and templates saved." });
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Failed to save settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* WhatsApp & Contact Numbers */}
      <section className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <h2 className="font-display text-2xl font-medium text-charcoal">
            Official WhatsApp &amp; Contact Information
          </h2>
          <Badge tone={validWa ? "success" : "warning"}>
            {validWa ? `Active: wa.me/${normalized}` : "WhatsApp not configured"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Official WhatsApp Number (Country Code + Digits)"
            placeholder="e.g. 9198XXXXXXXX"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            helperText="Digits only with international country code (no +, spaces, or dashes)."
          />
          <Input
            label="Dedicated Banquet WhatsApp Number (optional)"
            placeholder="Leave blank to use main WhatsApp number"
            value={eventWhatsappNumber}
            onChange={(e) => setEventWhatsappNumber(e.target.value)}
          />
          <Input
            label="Primary Fallback Phone (Click-to-Call)"
            placeholder="e.g. +91 98XXX XXXXX"
            value={primaryPhone}
            onChange={(e) => setPrimaryPhone(e.target.value)}
          />
          <Input
            label="Public Email Address (optional)"
            type="email"
            placeholder="reservations@example.com"
            value={publicEmail}
            onChange={(e) => setPublicEmail(e.target.value)}
          />
        </div>

        {previewWaUrl && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-linen/70 p-3.5 text-xs">
            <span className="truncate font-mono text-graphite">
              https://wa.me/{normalized}?text=...
            </span>
            <a
              href={previewWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-bronze-deep hover:text-charcoal"
            >
              <span>Test Link Preview</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
          <Input
            label="Street Address"
            value={streetAddress}
            onChange={(e) => setStreetAddress(e.target.value)}
          />
          <Input
            label="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <Input
            label="State / Region"
            value={stateRegion}
            onChange={(e) => setStateRegion(e.target.value)}
          />
          <Input
            label="Postal Code"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
          />
          <Input
            label="Country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
          <Input
            label="Verified Map / Directions URL (optional)"
            type="url"
            value={mapUrl}
            onChange={(e) => setMapUrl(e.target.value)}
          />
        </div>
      </section>

      {/* Message Templates */}
      <section className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <h2 className="font-display text-2xl font-medium text-charcoal">
            WhatsApp Enquiry Templates
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setRoomTemplate(DEFAULT_ROOM_WHATSAPP_TEMPLATE);
              setEventTemplate(DEFAULT_EVENT_WHATSAPP_TEMPLATE);
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset to Defaults</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <Textarea
              label="Room Reservation Message Template"
              rows={10}
              value={roomTemplate}
              onChange={(e) => setRoomTemplate(e.target.value)}
              helperText="Supported: {guest_name}, {check_in}, {check_out}, {nights}, {guest_count}, {room_count}, {room_preference}, {special_request}"
            />
            <div className="rounded-control border border-border bg-ivory p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-taupe">
                Live Preview
              </p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-xs text-graphite">
                {sampleRoomMessage}
              </pre>
            </div>
          </div>

          <div className="space-y-3">
            <Textarea
              label="Banquet Event Message Template"
              rows={10}
              value={eventTemplate}
              onChange={(e) => setEventTemplate(e.target.value)}
              helperText="Supported: {contact_name}, {event_type}, {event_date}, {guest_count}, {time_preference}, {requirements}"
            />
            <div className="rounded-control border border-border bg-ivory p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-taupe">
                Live Preview
              </p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-xs text-graphite">
                {sampleEventMessage}
              </pre>
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Contact & WhatsApp Settings"}</span>
        </Button>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </form>
  );
}
