"use client";

import React, { useState } from "react";
import { ArrowUp, ArrowDown, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import { ALLOWED_NAV_ROUTES, type NavItem } from "@/types/cms";

export function NavigationEditor({ initialNav }: { initialNav: NavItem[] }) {
  const [items, setItems] = useState<NavItem[]>(initialNav);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setItems(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: { navigation_items: items } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save navigation");
      setToast({ tone: "success", text: "Header & footer navigation saved." });
    } catch (err) {
      setToast({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not save navigation.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-card border border-border bg-porcelain p-6 shadow-soft space-y-5">
      <div className="border-b border-border pb-4">
        <h2 className="font-display text-2xl font-medium text-charcoal">
          Primary Navigation Items
        </h2>
        <p className="text-xs text-taupe">
          Rename, reorder, or hide approved site routes without modifying code.
        </p>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={`${item.href}-${idx}`}
            className="flex flex-col gap-3 rounded-control border border-border bg-ivory/70 p-3.5 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={item.label}
              aria-label={`Navigation label ${idx + 1}`}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) =>
                    i === idx ? { ...row, label: e.target.value } : row
                  )
                )
              }
              className="min-h-[40px] flex-1 rounded-control border border-border bg-porcelain px-3 text-sm"
            />
            <select
              value={item.href}
              aria-label={`Destination route ${idx + 1}`}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) =>
                    i === idx ? { ...row, href: e.target.value } : row
                  )
                )
              }
              className="min-h-[40px] rounded-control border border-border bg-porcelain px-3 text-sm"
            >
              {ALLOWED_NAV_ROUTES.map((route) => (
                <option key={route} value={route}>
                  {route}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-graphite">
              <input
                type="checkbox"
                checked={item.visible}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) =>
                      i === idx ? { ...row, visible: e.target.checked } : row
                    )
                  )
                }
                className="h-4 w-4 accent-bronze"
              />
              <span>Visible</span>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label="Move item up"
                className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-porcelain disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label="Move item down"
                className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-porcelain disabled:opacity-40"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Navigation"}</span>
        </Button>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
