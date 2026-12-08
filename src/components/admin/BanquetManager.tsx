"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import type { BanquetSettings } from "@/types/database";

export function BanquetManager({
  initialBanquet,
}: {
  initialBanquet: BanquetSettings;
}) {
  const [title, setTitle] = useState(initialBanquet.title);
  const [introCopy, setIntroCopy] = useState(initialBanquet.intro_copy);
  const [capacity, setCapacity] = useState(initialBanquet.verified_capacity ?? "");
  const [dimensions, setDimensions] = useState(
    initialBanquet.verified_dimensions ?? ""
  );
  const [eventTypes, setEventTypes] = useState(
    initialBanquet.verified_event_types.join(", ")
  );
  const [policies, setPolicies] = useState(initialBanquet.verified_policies ?? "");
  const [specsPublished, setSpecsPublished] = useState(
    initialBanquet.specs_published
  );
  const [ctaEnabled, setCtaEnabled] = useState(initialBanquet.cta_enabled);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/banquet", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          intro_copy: introCopy,
          verified_capacity: capacity || null,
          verified_dimensions: dimensions || null,
          verified_event_types: eventTypes
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          verified_policies: policies || null,
          specs_published: specsPublished,
          cta_enabled: ctaEnabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setToast({ tone: "success", text: "Banquet hall settings saved and revalidated." });
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not save banquet settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <h2 className="font-display text-2xl font-medium text-charcoal">
          Banquet Hall Copy &amp; Verified Specifications
        </h2>
        <Badge tone={specsPublished ? "success" : "warning"}>
          {specsPublished ? "Specs Published" : "Specs Unpublished (Draft)"}
        </Badge>
      </div>

      <Input
        label="Page Heading"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <Textarea
        label="Venue Introduction"
        required
        rows={3}
        value={introCopy}
        onChange={(e) => setIntroCopy(e.target.value)}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Verified Hall Capacity (optional)"
          placeholder="Enter only after owner confirmation"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
        />
        <Input
          label="Verified Hall Dimensions (optional)"
          placeholder="Enter only after measurement confirmation"
          value={dimensions}
          onChange={(e) => setDimensions(e.target.value)}
        />
      </div>

      <Input
        label="Permitted Event Types (comma-separated, optional)"
        placeholder="Receptions, Engagements, Family Gatherings"
        value={eventTypes}
        onChange={(e) => setEventTypes(e.target.value)}
      />

      <Textarea
        label="Verified Venue Policies (optional)"
        rows={3}
        value={policies}
        onChange={(e) => setPolicies(e.target.value)}
      />

      <div className="space-y-3 rounded-control border border-border bg-linen/60 p-4 text-sm">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={specsPublished}
            onChange={(e) => setSpecsPublished(e.target.checked)}
            className="h-4 w-4 accent-bronze"
          />
          <span className="font-medium text-charcoal">
            Publish verified capacity, dimensions, and event types on the public Banquet page
          </span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={ctaEnabled}
            onChange={(e) => setCtaEnabled(e.target.checked)}
            className="h-4 w-4 accent-bronze"
          />
          <span className="font-medium text-charcoal">
            Show Banquet Event WhatsApp enquiry form publicly
          </span>
        </label>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Banquet Settings"}</span>
        </Button>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </form>
  );
}
