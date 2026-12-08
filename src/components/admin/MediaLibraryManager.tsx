"use client";

import React, { useMemo, useState } from "react";
import { Upload, Link2, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import type { MediaAsset } from "@/types/database";

const CATEGORY_OPTIONS = [
  { value: "Exterior", label: "Exterior" },
  { value: "Banquet Hall", label: "Banquet Hall" },
  { value: "Lounge", label: "Lounge" },
  { value: "Rooms", label: "Rooms (Actual Bedroom Photos Only)" },
  { value: "Corridor", label: "Corridor" },
  { value: "Brand Detail", label: "Brand Detail" },
  { value: "Other", label: "Other" },
];

export function MediaLibraryManager({
  initialAssets,
}: {
  initialAssets: MediaAsset[];
}) {
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [selected, setSelected] = useState<MediaAsset | null>(initialAssets[0] ?? null);
  const [remoteUrl, setRemoteUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (filterCat !== "All" && a.category !== filterCat) return false;
      if (!q) return true;
      return (
        a.display_title.toLowerCase().includes(q) ||
        a.original_filename.toLowerCase().includes(q) ||
        a.alt_text.toLowerCase().includes(q)
      );
    });
  }, [assets, search, filterCat]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("display_title", file.name.replace(/\.[^.]+$/, ""));
      formData.append("alt_text", file.name.replace(/\.[^.]+$/, ""));
      formData.append("category", "Rooms");

      const res = await fetch("/api/admin/media", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setAssets((prev) => [data.asset, ...prev]);
      setSelected(data.asset);
      setToast({ tone: "success", text: `Uploaded ${file.name} to Supabase Storage.` });
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleImportUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remoteUrl.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/media/import-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: remoteUrl, category: "Other" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");

      setAssets((prev) => [data.asset, ...prev]);
      setSelected(data.asset);
      setRemoteUrl("");
      setToast({ tone: "success", text: "Remote image validated and imported to Supabase." });
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Import failed.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          display_title: selected.display_title,
          alt_text: selected.alt_text,
          caption: selected.caption,
          category: selected.category,
          focal_point: selected.focal_point,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setAssets((prev) => prev.map((a) => (a.id === data.asset.id ? data.asset : a)));
      setToast({ tone: "success", text: "Image metadata and focal point saved." });
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Save failed.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete blocked");

      const remaining = assets.filter((a) => a.id !== id);
      setAssets(remaining);
      setSelected(remaining[0] ?? null);
      setToast({ tone: "success", text: "Image deleted from Supabase Storage." });
    } catch (err) {
      setToast({
        tone: "warning",
        text: err instanceof Error ? err.message : "Unable to delete image.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload & URL Import Bar */}
      <div className="grid grid-cols-1 gap-4 rounded-card border border-border bg-porcelain p-5 lg:grid-cols-12">
        <div className="flex items-center gap-3 lg:col-span-4">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-control bg-bronze px-5 text-sm font-semibold text-porcelain hover:bg-bronze-deep">
            <Upload className="h-4 w-4" />
            <span>{busy ? "Uploading..." : "Upload Image"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={busy}
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
        </div>
        <form onSubmit={handleImportUrl} className="flex flex-col gap-2 sm:flex-row lg:col-span-8">
          <input
            type="url"
            placeholder="Paste safe HTTPS image URL to import into Supabase Storage..."
            value={remoteUrl}
            onChange={(e) => setRemoteUrl(e.target.value)}
            className="min-h-[44px] flex-1 rounded-control border border-border bg-ivory px-3.5 text-sm"
          />
          <Button type="submit" variant="secondary" disabled={busy}>
            <Link2 className="h-4 w-4" />
            <span>Import URL</span>
          </Button>
        </form>
      </div>

      {/* Main Split: Grid + Metadata Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              placeholder="Search filename, title, alt text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-[44px] flex-1 rounded-control border border-border bg-porcelain px-3.5 text-sm"
            />
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              aria-label="Filter media category"
              className="min-h-[44px] rounded-control border border-border bg-porcelain px-3.5 text-sm"
            >
              <option value="All">All Categories</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {filtered.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => setSelected(asset)}
                className={`overflow-hidden rounded-card border bg-porcelain text-left transition-all ${
                  selected?.id === asset.id
                    ? "border-bronze ring-2 ring-bronze"
                    : "border-border hover:border-bronze"
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-linen">
                  <img
                    src={asset.public_url}
                    alt={asset.alt_text}
                    style={{ objectPosition: asset.focal_point }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-2.5">
                  <p className="truncate text-xs font-semibold text-charcoal">
                    {asset.display_title}
                  </p>
                  <p className="truncate text-[11px] text-taupe">{asset.category}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Metadata & Focal-Point Inspector */}
        <div className="lg:col-span-5">
          {selected ? (
            <form
              onSubmit={handleSaveMetadata}
              className="sticky top-6 space-y-4 rounded-card border border-border bg-porcelain p-5 shadow-soft"
            >
              <div className="aspect-[4/3] overflow-hidden rounded-control border border-border bg-linen">
                <img
                  src={selected.public_url}
                  alt={selected.alt_text}
                  style={{ objectPosition: selected.focal_point }}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="text-xs text-taupe space-y-0.5">
                <p className="truncate">
                  <strong className="text-graphite">Original:</strong> {selected.original_filename}
                </p>
                {selected.width && selected.height && (
                  <p className="tabular-figures">
                    <strong className="text-graphite">Dimensions:</strong> {selected.width} &times;{" "}
                    {selected.height}px
                  </p>
                )}
              </div>

              <Input
                label="Display Title"
                value={selected.display_title}
                onChange={(e) =>
                  setSelected({ ...selected, display_title: e.target.value })
                }
              />
              <Input
                label="Accessible Alt Text"
                value={selected.alt_text}
                onChange={(e) => setSelected({ ...selected, alt_text: e.target.value })}
              />
              <Input
                label="Public Caption (optional)"
                value={selected.caption ?? ""}
                onChange={(e) => setSelected({ ...selected, caption: e.target.value })}
              />
              <Select
                label="Category"
                value={selected.category}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    category: e.target.value as MediaAsset["category"],
                  })
                }
                options={CATEGORY_OPTIONS}
              />
              <Input
                label="Focal Point (CSS object-position)"
                value={selected.focal_point}
                onChange={(e) =>
                  setSelected({ ...selected, focal_point: e.target.value })
                }
                helperText='Format: "50% 42%" — keeps facade signage or stage centered on mobile crops.'
              />

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button type="submit" disabled={busy}>
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={busy}
                  onClick={() => handleDelete(selected.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </Button>
              </div>
            </form>
          ) : (
            <div className="rounded-card border border-border bg-porcelain p-6 text-sm text-taupe">
              Select an image from the library to edit its metadata or focal point.
            </div>
          )}
        </div>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
