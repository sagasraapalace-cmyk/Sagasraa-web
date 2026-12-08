import React from "react";
import Link from "next/link";
import { getPageWithSections } from "@/lib/data/pages";
import { getAllMediaAssetsAdmin } from "@/lib/data/media";
import { PageSectionEditor } from "@/components/admin/PageSectionEditor";

export default async function AdminPageDetailEditor({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ page, sections }, assets] = await Promise.all([
    getPageWithSections(slug, { includeDrafts: true }),
    getAllMediaAssetsAdmin(),
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href="/admin/pages"
          className="font-sans text-xs font-medium text-bronze-deep hover:underline"
        >
          &larr; Back to Pages
        </Link>
        <h1 className="font-display text-4xl font-medium text-charcoal">
          Edit {page?.title ?? slug} Page
        </h1>
        <p className="font-sans text-sm text-graphite">
          Edit text, assign images from Supabase Storage, reorder sections with Move
          Up/Down controls, save drafts, or publish directly to the live website.
        </p>
      </div>

      <PageSectionEditor
        pageSlug={slug}
        initialSections={sections}
        initialAssets={assets}
      />
    </div>
  );
}
