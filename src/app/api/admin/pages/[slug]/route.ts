import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, logAdminAudit } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sanitizePlainText, sanitizeSafeHref } from "@/lib/sanitize";
import type { SectionContent } from "@/types/cms";

interface IncomingSectionUpdate {
  id: string;
  display_order: number;
  is_visible: boolean;
  primary_media_id?: string | null;
  secondary_media_id?: string | null;
  draft_content: SectionContent;
  expected_updated_at?: string;
}

function sanitizeSectionContent(raw: SectionContent): SectionContent {
  return {
    eyebrow: raw.eyebrow ? sanitizePlainText(raw.eyebrow, 80) : undefined,
    heading: raw.heading ? sanitizePlainText(raw.heading, 180) : undefined,
    subheading: raw.subheading ? sanitizePlainText(raw.subheading, 360) : undefined,
    body: raw.body ? sanitizePlainText(raw.body, 2000) : undefined,
    caption: raw.caption ? sanitizePlainText(raw.caption, 280) : undefined,
    note: raw.note ? sanitizePlainText(raw.note, 280) : undefined,
    primaryCtaLabel: raw.primaryCtaLabel
      ? sanitizePlainText(raw.primaryCtaLabel, 60)
      : undefined,
    primaryCtaHref: raw.primaryCtaHref
      ? (sanitizeSafeHref(raw.primaryCtaHref) ?? "/")
      : undefined,
    secondaryCtaLabel: raw.secondaryCtaLabel
      ? sanitizePlainText(raw.secondaryCtaLabel, 60)
      : undefined,
    secondaryCtaHref: raw.secondaryCtaHref
      ? (sanitizeSafeHref(raw.secondaryCtaHref) ?? "/")
      : undefined,
    primaryMediaSlug: raw.primaryMediaSlug
      ? sanitizePlainText(raw.primaryMediaSlug, 120)
      : undefined,
    secondaryMediaSlug: raw.secondaryMediaSlug
      ? sanitizePlainText(raw.secondaryMediaSlug, 120)
      : undefined,
  };
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const supabase = createSupabaseAdminClient();

  const body = (await request.json()) as {
    action: "save_draft" | "publish";
    sections: IncomingSectionUpdate[];
    seo_title?: string;
    seo_description?: string;
  };

  if (!Array.isArray(body.sections)) {
    return NextResponse.json({ error: "Invalid sections payload" }, { status: 400 });
  }

  const visibleCount = body.sections.filter((s) => s.is_visible).length;
  if (body.action === "publish" && visibleCount === 0) {
    return NextResponse.json(
      { error: "Cannot publish a page with zero visible sections." },
      { status: 400 }
    );
  }

  const { data: page } = await supabase
    .from("pages")
    .select("id, slug")
    .eq("slug", slug)
    .single();

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  for (const section of body.sections) {
    const cleanDraft = sanitizeSectionContent(section.draft_content);
    const updatePayload: Record<string, unknown> = {
      display_order: section.display_order,
      is_visible: section.is_visible,
      primary_media_id: section.primary_media_id ?? null,
      secondary_media_id: section.secondary_media_id ?? null,
      draft_content: cleanDraft,
      has_unpublished_changes: body.action === "save_draft",
      updated_by: session.userId || null,
    };

    if (body.action === "publish") {
      updatePayload.published_content = cleanDraft;
    }

    const { error } = await supabase
      .from("page_sections")
      .update(updatePayload)
      .eq("id", section.id)
      .eq("page_id", page.id);

    if (error) {
      return NextResponse.json(
        { error: `Failed to update section: ${error.message}` },
        { status: 500 }
      );
    }
  }

  const pageUpdates: Record<string, unknown> = {
    updated_by: session.userId || null,
  };
  if (body.seo_title !== undefined) {
    pageUpdates.seo_title = sanitizePlainText(body.seo_title, 120) || null;
  }
  if (body.seo_description !== undefined) {
    pageUpdates.seo_description = sanitizePlainText(body.seo_description, 260) || null;
  }
  if (body.action === "publish") {
    pageUpdates.status = "published";
    pageUpdates.published_at = new Date().toISOString();
  }

  await supabase.from("pages").update(pageUpdates).eq("id", page.id);

  await logAdminAudit({
    adminId: session.userId,
    action: body.action === "publish" ? "page.publish" : "page.save_draft",
    entityType: "page",
    entityId: page.id,
    summary: `${body.action === "publish" ? "Published" : "Saved draft for"} page /${slug}`,
  });

  if (body.action === "publish") {
    revalidatePath(slug === "home" ? "/" : `/${slug}`);
    revalidatePath("/");
  }

  return NextResponse.json({
    ok: true,
    action: body.action,
    savedAt: new Date().toISOString(),
  });
}
