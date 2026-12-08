import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, logAdminAudit } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sanitizePlainText } from "@/lib/sanitize";

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createSupabaseAdminClient();

  const body = await request.json();

  const payload = {
    title: sanitizePlainText(body.title, 120) || "The Banquet Hall",
    intro_copy: sanitizePlainText(body.intro_copy, 1000),
    lead_media_id: body.lead_media_id || null,
    verified_capacity: body.verified_capacity
      ? sanitizePlainText(body.verified_capacity, 80)
      : null,
    verified_dimensions: body.verified_dimensions
      ? sanitizePlainText(body.verified_dimensions, 80)
      : null,
    verified_event_types: Array.isArray(body.verified_event_types)
      ? body.verified_event_types.map((v: string) => sanitizePlainText(v, 60)).filter(Boolean)
      : [],
    verified_policies: body.verified_policies
      ? sanitizePlainText(body.verified_policies, 1000)
      : null,
    specs_published: Boolean(body.specs_published),
    cta_enabled: body.cta_enabled !== false,
    updated_by: session.userId || null,
  };

  const { data, error } = await supabase
    .from("banquet_settings")
    .update(payload)
    .eq("id", 1)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    adminId: session.userId,
    action: "banquet.update",
    entityType: "banquet_settings",
    entityId: "1",
    summary: `Updated banquet hall settings (specs published: ${payload.specs_published})`,
  });

  revalidatePath("/banquet");
  return NextResponse.json({ banquet: data });
}
