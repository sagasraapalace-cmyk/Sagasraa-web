import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { RoomCategory } from "@/types/database";

export async function getPublishedRoomCategories(): Promise<RoomCategory[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("room_categories")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true });

    if (error || !data) return [];
    return data as RoomCategory[];
  } catch {
    return [];
  }
}

export async function getAllRoomCategoriesAdmin(): Promise<RoomCategory[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    const { data } = await supabase
      .from("room_categories")
      .select("*")
      .order("display_order", { ascending: true });

    return (data as RoomCategory[]) ?? [];
  } catch {
    return [];
  }
}
