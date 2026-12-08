import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, logAdminAudit } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  validateSafeRemoteImageUrl,
} from "@/lib/validation";
import { sanitizePlainText } from "@/lib/sanitize";

/**
 * Server-side SSRF-protected remote image URL validator & importer.
 * Fetches the remote image with a strict timeout and size cap, verifies the
 * response Content-Type, and stores a controlled copy in Supabase Storage.
 */
export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();

  const body = (await request.json()) as {
    url: string;
    display_title?: string;
    alt_text?: string;
    category?: string;
  };

  const validation = validateSafeRemoteImageUrl(body.url ?? "");
  if (!validation.valid || !validation.url) {
    return NextResponse.json(
      { error: validation.reason ?? "Invalid image URL." },
      { status: 400 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const upstream = await fetch(validation.url.toString(), {
      signal: controller.signal,
      redirect: "follow",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Remote server responded with status ${upstream.status}.` },
        { status: 400 }
      );
    }

    const contentType = (upstream.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        contentType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      return NextResponse.json(
        {
          error:
            "The pasted URL does not return a supported image (JPEG, PNG, WebP, or AVIF). Upload the file directly instead.",
        },
        { status: 400 }
      );
    }

    const buffer = await upstream.arrayBuffer();
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_IMAGE_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Remote image is empty or exceeds the 10 MB limit." },
        { status: 400 }
      );
    }

    const ext = contentType.split("/")[1] || "jpg";
    const slug = `imported-${Date.now()}`;
    const storagePath = `imported/${slug}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("site-media")
      .upload(storagePath, buffer, { contentType, upsert: false });

    if (uploadError) {
      return NextResponse.json(
        { error: `Failed to import into Supabase Storage: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage
      .from("site-media")
      .getPublicUrl(storagePath);

    const title =
      sanitizePlainText(body.display_title, 120) || "Imported Property Image";
    const alt = sanitizePlainText(body.alt_text, 220) || title;
    const category = sanitizePlainText(body.category || "Other", 40);

    const { data: created, error: dbError } = await supabase
      .from("media_assets")
      .insert({
        slug,
        original_filename: `${slug}.${ext}`,
        display_title: title,
        alt_text: alt,
        category,
        storage_path: storagePath,
        public_url: urlData.publicUrl,
        mime_type: contentType,
        file_size_bytes: buffer.byteLength,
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
      action: "media.import_url",
      entityType: "media_asset",
      entityId: created.id,
      summary: `Imported remote image into site-media (${category})`,
    });

    revalidatePath("/gallery");
    return NextResponse.json({ asset: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not fetch the remote image safely within timeout. Please download and upload the file directly.",
      },
      { status: 400 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
