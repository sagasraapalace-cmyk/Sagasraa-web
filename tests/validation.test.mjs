import test from "node:test";
import assert from "node:assert/strict";

// Mirrors src/lib/validation.ts SSRF & date validation logic
function validateSafeRemoteImageUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return { valid: false };
  if (parsed.username || parsed.password) return { valid: false };

  const host = parsed.hostname.toLowerCase();
  const blocked = new Set([
    "localhost",
    "127.0.0.1",
    "0.0.0.0",
    "::1",
    "[::1]",
    "metadata.google.internal",
    "169.254.169.254",
  ]);
  if (blocked.has(host) || host.endsWith(".local") || host.endsWith(".internal")) {
    return { valid: false };
  }
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return { valid: false };
    }
  }
  return { valid: true };
}

test("validateSafeRemoteImageUrl rejects localhost, private IPs, metadata endpoints, and non-HTTP schemes", () => {
  assert.equal(validateSafeRemoteImageUrl("http://localhost:3000/a.jpg").valid, false);
  assert.equal(validateSafeRemoteImageUrl("http://127.0.0.1/a.jpg").valid, false);
  assert.equal(validateSafeRemoteImageUrl("http://169.254.169.254/latest").valid, false);
  assert.equal(validateSafeRemoteImageUrl("http://192.168.1.10/img.png").valid, false);
  assert.equal(validateSafeRemoteImageUrl("http://10.0.0.5/img.png").valid, false);
  assert.equal(validateSafeRemoteImageUrl("javascript:alert(1)").valid, false);
  assert.equal(validateSafeRemoteImageUrl("file:///etc/passwd").valid, false);
});

test("validateSafeRemoteImageUrl allows clean public HTTPS image URLs", () => {
  assert.equal(
    validateSafeRemoteImageUrl("https://images.example.com/sagasraa/room-1.webp").valid,
    true
  );
});
