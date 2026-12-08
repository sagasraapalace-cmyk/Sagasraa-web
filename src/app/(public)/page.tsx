import React from "react";
import { getSiteSettings } from "@/lib/data/site";
import { getPageWithSections } from "@/lib/data/pages";
import { getPublishedMediaAssets } from "@/lib/data/media";
import { SectionRenderer } from "@/components/public/SectionRenderer";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, { sections }, assets] = await Promise.all([
    getSiteSettings(),
    getPageWithSections("home"),
    getPublishedMediaAssets(),
  ]);

  return (
    <SectionRenderer
      sections={sections}
      assets={assets}
      settings={settings}
    />
  );
}
