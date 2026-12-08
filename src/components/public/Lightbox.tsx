"use client";

import React, { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { MediaAsset } from "@/types/database";

interface LightboxProps {
  items: MediaAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function Lightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate((activeIndex + 1) % items.length);
      if (e.key === "ArrowLeft")
        onNavigate((activeIndex - 1 + items.length) % items.length);
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, activeIndex, items.length, onClose, onNavigate]);

  if (!isOpen || activeIndex === null) return null;

  const active = items[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Viewing ${active.display_title}`}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-walnut-night/95 p-4 md:p-8 text-porcelain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <p className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-champagne-mist tabular-figures">
          {active.category} &middot; {activeIndex + 1} / {items.length}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo lightbox"
          className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-porcelain/20 text-porcelain transition-colors hover:bg-porcelain/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Image Stage */}
      <div
        className="relative my-4 flex flex-1 items-center justify-center overflow-hidden touch-pan-y"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (touch) {
            touchStartRef.current = { x: touch.clientX, y: touch.clientY };
          }
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current || items.length <= 1) return;
          const touch = e.changedTouches[0];
          if (!touch) return;
          const dx = touch.clientX - touchStartRef.current.x;
          const dy = touch.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0) {
              onNavigate((activeIndex + 1) % items.length);
            } else {
              onNavigate((activeIndex - 1 + items.length) % items.length);
            }
          }
        }}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={() =>
              onNavigate((activeIndex - 1 + items.length) % items.length)
            }
            aria-label="Previous photograph"
            className="absolute left-0 z-10 inline-flex h-12 w-12 items-center justify-center rounded-control bg-walnut-night/70 text-porcelain transition-colors hover:bg-bronze"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <img
          src={active.public_url}
          alt={active.alt_text}
          className="max-h-[72vh] max-w-full rounded-brand object-contain"
        />

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate((activeIndex + 1) % items.length)}
            aria-label="Next photograph"
            className="absolute right-0 z-10 inline-flex h-12 w-12 items-center justify-center rounded-control bg-walnut-night/70 text-porcelain transition-colors hover:bg-bronze"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Caption Bar */}
      <div className="mx-auto max-w-2xl text-center space-y-1">
        <p className="font-display text-2xl font-medium text-porcelain">
          {active.display_title}
        </p>
        {active.caption && (
          <p className="font-sans text-sm text-ivory/75">{active.caption}</p>
        )}
      </div>
    </div>
  );
}
