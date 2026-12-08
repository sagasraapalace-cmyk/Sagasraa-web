import test from "node:test";
import assert from "node:assert/strict";

function sanitizePlainText(input, maxLength = 2000) {
  if (!input) return "";
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

function sanitizeSafeHref(href) {
  if (!href) return null;
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return ["https:", "http:", "mailto:", "tel:"].includes(parsed.protocol)
      ? trimmed
      : null;
  } catch {
    return null;
  }
}

test("sanitizePlainText strips HTML tags to prevent stored XSS", () => {
  assert.equal(
    sanitizePlainText("<script>alert(1)</script>Welcome to Sagasraa"),
    "alert(1)Welcome to Sagasraa"
  );
  assert.equal(sanitizePlainText("<b>Warm Ivory</b>"), "Warm Ivory");
});

test("sanitizeSafeHref rejects javascript:, data:, and protocol-relative URLs", () => {
  assert.equal(sanitizeSafeHref("javascript:alert(1)"), null);
  assert.equal(sanitizeSafeHref("data:text/html,<h1>x</h1>"), null);
  assert.equal(sanitizeSafeHref("//evil.example.com"), null);
  assert.equal(sanitizeSafeHref("/banquet"), "/banquet");
  assert.equal(sanitizeSafeHref("https://sagasraa.com"), "https://sagasraa.com");
  assert.equal(sanitizeSafeHref("tel:+919840012345"), "tel:+919840012345");
});
