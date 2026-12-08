"use client";

import React, { useMemo, useState } from "react";
import { MessageCircle, Phone, AlertTriangle, Copy, Check, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { banquetEnquirySchema } from "@/lib/validation";
import {
  buildEventWhatsAppMessage,
  buildWhatsAppUrl,
  isValidWhatsAppNumber,
} from "@/lib/whatsapp";
import { formatDisplayDate, formatTelHref, getLocalTodayIso } from "@/lib/format";

interface BanquetEnquiryFormProps {
  whatsappNumber: string | null;
  primaryPhone: string | null;
  messageTemplate: string;
  storeEnquiries: boolean;
}

const EVENT_TYPE_OPTIONS = [
  { value: "", label: "Select an occasion" },
  { value: "Family Celebration / Reception", label: "Family Celebration / Reception" },
  { value: "Engagement / Ceremony", label: "Engagement / Ceremony" },
  { value: "Birthday / Anniversary", label: "Birthday / Anniversary" },
  { value: "Corporate / Formal Gathering", label: "Corporate / Formal Gathering" },
  { value: "Other Private Event", label: "Other Private Event" },
];

const TIME_PREFERENCE_OPTIONS = [
  { value: "", label: "Flexible / To be discussed" },
  { value: "Morning", label: "Morning" },
  { value: "Afternoon", label: "Afternoon" },
  { value: "Evening", label: "Evening" },
  { value: "Full Day", label: "Full Day" },
];

export function BanquetEnquiryForm({
  whatsappNumber,
  primaryPhone,
  messageTemplate,
  storeEnquiries,
}: BanquetEnquiryFormProps) {
  const today = useMemo(() => getLocalTodayIso(), []);

  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [timePreference, setTimePreference] = useState("");
  const [requirements, setRequirements] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);
  const [querySubmitted, setQuerySubmitted] = useState(false);
  const [submittingQuery, setSubmittingQuery] = useState(false);
  const [copied, setCopied] = useState(false);

  const hasValidWhatsApp = isValidWhatsAppNumber(whatsappNumber);
  const telHref = formatTelHref(primaryPhone);

  const previewMessage = useMemo(
    () =>
      buildEventWhatsAppMessage(
        {
          contactName: contactName || "[Your Name]",
          eventType: eventType || "[Event Type]",
          eventDate: eventDate ? formatDisplayDate(eventDate) : "[Preferred Date]",
          guestCount: guestCount || "[Estimated Guests]",
          timePreference,
          requirements,
        },
        messageTemplate
      ),
    [
      contactName,
      eventType,
      eventDate,
      guestCount,
      timePreference,
      requirements,
      messageTemplate,
    ]
  );

  const submitEnquiry = async (mode: "whatsapp" | "query") => {
    setErrors({});
    setPreparedUrl(null);
    setQuerySubmitted(false);

    const parsed = banquetEnquirySchema.safeParse({
      contactName,
      eventType,
      eventDate,
      guestCount,
      timePreference,
      requirements,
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

    if (parsed.data.eventDate < today) {
      setErrors({ eventDate: "Preferred event date cannot be in the past." });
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
            enquiryType: "banquet",
            guestName: parsed.data.contactName,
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

    const message = buildEventWhatsAppMessage(
      {
        contactName: parsed.data.contactName,
        eventType: parsed.data.eventType,
        eventDate: formatDisplayDate(parsed.data.eventDate),
        guestCount: parsed.data.guestCount,
        timePreference: parsed.data.timePreference,
        requirements: parsed.data.requirements,
      },
      messageTemplate
    );

    if (storeEnquiries) {
      try {
        await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enquiryType: "banquet",
            guestName: parsed.data.contactName,
            payload: payloadWithContact,
          }),
        });
      } catch {
        // Non-blocking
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

  const handleCopy = async () => {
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
          Enquire About Your Event
        </h2>
        <p className="font-sans text-sm text-graphite">
          Share your occasion and preferred date. Opening WhatsApp prepares your event
          enquiry for the Sagasraa team to confirm availability and venue details.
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
              Configure the official WhatsApp number in{" "}
              <span className="font-medium">/admin/whatsapp</span> to enable direct
              WhatsApp handoff.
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
            label="Contact Name"
            name="contactName"
            required
            autoComplete="name"
            placeholder="Enter your name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            error={errors.contactName}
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
          <Select
            label="Event Type"
            name="eventType"
            required
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            options={EVENT_TYPE_OPTIONS}
            error={errors.eventType}
          />
          <Input
            label="Preferred Event Date"
            name="eventDate"
            type="date"
            required
            min={today}
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            error={errors.eventDate}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Estimated Guests"
            name="guestCount"
            required
            placeholder="e.g. 80–120 guests"
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            error={errors.guestCount}
          />
          <Select
            label="Time Preference (optional)"
            name="timePreference"
            value={timePreference}
            onChange={(e) => setTimePreference(e.target.value)}
            options={TIME_PREFERENCE_OPTIONS}
          />
        </div>

        <Textarea
          label="Event Requirements & Notes (optional)"
          name="requirements"
          maxLength={500}
          currentLength={requirements.length}
          placeholder="Seating preferences, guest-room stay needs, or questions for our team"
          helperText="Do not include sensitive personal or payment details."
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          error={errors.requirements}
        />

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
          <Button type="button" variant="ghost" size="lg" onClick={handleCopy}>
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
              Your event enquiry has been sent directly to the Sagasraa admin panel.
            </p>
            <p className="text-xs text-graphite">
              Our team will review your event details and reach out shortly to confirm
              availability.
            </p>
          </div>
        )}

        {preparedUrl && (
          <div
            role="status"
            className="rounded-control border border-status-success/30 bg-status-success/10 p-4 text-sm text-charcoal space-y-2"
          >
            <p className="font-medium">
              WhatsApp will open with your banquet enquiry prepared. Please review and
              press Send to reach the Sagasraa team.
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
              Prefer a direct call?{" "}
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
