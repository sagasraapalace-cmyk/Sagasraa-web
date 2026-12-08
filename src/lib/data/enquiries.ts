import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { EnquiryRecord } from "@/types/database";

export async function getAdminEnquiries(): Promise<EnquiryRecord[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error || !data) return [];
    return data as EnquiryRecord[];
  } catch {
    return [];
  }
}
