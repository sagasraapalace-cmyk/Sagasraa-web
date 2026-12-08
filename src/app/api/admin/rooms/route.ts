import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, logAdminAudit } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sanitizePlainText } from "@/lib/sanitize";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createSupabaseAdminClient();

  const body = await request.json();
  const name = sanitizePlainText(body.name, 100);
  const shortDescription = sanitizePlainText(body.short_description, 320);

  if (!name || !shortDescription) {
    return NextResponse.json(
      { error: "Room category name and short description are required." },
      { status: 400 }
    );
  }

  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") + `-${Date.now().toString().slice(-4)}`;

  const { data, error } = await supabase
    .from("room_categories")
    .insert({
      slug,
      name,
      short_description: shortDescription,
      price_label: body.price_label ? sanitizePlainText(body.price_label, 60) : null,
      max_occupancy: body.max_occupancy ? Number(body.max_occupancy) : null,
      bed_configuration: body.bed_configuration
        ? sanitizePlainText(body.bed_configuration, 80)
        : null,
      cover_media_id: body.cover_media_id || null,
      status: body.status === "published" ? "published" : "draft",
      updated_by: session.userId || null,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    adminId: session.userId,
    action: "room_category.create",
    entityType: "room_category",
    entityId: data.id,
    summary: `Created room category ${name}`,
  });

  revalidatePath("/rooms");
  return NextResponse.json({ category: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createSupabaseAdminClient();

  const body = await request.json();

  if (body.total_guest_rooms !== undefined) {
    const count = Number(body.total_guest_rooms);
    if (!Number.isInteger(count) || count < 1 || count > 200) {
      return NextResponse.json({ error: "Invalid total room count." }, { status: 400 });
    }
    const { error } = await supabase
      .from("site_settings")
      .update({ total_guest_rooms: count, updated_by: session.userId || null })
      .eq("id", 1);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    revalidatePath("/rooms");
    revalidatePath("/");
    return NextResponse.json({ ok: true, total_guest_rooms: count });
  }

  if (body.id) {
    const { data, error } = await supabase
      .from("room_categories")
      .update({
        status: body.status === "published" ? "published" : "draft",
        price_label: body.price_label ? sanitizePlainText(body.price_label, 60) : null,
        updated_by: session.userId || null,
      })
      .eq("id", body.id)
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    revalidatePath("/rooms");
    return NextResponse.json({ category: data });
  }

  return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
}
