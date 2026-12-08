import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-session";
import { createSupabaseAdminClient } from "./admin";
import type { AdminProfile } from "@/types/database";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getAdminSession(): Promise<{
  userId: string;
  email: string;
  profile: AdminProfile;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const verified = await verifyAdminSessionToken(token);
  if (!verified) return null;

  const now = new Date().toISOString();
  return {
    userId: "",
    email: verified.email,
    profile: {
      id: "env-admin",
      email: verified.email,
      full_name: "Sagasraa Administrator",
      role: "owner",
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  };
}

/**
 * Server-side guard for protected `/admin` pages.
 * Redirects unauthenticated visitors to `/admin/login`.
 */
export async function requireAdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

/**
 * Appends a security-relevant event to `admin_audit_logs`.
 */
export async function logAdminAudit(params: {
  adminId: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
}) {
  try {
    const supabase = createSupabaseAdminClient();
    await supabase.from("admin_audit_logs").insert({
      admin_id: UUID_REGEX.test(params.adminId) ? params.adminId : null,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      summary: params.summary,
    });
  } catch {
    // Non-blocking audit log
  }
}
