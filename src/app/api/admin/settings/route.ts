import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, logAdminAudit } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sanitizePlainText, sanitizeSafeHref } from "@/lib/sanitize";
import {
  ALLOWED_EVENT_PLACEHOLDERS,
  ALLOWED_ROOM_PLACEHOLDERS,
  isValidWhatsAppNumber,
  normalizeWhatsAppNumber,
  validateTemplatePlaceholders,
} from "@/lib/whatsapp";

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createSupabaseAdminClient();

  const body = await request.json();

  // 1. Site / Contact / Navigation / Theme updates
  if (body.site) {
    const s = body.site;
    const rawWa = s.whatsapp_number ? normalizeWhatsAppNumber(s.whatsapp_number) : null;
    if (rawWa && !isValidWhatsAppNumber(rawWa)) {
      return NextResponse.json(
        { error: "WhatsApp number must contain 8 to 15 digits including country code." },
        { status: 400 }
      );
    }

    const rawEventWa = s.event_whatsapp_number
      ? normalizeWhatsAppNumber(s.event_whatsapp_number)
      : null;
    if (rawEventWa && !isValidWhatsAppNumber(rawEventWa)) {
      return NextResponse.json(
        { error: "Event WhatsApp number must contain 8 to 15 digits including country code." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = { updated_by: session.userId || null };
    if (s.whatsapp_number !== undefined) updates.whatsapp_number = rawWa;
    if (s.event_whatsapp_number !== undefined) updates.event_whatsapp_number = rawEventWa;
    if (s.primary_phone !== undefined)
      updates.primary_phone = sanitizePlainText(s.primary_phone, 32) || null;
    if (s.public_email !== undefined)
      updates.public_email = sanitizePlainText(s.public_email, 120) || null;
    if (s.street_address !== undefined)
      updates.street_address = sanitizePlainText(s.street_address, 180) || null;
    if (s.city !== undefined) updates.city = sanitizePlainText(s.city, 80) || null;
    if (s.state_region !== undefined)
      updates.state_region = sanitizePlainText(s.state_region, 80) || null;
    if (s.postal_code !== undefined)
      updates.postal_code = sanitizePlainText(s.postal_code, 24) || null;
    if (s.country !== undefined) updates.country = sanitizePlainText(s.country, 80) || null;
    if (s.map_url !== undefined)
      updates.map_url = s.map_url ? sanitizeSafeHref(s.map_url) : null;
    if (Array.isArray(s.navigation_items)) {
      updates.navigation_items = s.navigation_items
        .map((item: { label: string; href: string; visible: boolean }) => ({
          label: sanitizePlainText(item.label, 40),
          href: sanitizeSafeHref(item.href) ?? "/",
          visible: Boolean(item.visible),
        }))
        .filter((i: { label: string }) => i.label.length > 0);
    }
    if (s.theme_tokens && typeof s.theme_tokens === "object") {
      updates.theme_tokens = s.theme_tokens;
    }

    const { error } = await supabase.from("site_settings").update(updates).eq("id", 1);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // 2. WhatsApp Message Template updates
  if (body.enquiry) {
    const e = body.enquiry;
    if (typeof e.room_message_template === "string") {
      const check = validateTemplatePlaceholders(
        e.room_message_template,
        ALLOWED_ROOM_PLACEHOLDERS
      );
      if (!check.valid) {
        return NextResponse.json(
          {
            error: `Unsupported room template placeholder(s): ${check.unknownPlaceholders.join(", ")}`,
          },
          { status: 400 }
        );
      }
    }

    if (typeof e.event_message_template === "string") {
      const check = validateTemplatePlaceholders(
        e.event_message_template,
        ALLOWED_EVENT_PLACEHOLDERS
      );
      if (!check.valid) {
        return NextResponse.json(
          {
            error: `Unsupported event template placeholder(s): ${check.unknownPlaceholders.join(", ")}`,
          },
          { status: 400 }
        );
      }
    }

    const { error } = await supabase
      .from("enquiry_settings")
      .update({
        room_cta_enabled: e.room_cta_enabled !== false,
        event_cta_enabled: e.event_cta_enabled !== false,
        store_enquiries_in_db: Boolean(e.store_enquiries_in_db),
        room_message_template: e.room_message_template,
        event_message_template: e.event_message_template,
        updated_by: session.userId || null,
      })
      .eq("id", 1);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAudit({
    adminId: session.userId,
    action: "settings.update",
    entityType: "site_settings",
    entityId: "1",
    summary: "Updated site, WhatsApp, navigation, or theme settings",
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
