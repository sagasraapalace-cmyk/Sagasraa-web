import test from "node:test";
import assert from "node:assert/strict";

// Mirrors src/lib/whatsapp.ts core logic for zero-dependency Node test runner verification
function normalizeWhatsAppNumber(raw) {
  if (!raw) return "";
  return String(raw).replace(/\D/g, "");
}

function isValidWhatsAppNumber(raw) {
  return /^\d{8,15}$/.test(normalizeWhatsAppNumber(raw));
}

function buildWhatsAppUrl(rawNumber, message) {
  const digits = normalizeWhatsAppNumber(rawNumber);
  if (!isValidWhatsAppNumber(digits)) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function validateTemplatePlaceholders(template, allowed) {
  const matches = template.matchAll(/\{([a-zA-Z0-9_]+)\}/g);
  const unknown = new Set();
  for (const m of matches) {
    if (!allowed.includes(m[1])) unknown.add(m[1]);
  }
  return { valid: unknown.size === 0, unknownPlaceholders: Array.from(unknown) };
}

test("normalizeWhatsAppNumber strips +, spaces, hyphens, and brackets", () => {
  assert.equal(normalizeWhatsAppNumber("+91 98400-12345"), "919840012345");
  assert.equal(normalizeWhatsAppNumber("(91) 98400 12345"), "919840012345");
  assert.equal(normalizeWhatsAppNumber(null), "");
});

test("isValidWhatsAppNumber enforces E.164 digit length", () => {
  assert.equal(isValidWhatsAppNumber("919840012345"), true);
  assert.equal(isValidWhatsAppNumber("12345"), false);
  assert.equal(isValidWhatsAppNumber(""), false);
});

test("buildWhatsAppUrl encodes spaces, punctuation, and line breaks safely", () => {
  const msg = "Hello Sagasraa Team,\nRooms: 2 & Guest: O'Connor";
  const url = buildWhatsAppUrl("+91 98400 12345", msg);
  assert.ok(url?.startsWith("https://wa.me/919840012345?text="));
  assert.equal(decodeURIComponent(url.split("?text=")[1]), msg);
  assert.equal(buildWhatsAppUrl("", msg), null);
});

test("validateTemplatePlaceholders detects unsupported placeholders", () => {
  const allowed = ["guest_name", "check_in", "check_out"];
  assert.deepEqual(
    validateTemplatePlaceholders("Hi {guest_name}, {check_in} to {check_out}", allowed),
    { valid: true, unknownPlaceholders: [] }
  );
  assert.deepEqual(
    validateTemplatePlaceholders("Hi {guest_name}, {fake_field}", allowed),
    { valid: false, unknownPlaceholders: ["fake_field"] }
  );
});
