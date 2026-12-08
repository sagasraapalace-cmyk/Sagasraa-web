"use client";

import React, { useMemo, useState } from "react";
import { MessageCircle, Phone, AlertTriangle, Copy, Check, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { createRoomEnquirySchema } from "@/lib/validation";
import {
  buildRoomWhatsAppMessage,
  buildWhatsAppUrl,
  isValidWhatsAppNumber,
} from "@/lib/whatsapp";
import {
  calculateNights,
  formatDisplayDate,
  formatTelHref,
  getLocalTodayIso,
  getLocalTomorrowIso,
} from "@/lib/format";
import type { RoomCategory } from "@/types/database";

interface RoomEnquiryFormProps {
  maxRooms: number;
  whatsappNumber: string | null;
  primaryPhone: string | null;
  messageTemplate: string;
  publishedCategories: RoomCategory[];
  storeEnquiries: boolean;
}

export function RoomEnquiryForm({
  maxRooms,
  whatsappNumber,
  primaryPhone,
  messageTemplate,
  publishedCategories,
  storeEnquiries,
}: RoomEnquiryFormProps) {
  const today = useMemo(() => getLocalTodayIso(), []);
  const tomorrow = useMemo(() => getLocalTomorrowIso(), []);

  const [guestName, setGuestName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [adults, setAdults] = useState("2");
  const [children, setChildren] = useState("0");
  const [roomCount, setRoomCount] = useState("1");
  const [roomPreference, setRoomPreference] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);
  const [querySubmitted, setQuerySubmitted] = useState(false);
  const [submittingQuery, setSubmittingQuery] = useState(false);
  const [copied, setCopied] = useState(false);

  const nights = calculateNights(checkIn, checkOut);
  const hasValidWhatsApp = isValidWhatsAppNumber(whatsappNumber);
  const telHref = formatTelHref(primaryPhone);

  const previewMessage = useMemo(
    () =>
      buildRoomWhatsAppMessage(
        {
          guestName: guestName || "[Your Name]",
          checkIn: checkIn ? formatDisplayDate(checkIn) : "[Check-in]",
          checkOut: checkOut ? formatDisplayDate(checkOut) : "[Check-out]",
          nights: nights > 0 ? nights : 1,
          adults: Number(adults) || 1,
          children: Number(children) || 0,
          roomCount: Number(roomCount) || 1,
          roomPreference,
          specialRequest,
        },
        messageTemplate
      ),
    [
      guestName,
      checkIn,
      checkOut,
      nights,
      adults,
      children,
      roomCount,
      roomPreference,
      specialRequest,
      messageTemplate,
    ]
  );

  const roomOptions = Array.from({ length: maxRooms }, (_, idx) => {
    const n = idx + 1;
    return { value: String(n), label: `${n} Room${n > 1 ? "s" : ""}` };
  });

  const submitEnquiry = async (mode: "whatsapp" | "query") => {
    setErrors({});
    setPreparedUrl(null);
    setQuerySubmitted(false);

    const schema = createRoomEnquirySchema(maxRooms);
    const parsed = schema.safeParse({
      guestName,
      checkIn,
      checkOut,
      adults: Number(adults),
      children: Number(children),
      roomCount: Number(roomCount),
      roomPreference,
      specialRequest,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    if (parsed.data.checkIn < today) {
      setErrors({ checkIn: "Check-in date cannot be in the past." });
      return;
    }

    const payloadWithContact = {
      ...parsed.data,
      ...(contactPhone.trim() ? { contactPhone: contactPhone.trim() } : {}),
    };

    if (mode === "query") {
      setSubmittingQuery(true);
      try {
        const res = await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enquiryType: "room",
            guestName: parsed.data.guestName,
            directSubmit: true,
            payload: payloadWithContact,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          stored?: boolean;
          error?: string;
        };
        if (!res.ok || !data.stored) {
          setErrors({
            form:
              data.error ||
              "Could not submit your query right now. Please try WhatsApp or call us directly.",
          });
          return;
        }
        setQuerySubmitted(true);
      } catch {
        setErrors({
          form: "Network error while sending query. Please try WhatsApp or call us directly.",
        });
      } finally {
        setSubmittingQuery(false);
      }
      return;
    }

    const message = buildRoomWhatsAppMessage(
      {
        guestName: parsed.data.guestName,
        checkIn: formatDisplayDate(parsed.data.checkIn),
        checkOut: formatDisplayDate(parsed.data.checkOut),
        nights: calculateNights(parsed.data.checkIn, parsed.data.checkOut),
        adults: parsed.data.adults,
        children: parsed.data.children,
        roomCount: parsed.data.roomCount,
        roomPreference: parsed.data.roomPreference,
        specialRequest: parsed.data.specialRequest,
      },
      messageTemplate
    );

    if (storeEnquiries) {
      try {
        await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enquiryType: "room",
            guestName: parsed.data.guestName,
            payload: payloadWithContact,
          }),
        });
      } catch {
        // Non-blocking: WhatsApp handoff remains available even if logging fails
      }
    }

    const url = buildWhatsAppUrl(whatsappNumber, message);
    if (!url) {
      setErrors({
        form: "WhatsApp destination number has not been configured yet in Admin Settings.",
      });
      return;
    }

    setPreparedUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      id="enquiry"
      className="scroll-mt-28 rounded-card border border-border bg-porcelain p-6 md:p-8 shadow-soft"
    >
      <div className="space-y-2 border-b border-border pb-5">
                <h2 className="font-display text-3xl font-medium text-charcoal">
          Check Availability on WhatsApp
        </h2>
        <p className="font-sans text-sm text-graphite">
          Prepare your stay details below. Opening WhatsApp sends an enquiry for our team
          to confirm availability and rates — it does not create an automatic reservation.
        </p>
      </div>

      {!hasValidWhatsApp && (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-control border border-status-warning/30 bg-status-warning/10 p-4 text-sm text-charcoal"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-status-warning"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">WhatsApp number pending configuration</p>
            <p className="mt-0.5 text-xs text-graphite">
              The property administrator needs to enter the official WhatsApp number in{" "}
              <span className="font-medium">/admin/whatsapp</span> before direct WhatsApp
              handoff can be enabled. You can still copy your prepared enquiry below.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitEnquiry(hasValidWhatsApp ? "whatsapp" : "query");
        }}
        noValidate
        className="mt-6 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Guest Full Name"
            name="guestName"
            required
            autoComplete="name"
            placeholder="Enter your full name"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            error={errors.guestName}
          />
          <Input
            label="Phone Number (optional)"
            name="contactPhone"
            type="tel"
            autoComplete="tel"
            placeholder="For callback if sending via query section"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Check-in Date"
            name="checkIn"
            type="date"
            required
            min={today}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            error={errors.checkIn}
          />
          <Input
            label="Check-out Date"
            name="checkOut"
            type="date"
            required
            min={checkIn || today}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            error={errors.checkOut}
          />
        </div>

        {/* Date & Stay Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-linen/70 px-4 py-3 text-sm">
          <span className="text-graphite">
            Stay summary:{" "}
            <strong className="font-semibold text-charcoal tabular-figures">
              {nights > 0 ? `${nights} night${nights > 1 ? "s" : ""}` : "Select valid dates"}
            </strong>
          </span>
          <span className="text-xs text-taupe tabular-figures">
            Up to {maxRooms} guest rooms available at property
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Adults"
            name="adults"
            type="number"
            min={1}
            max={40}
            required
            value={adults}
            onChange={(e) => setAdults(e.target.value)}
            error={errors.adults}
          />
          <Input
            label="Children (optional)"
            name="children"
            type="number"
            min={0}
            max={20}
            value={children}
            onChange={(e) => setChildren(e.target.value)}
            error={errors.children}
          />
          <Select
            label="Rooms Required"
            name="roomCount"
            required
            value={roomCount}
            onChange={(e) => setRoomCount(e.target.value)}
            options={roomOptions}
            error={errors.roomCount}
          />
        </div>

        {publishedCategories.length > 0 && (
          <Select
            label="Room Preference (optional)"
            name="roomPreference"
            value={roomPreference}
            onChange={(e) => setRoomPreference(e.target.value)}
            options={[
              { value: "", label: "No preference / Team recommendation" },
              ...publishedCategories.map((cat) => ({
                value: cat.name,
                label: cat.name,
              })),
            ]}
          />
        )}

        <Textarea
          label="Special Request (optional)"
          name="specialRequest"
          maxLength={400}
          currentLength={specialRequest.length}
          placeholder="Estimated arrival time, family stay near an event, or questions for our team"
          helperText="Please do not include identity document numbers or payment card details."
          value={specialRequest}
          onChange={(e) => setSpecialRequest(e.target.value)}
          error={errors.specialRequest}
        />

        {/* Message Preview */}
        <details className="rounded-control border border-border bg-ivory/80 p-4">
          <summary className="cursor-pointer font-sans text-xs font-semibold  text-bronze-deep">
            Preview Prepared WhatsApp Message
          </summary>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-xs leading-relaxed text-graphite">
            {previewMessage}
          </pre>
        </details>

        {errors.form && (
          <p role="alert" className="text-sm font-medium text-status-error">
            {errors.form}
          </p>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
          <Button
            type="button"
            size="lg"
            disabled={!hasValidWhatsApp || submittingQuery}
            onClick={() => void submitEnquiry("whatsapp")}
            className="sm:flex-1"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Send on WhatsApp</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            disabled={submittingQuery}
            onClick={() => void submitEnquiry("query")}
            className="sm:flex-1"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submittingQuery ? "Sending..." : "Send via Query Section"}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={handleCopyMessage}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-status-success" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Text</span>
              </>
            )}
          </Button>
        </div>

        {querySubmitted && (
          <div
            role="status"
            className="rounded-control border border-status-success/30 bg-status-success/10 p-4 text-sm text-charcoal space-y-1"
          >
            <p className="font-medium">
              Your room enquiry has been sent directly to the Sagasraa admin panel.
            </p>
            <p className="text-xs text-graphite">
              Our team will review your dates and reach out shortly to confirm availability
              and tariff.
            </p>
          </div>
        )}

        {preparedUrl && (
          <div
            role="status"
            className="rounded-control border border-status-success/30 bg-status-success/10 p-4 text-sm text-charcoal space-y-2"
          >
            <p className="font-medium">
              WhatsApp will open with your enquiry prepared. Please review and press Send
              to reach the Sagasraa team.
            </p>
            <a
              href={preparedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex font-semibold text-bronze-deep underline underline-offset-4 hover:text-charcoal"
            >
              Tap here if WhatsApp did not open automatically
            </a>
          </div>
        )}

        {telHref && primaryPhone && (
          <p className="flex items-center gap-2 pt-2 text-xs text-taupe">
            <Phone className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
            <span>
              Prefer a phone call? Call us at{" "}
              <a
                href={telHref}
                className="font-semibold text-charcoal underline underline-offset-2 tabular-figures"
              >
                {primaryPhone}
              </a>
            </span>
          </p>
        )}
      </form>
    </div>
  );
}
