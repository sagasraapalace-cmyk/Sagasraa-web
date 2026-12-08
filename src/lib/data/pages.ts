import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { DEFAULT_HOME_SECTIONS } from "@/lib/defaults/initial-content";
import type { PageRecord, PageSection } from "@/types/database";

export async function getAllPages(): Promise<PageRecord[]> {
  if (!isSupabaseConfigured()) {
    return [
      { id: "page-home", slug: "home", title: "Home", seo_title: "Sagasraa — A Place to Gather, Celebrate and Stay", seo_description: null, og_media_id: null, status: "published", show_in_nav: true, published_at: null, updated_at: new Date().toISOString() },
      { id: "page-banquet", slug: "banquet", title: "Banquet Hall", seo_title: "Banquet Hall | Sagasraa", seo_description: null, og_media_id: null, status: "published", show_in_nav: true, published_at: null, updated_at: new Date().toISOString() },
      { id: "page-rooms", slug: "rooms", title: "Rooms", seo_title: "Guest Rooms | Sagasraa", seo_description: null, og_media_id: null, status: "published", show_in_nav: true, published_at: null, updated_at: new Date().toISOString() },
      { id: "page-gallery", slug: "gallery", title: "Gallery", seo_title: "Property Gallery | Sagasraa", seo_description: null, og_media_id: null, status: "published", show_in_nav: true, published_at: null, updated_at: new Date().toISOString() },
      { id: "page-about", slug: "about", title: "About", seo_title: "About Sagasraa", seo_description: null, og_media_id: null, status: "published", show_in_nav: true, published_at: null, updated_at: new Date().toISOString() },
      { id: "page-contact", slug: "contact", title: "Contact", seo_title: "Contact | Sagasraa", seo_description: null, og_media_id: null, status: "published", show_in_nav: true, published_at: null, updated_at: new Date().toISOString() },
    ];
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase.from("pages").select("*").order("slug");
    return (data as PageRecord[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPageWithSections(
  slug: string,
  options?: { includeDrafts?: boolean }
): Promise<{ page: PageRecord | null; sections: PageSection[] }> {
  const fallbackSections = slug === "home" ? DEFAULT_HOME_SECTIONS : [];

  if (!isSupabaseConfigured()) {
    return {
      page: {
        id: `page-${slug}`,
        slug,
        title: slug.charAt(0).toUpperCase() + slug.slice(1),
        seo_title: null,
        seo_description: null,
        og_media_id: null,
        status: "published",
        show_in_nav: true,
        published_at: null,
        updated_at: new Date().toISOString(),
      },
      sections: fallbackSections,
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { page: null, sections: fallbackSections };

    const { data: page } = await supabase
      .from("pages")
      .select("*")
      .eq("slug", slug)
      .single();

    if (!page) return { page: null, sections: fallbackSections };

    let query = supabase
      .from("page_sections")
      .select("*")
      .eq("page_id", page.id)
      .order("display_order", { ascending: true });

    if (!options?.includeDrafts) {
      query = query.eq("is_visible", true).not("published_content", "is", null);
    }

    const { data: sections } = await query;
    const resolved =
      sections && sections.length > 0
        ? (sections as PageSection[])
        : fallbackSections;

    return { page: page as PageRecord, sections: resolved };
  } catch {
    return { page: null, sections: fallbackSections };
  }
}
