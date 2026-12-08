import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { EnquiryRecord } from "@/types/database";

export async function getAdminEnquiries(): Promise<EnquiryRecord[]> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];

  try {
    const supabase = createSupabaseAdminClient();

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
