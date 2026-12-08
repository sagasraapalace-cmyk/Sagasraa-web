import {
  DEFAULT_EVENT_WHATSAPP_TEMPLATE,
  DEFAULT_ROOM_WHATSAPP_TEMPLATE,
} from "./defaults/initial-content";

export const ALLOWED_ROOM_PLACEHOLDERS = [
  "guest_name",
  "check_in",
  "check_out",
  "nights",
  "guest_count",
  "room_count",
  "room_preference",
  "special_request",
] as const;

export const ALLOWED_EVENT_PLACEHOLDERS = [
  "contact_name",
  "event_type",
  "event_date",
  "guest_count",
  "time_preference",
  "requirements",
] as const;

export interface RoomEnquiryValues {
  guestName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children?: number;
  roomCount: number;
  roomPreference?: string;
  specialRequest?: string;
}

export interface EventEnquiryValues {
  contactName: string;
  eventType: string;
  eventDate: string;
  guestCount: string;
  timePreference?: string;
  requirements?: string;
}

/**
 * Strips all non-digit characters so the number matches wa.me international format
 * (country calling code + local digits, no +, spaces, hyphens, or brackets).
 */
export function normalizeWhatsAppNumber(raw?: string | null): string {
  if (!raw) return "";
  return raw.replace(/\D/g, "");
}

/**
 * Validates that a normalized international WhatsApp number has 8 to 15 digits
 * per ITU-T E.164 guidelines.
 */
export function isValidWhatsAppNumber(raw?: string | null): boolean {
  const digits = normalizeWhatsAppNumber(raw);
  return /^\d{8,15}$/.test(digits);
}

/**
 * Validates that every `{placeholder}` in an admin-edited template belongs to
 * the allowed placeholder set for that enquiry type.
 */
export function validateTemplatePlaceholders(
  template: string,
  allowed: readonly string[]
): { valid: boolean; unknownPlaceholders: string[] } {
  const matches = template.matchAll(/\{([a-zA-Z0-9_]+)\}/g);
  const unknown = new Set<string>();
  for (const match of matches) {
    const key = match[1];
    if (!allowed.includes(key)) {
      unknown.add(key);
    }
  }
  return {
    valid: unknown.size === 0,
    unknownPlaceholders: Array.from(unknown),
  };
}

function interpolateTemplate(
  template: string,
  values: Record<string, string>
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key: string) => {
    return key in values ? values[key] : "Not specified";
  });
}

export function buildRoomWhatsAppMessage(
  values: RoomEnquiryValues,
  customTemplate?: string | null
): string {
  const template =
    customTemplate && customTemplate.trim().length > 0
      ? customTemplate
      : DEFAULT_ROOM_WHATSAPP_TEMPLATE;

  const guestSummary =
    values.children && values.children > 0
      ? `${values.adults} adult${values.adults === 1 ? "" : "s"}, ${values.children} child${values.children === 1 ? "" : "ren"}`
      : `${values.adults} adult${values.adults === 1 ? "" : "s"}`;

  return interpolateTemplate(template, {
    guest_name: values.guestName.trim(),
    check_in: values.checkIn,
    check_out: values.checkOut,
    nights: String(values.nights),
    guest_count: guestSummary,
    room_count: String(values.roomCount),
    room_preference: values.roomPreference?.trim() || "Not specified",
    special_request: values.specialRequest?.trim() || "None",
  });
}

export function buildEventWhatsAppMessage(
  values: EventEnquiryValues,
  customTemplate?: string | null
): string {
  const template =
    customTemplate && customTemplate.trim().length > 0
      ? customTemplate
      : DEFAULT_EVENT_WHATSAPP_TEMPLATE;

  return interpolateTemplate(template, {
    contact_name: values.contactName.trim(),
    event_type: values.eventType.trim(),
    event_date: values.eventDate,
    guest_count: values.guestCount.trim(),
    time_preference: values.timePreference?.trim() || "Not specified",
    requirements: values.requirements?.trim() || "Not specified",
  });
}

/**
 * Constructs the official https://wa.me/ deep link with safely URL-encoded text.
 * Returns null if the destination number is missing or invalid.
 */
export function buildWhatsAppUrl(
  rawNumber: string | null | undefined,
  message: string
): string | null {
  const digits = normalizeWhatsAppNumber(rawNumber);
  if (!isValidWhatsAppNumber(digits)) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
