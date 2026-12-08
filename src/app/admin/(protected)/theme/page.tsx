import React from "react";
import { getSiteSettings } from "@/lib/data/site";
import { ThemeSettingsForm } from "@/components/admin/ThemeSettingsForm";

export default async function AdminThemePage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">DESIGN SYSTEM</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          Theme &amp; Approved Tokens
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Switch between approved warm-neutral hospitality palettes and corner radii while
          preserving WCAG AA contrast across every surface.
        </p>
      </div>

      <ThemeSettingsForm initialTokens={settings.theme_tokens} />
    </div>
  );
}
