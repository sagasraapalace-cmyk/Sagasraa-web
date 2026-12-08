import React from "react";
import { getAllMediaAssetsAdmin } from "@/lib/data/media";
import { MediaLibraryManager } from "@/components/admin/MediaLibraryManager";

export default async function AdminMediaPage() {
  const assets = await getAllMediaAssetsAdmin();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">SUPABASE STORAGE</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          Media Library
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Upload property photographs, import validated HTTPS image URLs into Supabase
          Storage, edit accessible alt text and focal points, and manage gallery items.
        </p>
      </div>

      <MediaLibraryManager initialAssets={assets} />
    </div>
  );
}
