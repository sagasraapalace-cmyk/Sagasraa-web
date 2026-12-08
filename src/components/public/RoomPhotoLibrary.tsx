"use client";

import React, { useState } from "react";
import clsx from "clsx";
import { Lightbox } from "@/components/public/Lightbox";
import type { MediaAsset } from "@/types/database";

interface RoomPhotoLibraryProps {
  photos: MediaAsset[];
}

/**
 * Full-width editorial room photo library alternating:
 * Row 1: Horizontal (8 cols) + Vertical (4 cols)
 * Row 2: Vertical (4 cols) + Horizontal (8 cols)
 */
export function RoomPhotoLibrary({ photos }: RoomPhotoLibraryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (photos.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
        {photos.map((photo, idx) => {
          // Pattern per pair of 2: [Horizontal, Vertical], then [Vertical, Horizontal]
          const pairIndex = Math.floor(idx / 2);
          const posInPair = idx % 2;
          const isHorizontal =
            pairIndex % 2 === 0 ? posInPair === 0 : posInPair === 1;

          return (
            <figure
              key={photo.id}
              className={clsx(
                "group relative overflow-hidden rounded-card border border-[#C5A049]/35 bg-sandstone/40 shadow-[0_22px_50px_-20px_rgba(24,22,21,0.22)]",
                isHorizontal ? "md:col-span-8" : "md:col-span-4"
              )}
            >
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setActiveIndex(idx)}
                aria-label={`View ${photo.display_title} in full screen`}
                className={clsx(
                  "relative block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze",
                  isHorizontal
                    ? "aspect-[4/3] md:aspect-auto md:h-[440px] lg:h-[520px]"
                    : "aspect-[3/4] md:aspect-auto md:h-[440px] lg:h-[520px]"
                )}
              >
                <img
                  src={photo.public_url}
                  alt={photo.alt_text}
                  loading={idx < 2 ? "eager" : "lazy"}
                  style={{ objectPosition: photo.focal_point }}
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
                {photo.caption && (
                  <figcaption className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
                    <div className="liquid-glass-dark rounded-2xl px-4 py-2.5 sm:rounded-full sm:px-5">
                      <p className="font-display italic text-sm leading-snug text-[#F9F6F0] sm:text-base">
                        {photo.caption}
                      </p>
                    </div>
                  </figcaption>
                )}
              </button>
            </figure>
          );
        })}
      </div>

      <Lightbox
        items={photos}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onNavigate={(next) => setActiveIndex(next)}
      />
    </>
  );
}
