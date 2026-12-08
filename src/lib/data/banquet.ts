import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { DEFAULT_BANQUET_SETTINGS } from "@/lib/defaults/initial-content";
import type { BanquetSettings } from "@/types/database";

export async function getBanquetSettings(): Promise<BanquetSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_BANQUET_SETTINGS;

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_BANQUET_SETTINGS;

    const { data, error } = await supabase
      .from("banquet_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (error || !data) return DEFAULT_BANQUET_SETTINGS;
    return data as BanquetSettings;
  } catch {
    return DEFAULT_BANQUET_SETTINGS;
  }
}
