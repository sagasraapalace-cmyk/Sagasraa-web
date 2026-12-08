"use client";

import React, { useState } from "react";
import { Plus, Save, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import type { MediaAsset, RoomCategory } from "@/types/database";

export function RoomManager({
  initialTotalRooms,
  initialCategories,
  assets,
}: {
  initialTotalRooms: number;
  initialCategories: RoomCategory[];
  assets: MediaAsset[];
}) {
  const [totalRooms, setTotalRooms] = useState(String(initialTotalRooms));
  const [categories, setCategories] = useState<RoomCategory[]>(initialCategories);
  const [name, setName] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [priceLabel, setPriceLabel] = useState("");
  const [occupancy, setOccupancy] = useState("");
  const [bedConfig, setBedConfig] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const hasRoomPhotos = assets.some((a) => a.category === "Rooms");

  const handleSaveTotal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/rooms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ total_guest_rooms: Number(totalRooms) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setToast({ tone: "success", text: `Total guest rooms updated to ${data.total_guest_rooms}.` });
    } catch (err) {
      setToast({ tone: "error", text: err instanceof Error ? err.message : "Update failed" });
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          short_description: shortDesc,
          price_label: priceLabel || null,
          max_occupancy: occupancy ? Number(occupancy) : null,
          bed_configuration: bedConfig || null,
          status: "draft",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add category");
      setCategories((prev) => [...prev, data.category]);
      setName("");
      setShortDesc("");
      setPriceLabel("");
      setOccupancy("");
      setBedConfig("");
      setToast({
        tone: "success",
        text: "Room category saved as draft. Publish when verified.",
      });
    } catch (err) {
      setToast({ tone: "error", text: err instanceof Error ? err.message : "Failed to add" });
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (cat: RoomCategory) => {
    const nextStatus = cat.status === "published" ? "draft" : "published";
    const res = await fetch("/api/admin/rooms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: cat.id, status: nextStatus, price_label: cat.price_label }),
    });
    if (res.ok) {
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, status: nextStatus } : c))
      );
      setToast({
        tone: "success",
        text: `${cat.name} is now ${nextStatus}.`,
      });
    }
  };

  return (
    <div className="space-y-8">
      {!hasRoomPhotos && (
        <div className="flex items-start gap-3 rounded-card border border-status-warning/30 bg-status-warning/10 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-status-warning" />
          <div>
            <p className="font-semibold text-charcoal">
              Bedroom interior photographs still required
            </p>
            <p className="mt-0.5 text-xs text-graphite">
              The initial photo archive contains only the guest-room corridor. Upload
              actual bedroom photographs in the Media Library (tagged &ldquo;Rooms&rdquo;)
              before publishing visual room cards.
            </p>
          </div>
        </div>
      )}

      {/* Total Inventory */}
      <form
        onSubmit={handleSaveTotal}
        className="flex flex-col items-end gap-4 rounded-card border border-border bg-porcelain p-6 shadow-soft sm:flex-row"
      >
        <div className="w-full sm:max-w-xs">
          <Input
            label="Confirmed Total Guest Rooms"
            type="number"
            min={1}
            max={200}
            value={totalRooms}
            onChange={(e) => setTotalRooms(e.target.value)}
            helperText="Limits the maximum rooms selectable in the public WhatsApp enquiry form."
          />
        </div>
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          <span>Update Room Count</span>
        </Button>
      </form>

      {/* Existing Categories */}
      <section className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-4">
        <h2 className="font-display text-2xl font-medium text-charcoal">
          Room Categories ({categories.length})
        </h2>
        {categories.length === 0 ? (
          <p className="text-sm text-taupe">
            No room categories created yet. The public Rooms page displays an honest
            10-guest-room overview and direct WhatsApp enquiry form until categories are
            verified and published.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-xl font-medium text-charcoal">
                      {cat.name}
                    </h3>
                    <Badge tone={cat.status === "published" ? "success" : "warning"}>
                      {cat.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-graphite">{cat.short_description}</p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => toggleStatus(cat)}
                >
                  {cat.status === "published" ? "Unpublish to Draft" : "Publish"}
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Create Verified Category */}
      <form
        onSubmit={handleAddCategory}
        className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-4"
      >
        <h2 className="font-display text-2xl font-medium text-charcoal">
          Add Confirmed Room Category
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Category Name"
            required
            placeholder="e.g. Standard Guest Room"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Rate Display Label (optional)"
            placeholder="Leave blank or enter verified tariff / Contact for rate"
            value={priceLabel}
            onChange={(e) => setPriceLabel(e.target.value)}
          />
          <Input
            label="Max Occupancy (optional)"
            type="number"
            min={1}
            value={occupancy}
            onChange={(e) => setOccupancy(e.target.value)}
          />
          <Input
            label="Bed Configuration (optional)"
            placeholder="e.g. Queen Bed"
            value={bedConfig}
            onChange={(e) => setBedConfig(e.target.value)}
          />
        </div>
        <Textarea
          label="Short Verified Description"
          required
          rows={3}
          value={shortDesc}
          onChange={(e) => setShortDesc(e.target.value)}
        />
        <Button type="submit" disabled={saving}>
          <Plus className="h-4 w-4" />
          <span>Save Draft Category</span>
        </Button>
      </form>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
