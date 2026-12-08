import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  DEFAULT_ENQUIRY_SETTINGS,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/defaults/initial-content";
import type { EnquirySettings, SiteSettings } from "@/types/database";

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SITE_SETTINGS;

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_SITE_SETTINGS;

    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return data as SiteSettings;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getEnquirySettings(): Promise<EnquirySettings> {
  if (!isSupabaseConfigured()) return DEFAULT_ENQUIRY_SETTINGS;

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_ENQUIRY_SETTINGS;

    const { data, error } = await supabase
      .from("enquiry_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (error || !data) return DEFAULT_ENQUIRY_SETTINGS;
    return data as EnquirySettings;
  } catch {
    return DEFAULT_ENQUIRY_SETTINGS;
  }
}
