"use client";

import React, { useMemo, useState } from "react";
import { Upload, Link2, Search, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { MediaAsset } from "@/types/database";

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  assets: MediaAsset[];
  selectedId?: string | null;
  onSelect: (asset: MediaAsset) => void;
  onAssetCreated?: (asset: MediaAsset) => void;
}

const CATEGORIES = [
  "All",
  "Exterior",
  "Banquet Hall",
  "Lounge",
  "Corridor",
  "Rooms",
  "Brand Detail",
  "Other",
];

export function MediaPickerModal({
  open,
  onClose,
  assets,
  selectedId,
  onSelect,
  onAssetCreated,
}: MediaPickerModalProps) {
  const [tab, setTab] = useState<"browse" | "upload" | "url">("browse");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [remoteUrl, setRemoteUrl] = useState("");
  const [remoteTitle, setRemoteTitle] = useState("");
  const [remoteAlt, setRemoteAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (category !== "All" && a.category !== category) return false;
      if (!q) return true;
      return (
        a.display_title.toLowerCase().includes(q) ||
        a.original_filename.toLowerCase().includes(q) ||
        a.alt_text.toLowerCase().includes(q)
      );
    });
  }, [assets, search, category]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("display_title", file.name.replace(/\.[^.]+$/, ""));
      formData.append("alt_text", file.name.replace(/\.[^.]+$/, ""));
      formData.append("category", "Other");

      const res = await fetch("/api/admin/media", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      onAssetCreated?.(data.asset);
      onSelect(data.asset);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const handleImportUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const res = await fetch("/api/admin/media/import-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: remoteUrl,
          display_title: remoteTitle,
          alt_text: remoteAlt || remoteTitle,
          category: "Other",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");

      onAssetCreated?.(data.asset);
      onSelect(data.asset);
      setRemoteUrl("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Select Image from Supabase Media Library"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-5">
        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-3">
          <Button
            size="sm"
            variant={tab === "browse" ? "primary" : "secondary"}
            onClick={() => setTab("browse")}
          >
            <Search className="h-4 w-4" />
            <span>Browse Library ({assets.length})</span>
          </Button>
          <Button
            size="sm"
            variant={tab === "upload" ? "primary" : "secondary"}
            onClick={() => setTab("upload")}
          >
            <Upload className="h-4 w-4" />
            <span>Upload Image</span>
          </Button>
          <Button
            size="sm"
            variant={tab === "url" ? "primary" : "secondary"}
            onClick={() => setTab("url")}
          >
            <Link2 className="h-4 w-4" />
            <span>Paste Image URL</span>
          </Button>
        </div>

        {error && (
          <p role="alert" className="rounded-control bg-status-error/10 p-3 text-sm text-status-error">
            {error}
          </p>
        )}

        {tab === "browse" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, filename, or alt text..."
                className="min-h-[44px] flex-1 rounded-control border border-border bg-porcelain px-3.5 text-sm"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="min-h-[44px] rounded-control border border-border bg-porcelain px-3.5 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((asset) => {
                const isSelected = asset.id === selectedId;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onSelect(asset);
                      onClose();
                    }}
                    className={`group relative overflow-hidden rounded-card border text-left transition-all ${
                      isSelected
                        ? "border-bronze ring-2 ring-bronze"
                        : "border-border hover:border-bronze"
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-linen">
                      <img
                        src={asset.public_url}
                        alt={asset.alt_text}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {isSelected && (
                      <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-bronze text-porcelain">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold text-charcoal">
                        {asset.display_title}
                      </p>
                      <p className="truncate text-[11px] text-taupe">{asset.category}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === "upload" && (
          <div className="rounded-card border border-dashed border-stone bg-linen/50 p-8 text-center space-y-4">
            <p className="font-sans text-sm text-graphite">
              Upload a JPEG, PNG, WebP, or AVIF photograph (max 10 MB) directly to the
              Supabase <code className="font-mono text-xs">site-media</code> bucket.
            </p>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-control bg-bronze px-6 text-sm font-semibold text-porcelain hover:bg-bronze-deep">
              <Upload className="h-4 w-4" />
              <span>{busy ? "Uploading..." : "Choose Image File"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={busy}
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        )}

        {tab === "url" && (
          <form onSubmit={handleImportUrl} className="space-y-4">
            <Input
              label="HTTPS Image URL"
              type="url"
              required
              placeholder="https://example.com/property-photo.jpg"
              value={remoteUrl}
              onChange={(e) => setRemoteUrl(e.target.value)}
              helperText="Validated server-side and imported into Supabase Storage so it never breaks."
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Display Title"
                value={remoteTitle}
                onChange={(e) => setRemoteTitle(e.target.value)}
                placeholder="e.g. Deluxe Guest Room View"
              />
              <Input
                label="Descriptive Alt Text"
                value={remoteAlt}
                onChange={(e) => setRemoteAlt(e.target.value)}
                placeholder="Accessible description of the photograph"
              />
            </div>
            <Button type="submit" disabled={busy}>
              {busy ? "Validating & Importing..." : "Import Image to Supabase"}
            </Button>
          </form>
        )}
      </div>
    </Modal>
  );
}
