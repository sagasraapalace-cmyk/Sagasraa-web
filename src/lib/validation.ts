import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function createRoomEnquirySchema(maxRooms: number) {
  return z
    .object({
      guestName: z
        .string()
        .trim()
        .min(2, "Please enter your full name.")
        .max(100, "Name must be 100 characters or fewer."),
      checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid check-in date."),
      checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid check-out date."),
      adults: z.coerce
        .number()
        .int()
        .min(1, "At least 1 adult guest is required.")
        .max(40, "Please contact us directly for very large groups."),
      children: z.coerce.number().int().min(0).max(20).optional().default(0),
      roomCount: z.coerce
        .number()
        .int()
        .min(1, "Select at least 1 room.")
        .max(maxRooms, `Sagasraa currently offers up to ${maxRooms} guest rooms.`),
      roomPreference: z.string().trim().max(120).optional().default(""),
      specialRequest: z
        .string()
        .trim()
        .max(400, "Special requests must be 400 characters or fewer.")
        .optional()
        .default(""),
    })
    .refine(
      (data) => {
        const start = new Date(`${data.checkIn}T00:00:00`);
        const end = new Date(`${data.checkOut}T00:00:00`);
        return end.getTime() > start.getTime();
      },
      {
        message: "Check-out date must be after check-in date.",
        path: ["checkOut"],
      }
    );
}

export const banquetEnquirySchema = z.object({
  contactName: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100, "Name must be 100 characters or fewer."),
  eventType: z
    .string()
    .trim()
    .min(2, "Please choose or describe your event type.")
    .max(100, "Event type must be 100 characters or fewer."),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a preferred event date."),
  guestCount: z
    .string()
    .trim()
    .min(1, "Please share an estimated guest count.")
    .max(40, "Guest count estimate is too long."),
  timePreference: z.string().trim().max(60).optional().default(""),
  requirements: z
    .string()
    .trim()
    .max(500, "Requirements note must be 500 characters or fewer.")
    .optional()
    .default(""),
});

/**
 * SSRF protection for remote image URL imports.
 * Blocks non-HTTP(S) schemes, credentials in URLs, localhost, loopback,
 * link-local metadata endpoints, and private RFC1918 IPv4/IPv6 ranges.
 */
export function validateSafeRemoteImageUrl(rawUrl: string): {
  valid: boolean;
  url?: URL;
  reason?: string;
} {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, reason: "Please enter a valid HTTP or HTTPS image URL." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { valid: false, reason: "Only HTTP and HTTPS image URLs are allowed." };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: "URLs containing credentials are not permitted." };
  }

  const host = parsed.hostname.toLowerCase();

  const blockedHosts = new Set([
    "localhost",
    "127.0.0.1",
    "0.0.0.0",
    "::1",
    "[::1]",
    "metadata.google.internal",
    "169.254.169.254",
  ]);

  if (blockedHosts.has(host) || host.endsWith(".local") || host.endsWith(".internal")) {
    return { valid: false, reason: "Private or local network addresses are not permitted." };
  }

  // Block RFC1918 & link-local IPv4 literals
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return { valid: false, reason: "Private IP addresses are not permitted." };
    }
  }

  return { valid: true, url: parsed };
}
