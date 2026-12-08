import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { sanitizePlainText } from "@/lib/sanitize";

// Simple in-memory per-IP rate limiter for public enquiry logging
const rateBucket = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const directSubmit = body.directSubmit === true;
  if (
    !isSupabaseConfigured() ||
    (!directSubmit && process.env.NEXT_PUBLIC_STORE_ENQUIRIES !== "true")
  ) {
    return NextResponse.json({ stored: false }, { status: 200 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const entry = rateBucket.get(ip);

  if (entry && entry.resetAt > now) {
    if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
      return NextResponse.json(
        { error: "Too many enquiry requests. Please try again shortly." },
        { status: 429 }
      );
    }
    entry.count += 1;
  } else {
    rateBucket.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  }

  const enquiryType = body.enquiryType === "banquet" ? "banquet" : "room";
  const guestName = sanitizePlainText(body.guestName, 100);

  if (guestName.length < 2) {
    return NextResponse.json({ error: "Invalid guest name." }, { status: 400 });
  }

  try {
    const adminClient = createSupabaseAdminClient();
    const { error } = await adminClient.from("enquiries").insert({
      enquiry_type: enquiryType,
      guest_name: guestName,
      payload: typeof body.payload === "object" && body.payload ? body.payload : {},
      consent_recorded: true,
    });

    if (error) {
      return NextResponse.json(
        { stored: false, error: "Could not save enquiry. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ stored: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { stored: false, error: "Could not save enquiry. Please try again." },
      { status: 500 }
    );
  }
}
