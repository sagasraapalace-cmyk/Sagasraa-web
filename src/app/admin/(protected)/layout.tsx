import React from "react";
import { requireAdminPage } from "@/lib/supabase/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPage();

  return (
    <AdminShell adminEmail={session.email} adminRole={session.profile.role}>
      {children}
    </AdminShell>
  );
}
