import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, logAdminAudit } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
} from "@/lib/validation";
import { sanitizeFocalPoint, sanitizePlainText } from "@/lib/sanitize";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("media_assets")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ assets: data ?? [] });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const displayTitle = sanitizePlainText(String(formData.get("display_title") || ""), 120);
  const altText = sanitizePlainText(String(formData.get("alt_text") || ""), 220);
  const caption = sanitizePlainText(String(formData.get("caption") || ""), 280);
  const category = sanitizePlainText(String(formData.get("category") || "Other"), 40);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return NextResponse.json(
      { error: "Unsupported format. Upload JPEG, PNG, WebP, or AVIF images only." },
      { status: 400 }
    );
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image exceeds the 10 MB maximum upload limit." },
      { status: 400 }
    );
  }

  const safeBase = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const slug = `${safeBase.replace(/\.[^.]+$/, "")}-${Date.now()}`;
  const ext = file.type.split("/")[1] || "webp";
  const storagePath = `uploads/${slug}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("site-media")
    .upload(storagePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Storage upload failed: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const { data: urlData } = supabase.storage
    .from("site-media")
    .getPublicUrl(storagePath);

  const { data: created, error: dbError } = await supabase
    .from("media_assets")
    .insert({
      slug,
      original_filename: file.name,
      display_title: displayTitle || file.name.replace(/\.[^.]+$/, ""),
      alt_text: altText || displayTitle || "Sagasraa property photograph",
      caption: caption || null,
      category,
      storage_path: storagePath,
      public_url: urlData.publicUrl,
      mime_type: file.type,
      file_size_bytes: file.size,
      focal_point: "50% 50%",
      is_published: true,
      uploaded_by: session.userId,
    })
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  await logAdminAudit({
    adminId: session.userId,
    action: "media.upload",
    entityType: "media_asset",
    entityId: created.id,
    summary: `Uploaded ${file.name} (${category})`,
  });

  revalidatePath("/gallery");
  return NextResponse.json({ asset: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const body = (await request.json()) as {
    id: string;
    display_title?: string;
    alt_text?: string;
    caption?: string | null;
    category?: string;
    focal_point?: string;
    is_published?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: "Asset ID is required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (body.display_title !== undefined) {
    updates.display_title = sanitizePlainText(body.display_title, 120);
  }
  if (body.alt_text !== undefined) {
    updates.alt_text = sanitizePlainText(body.alt_text, 220);
  }
  if (body.caption !== undefined) {
    updates.caption = body.caption ? sanitizePlainText(body.caption, 280) : null;
  }
  if (body.category !== undefined) {
    updates.category = sanitizePlainText(body.category, 40);
  }
  if (body.focal_point !== undefined) {
    updates.focal_point = sanitizeFocalPoint(body.focal_point);
  }
  if (body.is_published !== undefined) {
    updates.is_published = Boolean(body.is_published);
  }

  const { data, error } = await supabase
    .from("media_assets")
    .update(updates)
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/gallery");
  revalidatePath("/");
  return NextResponse.json({ asset: data });
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing asset id." }, { status: 400 });
  }

  // Prevent deletion of assets currently referenced by published sections or rooms
  const [{ count: sectionRefs }, { count: roomRefs }] = await Promise.all([
    supabase
      .from("page_sections")
      .select("id", { count: "exact", head: true })
      .or(`primary_media_id.eq.${id},secondary_media_id.eq.${id}`),
    supabase
      .from("room_categories")
      .select("id", { count: "exact", head: true })
      .eq("cover_media_id", id),
  ]);

  if ((sectionRefs ?? 0) > 0 || (roomRefs ?? 0) > 0) {
    return NextResponse.json(
      {
        error:
          "This image is currently assigned to a page section or room record. Replace its assignment before deleting.",
      },
      { status: 409 }
    );
  }

  const { data: asset } = await supabase
    .from("media_assets")
    .select("storage_path, original_filename")
    .eq("id", id)
    .single();

  if (asset?.storage_path) {
    await supabase.storage.from("site-media").remove([asset.storage_path]);
  }

  const { error } = await supabase.from("media_assets").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAudit({
    adminId: session.userId,
    action: "media.delete",
    entityType: "media_asset",
    entityId: id,
    summary: `Deleted media asset ${asset?.original_filename ?? id}`,
  });

  revalidatePath("/gallery");
  return NextResponse.json({ ok: true });
}
