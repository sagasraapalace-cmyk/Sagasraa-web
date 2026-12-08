import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { INITIAL_MEDIA_CATALOG } from "@/lib/defaults/media-catalog";
import type { MediaAsset } from "@/types/database";

export async function getPublishedMediaAssets(): Promise<MediaAsset[]> {
  if (!isSupabaseConfigured()) return INITIAL_MEDIA_CATALOG;

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return INITIAL_MEDIA_CATALOG;

    const { data, error } = await supabase
      .from("media_assets")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) return INITIAL_MEDIA_CATALOG;
    return data as MediaAsset[];
  } catch {
    return INITIAL_MEDIA_CATALOG;
  }
}

export async function getAllMediaAssetsAdmin(): Promise<MediaAsset[]> {
  if (!isSupabaseConfigured()) return INITIAL_MEDIA_CATALOG;

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return INITIAL_MEDIA_CATALOG;

    const { data, error } = await supabase
      .from("media_assets")
      .select("*")
      .order("display_order", { ascending: true });

    if (error || !data) return INITIAL_MEDIA_CATALOG;
    return data as MediaAsset[];
  } catch {
    return INITIAL_MEDIA_CATALOG;
  }
}

export function buildMediaLookup(assets: MediaAsset[]) {
  const byId = new Map<string, MediaAsset>();
  const bySlug = new Map<string, MediaAsset>();
  for (const asset of assets) {
    byId.set(asset.id, asset);
    bySlug.set(asset.slug, asset);
  }
  return { byId, bySlug };
}
