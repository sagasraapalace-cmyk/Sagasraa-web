"use client";

import React, { useState } from "react";
import { ArrowUp, ArrowDown, Eye, EyeOff, Image as ImageIcon, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import { MediaPickerModal } from "./MediaPickerModal";
import type { MediaAsset, PageSection } from "@/types/database";

interface PageSectionEditorProps {
  pageSlug: string;
  initialSections: PageSection[];
  initialAssets: MediaAsset[];
}

export function PageSectionEditor({
  pageSlug,
  initialSections,
  initialAssets,
}: PageSectionEditorProps) {
  const [sections, setSections] = useState<PageSection[]>(initialSections);
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [pickerTarget, setPickerTarget] = useState<{
    sectionId: string;
    slot: "primary" | "secondary";
  } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const assetMap = new Map(assets.map((a) => [a.id, a]));

  const updateSectionField = (
    sectionId: string,
    field: string,
    value: string
  ) => {
    setDirty(true);
    setSections((prev) =>
      prev.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              draft_content: { ...sec.draft_content, [field]: value },
            }
          : sec
      )
    );
  };

  const toggleVisibility = (sectionId: string) => {
    setDirty(true);
    setSections((prev) =>
      prev.map((sec) =>
        sec.id === sectionId ? { ...sec, is_visible: !sec.is_visible } : sec
      )
    );
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    setDirty(true);
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((s, idx) => ({ ...s, display_order: idx + 1 }));
    });
  };

  const persist = async (action: "save_draft" | "publish") => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(pageSlug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          sections: sections.map((s, idx) => ({
            id: s.id,
            display_order: idx + 1,
            is_visible: s.is_visible,
            primary_media_id: s.primary_media_id,
            secondary_media_id: s.secondary_media_id,
            draft_content: s.draft_content,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setDirty(false);
      setToast({
        tone: "success",
        text:
          action === "publish"
            ? "Changes published and public cache revalidated."
            : "Draft saved safely (not yet visible to public visitors).",
      });
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not save changes.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sticky Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-porcelain p-4 shadow-soft">
        <div className="flex items-center gap-3">
          <Badge tone={dirty ? "warning" : "success"}>
            {dirty ? "Unsaved changes" : "All changes saved"}
          </Badge>
          <span className="text-xs text-taupe">
            {sections.filter((s) => s.is_visible).length} of {sections.length} sections visible
          </span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            disabled={saving}
            onClick={() => persist("save_draft")}
          >
            <Save className="h-4 w-4" />
            <span>Save Draft</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={saving}
            onClick={() => persist("publish")}
          >
            <Send className="h-4 w-4" />
            <span>Publish Changes</span>
          </Button>
        </div>
      </div>

      {/* Ordered Section Cards */}
      <div className="space-y-5">
        {sections.map((section, idx) => {
          const primaryAsset = section.primary_media_id
            ? assetMap.get(section.primary_media_id)
            : assets.find((a) => a.slug === section.draft_content.primaryMediaSlug);

          return (
            <div
              key={section.id}
              className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <span className="font-sans text-xs font-semibold uppercase tracking-widest text-bronze tabular-figures">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-2xl font-medium text-charcoal capitalize">
                    {section.section_key.replace(/_/g, " ")}
                  </h3>
                  {!section.is_visible && <Badge tone="warning">Hidden</Badge>}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move section up"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-border text-graphite hover:bg-linen disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === sections.length - 1}
                    aria-label="Move section down"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-border text-graphite hover:bg-linen disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisibility(section.id)}
                    aria-label={section.is_visible ? "Hide section" : "Show section"}
                    className="inline-flex h-10 items-center gap-1.5 rounded-control border border-border px-3 text-xs font-medium text-graphite hover:bg-linen"
                  >
                    {section.is_visible ? (
                      <>
                        <Eye className="h-4 w-4" />
                        <span>Visible</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-4 w-4" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  <Input
                    label="Eyebrow Label"
                    value={section.draft_content.eyebrow ?? ""}
                    onChange={(e) =>
                      updateSectionField(section.id, "eyebrow", e.target.value)
                    }
                  />
                  <Input
                    label="Section Heading"
                    value={section.draft_content.heading ?? ""}
                    onChange={(e) =>
                      updateSectionField(section.id, "heading", e.target.value)
                    }
                  />
                  <Textarea
                    label="Body / Supporting Copy"
                    rows={3}
                    value={
                      section.draft_content.body ??
                      section.draft_content.subheading ??
                      ""
                    }
                    onChange={(e) =>
                      updateSectionField(
                        section.id,
                        section.draft_content.subheading !== undefined
                          ? "subheading"
                          : "body",
                        e.target.value
                      )
                    }
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Primary CTA Label"
                      value={section.draft_content.primaryCtaLabel ?? ""}
                      onChange={(e) =>
                        updateSectionField(
                          section.id,
                          "primaryCtaLabel",
                          e.target.value
                        )
                      }
                    />
                    <Input
                      label="Primary CTA Link"
                      value={section.draft_content.primaryCtaHref ?? ""}
                      onChange={(e) =>
                        updateSectionField(
                          section.id,
                          "primaryCtaHref",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>

                {/* Primary Image Slot */}
                <div className="space-y-3 lg:col-span-4">
                  <p className="font-sans text-sm font-medium text-charcoal">
                    Section Photograph
                  </p>
                  {primaryAsset ? (
                    <div className="overflow-hidden rounded-control border border-border bg-linen">
                      <img
                        src={primaryAsset.public_url}
                        alt={primaryAsset.alt_text}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <p className="truncate px-3 py-2 text-xs text-graphite">
                        {primaryAsset.display_title}
                      </p>
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center rounded-control border border-dashed border-stone bg-linen/40 text-xs text-taupe">
                      No image assigned
                    </div>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() =>
                      setPickerTarget({ sectionId: section.id, slot: "primary" })
                    }
                  >
                    <ImageIcon className="h-4 w-4" />
                    <span>Choose from Media Library</span>
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        assets={assets}
        onAssetCreated={(created) => setAssets((prev) => [created, ...prev])}
        onSelect={(asset) => {
          if (!pickerTarget) return;
          setDirty(true);
          setSections((prev) =>
            prev.map((sec) =>
              sec.id === pickerTarget.sectionId
                ? {
                    ...sec,
                    primary_media_id:
                      pickerTarget.slot === "primary"
                        ? asset.id
                        : sec.primary_media_id,
                    draft_content: {
                      ...sec.draft_content,
                      primaryMediaSlug:
                        pickerTarget.slot === "primary"
                          ? asset.slug
                          : sec.draft_content.primaryMediaSlug,
                    },
                  }
                : sec
            )
          );
        }}
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
