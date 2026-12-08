/**
 * Strips HTML tags and control characters from user- or admin-supplied plain text
 * to prevent stored XSS while keeping natural punctuation intact.
 */
export function sanitizePlainText(input: string | null | undefined, maxLength = 2000): string {
  if (!input) return "";
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates that a navigation or external link uses only safe protocols
 * (relative path `/...`, `https:`, `http:`, `mailto:`, or `tel:`).
 * Rejects `javascript:`, `data:`, `vbscript:`, and protocol-relative `//`.
 */
export function sanitizeSafeHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const allowed = new Set(["https:", "http:", "mailto:", "tel:"]);
    if (allowed.has(parsed.protocol)) {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates CSS object-position focal point strings such as "50% 42%".
 */
export function sanitizeFocalPoint(input: string | null | undefined): string {
  if (!input) return "50% 50%";
  const trimmed = input.trim();
  if (/^\d{1,3}%\s+\d{1,3}%$/.test(trimmed)) {
    return trimmed;
  }
  return "50% 50%";
}
