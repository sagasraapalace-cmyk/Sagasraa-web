"use client";

import React, { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import { APPROVED_THEME_PRESETS, type ThemeTokens } from "@/types/cms";

export function ThemeSettingsForm({
  initialTokens,
}: {
  initialTokens: Partial<ThemeTokens>;
}) {
  const defaults = APPROVED_THEME_PRESETS["Warm Ivory (Default)"];
  const [tokens, setTokens] = useState<ThemeTokens>({
    ...defaults,
    ...initialTokens,
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: { theme_tokens: tokens } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setToast({ tone: "success", text: "Approved design tokens saved." });
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not save theme.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-charcoal">
              Approved Hospitality Palettes
            </h2>
            <p className="text-xs text-taupe">
              Constrained to WCAG-verified warm-neutral presets so brand contrast stays intact.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTokens(defaults)}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restore Default</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Object.entries(APPROVED_THEME_PRESETS).map(([label, preset]) => {
            const active =
              tokens.ivory === preset.ivory && tokens.bronze === preset.bronze;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setTokens(preset)}
                className={`rounded-card border p-5 text-left transition-all ${
                  active
                    ? "border-bronze ring-2 ring-bronze bg-ivory"
                    : "border-border bg-porcelain hover:border-bronze"
                }`}
              >
                <p className="font-sans text-sm font-semibold text-charcoal">{label}</p>
                <div className="mt-3 flex items-center gap-2">
                  {[preset.ivory, preset.linen, preset.bronze, preset.charcoal].map(
                    (hex) => (
                      <span
                        key={hex}
                        title={hex}
                        style={{ backgroundColor: hex }}
                        className="h-7 w-7 rounded-full border border-border"
                      />
                    )
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-2">
          <p className="font-sans text-sm font-medium text-charcoal">
            Card Corner Radius
          </p>
          <div className="flex flex-wrap gap-2">
            {["4px", "6px", "8px", "12px"].map((radius) => (
              <button
                key={radius}
                type="button"
                onClick={() => setTokens({ ...tokens, radiusCard: radius })}
                className={`min-h-[40px] rounded-control border px-4 text-xs font-semibold ${
                  tokens.radiusCard === radius
                    ? "border-bronze bg-bronze text-porcelain"
                    : "border-border bg-ivory text-graphite"
                }`}
              >
                {radius}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-3">
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Apply Theme Tokens"}</span>
          </Button>
        </div>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
