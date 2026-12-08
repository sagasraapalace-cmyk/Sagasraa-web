import React from "react";
import { getSiteSettings } from "@/lib/data/site";
import { NavigationEditor } from "@/components/admin/NavigationEditor";

export default async function AdminNavigationPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">SITE STRUCTURE</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          Navigation Management
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Control header and footer link labels, ordering, and visibility across approved
          Sagasraa routes.
        </p>
      </div>

      <NavigationEditor initialNav={settings.navigation_items} />
    </div>
  );
}
