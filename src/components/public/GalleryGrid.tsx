"use client";

import React, { useMemo, useState } from "react";
import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { Reveal } from "@/components/ui/Reveal";
import { Lightbox } from "./Lightbox";
import type { MediaAsset } from "@/types/database";
import type { GalleryFilterCategory } from "@/types/cms";

function mapAssetToFilterGroup(asset: MediaAsset): Exclude<GalleryFilterCategory, "All"> {
  if (asset.category === "Exterior") return "Exterior";
  if (asset.category === "Banquet Hall") return "Banquet Hall";
  if (asset.category === "Lounge") return "Lounge";
  return "Property Details";
}

export function GalleryGrid({ assets }: { assets: MediaAsset[] }) {
  const [selectedCategory, setSelectedCategory] =
    useState<GalleryFilterCategory>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const availableCategories = useMemo(() => {
    const order: Exclude<GalleryFilterCategory, "All">[] = [
      "Exterior",
      "Banquet Hall",
      "Lounge",
      "Property Details",
    ];
    const present = new Set(assets.map(mapAssetToFilterGroup));
    return ["All", ...order.filter((cat) => present.has(cat))] as GalleryFilterCategory[];
  }, [assets]);

  const filteredAssets = useMemo(() => {
    if (selectedCategory === "All") return assets;
    return assets.filter(
      (asset) => mapAssetToFilterGroup(asset) === selectedCategory
    );
  }, [assets, selectedCategory]);

  return (
    <div className="space-y-8">
      {/* Category Filter Bar — pinned at top, hides empty categories automatically */}
      <div
        role="tablist"
        aria-label="Gallery categories"
        className="sticky top-[72px] z-20 -mx-2 flex flex-wrap items-center gap-2 border-b border-border bg-[#F9F6F0]/95 px-2 py-3 backdrop-blur-md"
      >
        {availableCategories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedCategory(category);
                setLightboxIndex(null);
              }}
              className={clsx(
                "min-h-[44px] rounded-[1px] border px-5 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-200",
                active
                  ? "border-[#181615] bg-[#181615] text-[#F9F6F0]"
                  : "border-[#181615]/15 bg-transparent text-[#595247] hover:border-[#C5A049] hover:text-[#181615]"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Editorial Magazine Lookbook Grid */}
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {filteredAssets.map((asset, index) => {
          const isWideFeature = index % 5 === 0;
          const isTallPortrait = index % 5 === 1;

          return (
            <Reveal
              key={asset.id}
              delayMs={(index % 3) * 80}
              className={clsx(isWideFeature && "md:col-span-2")}
            >
              <figure className="group space-y-3">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open ${asset.display_title} in full view`}
                  className="relative block w-full overflow-hidden rounded-[4px] text-left focus-visible:outline-none"
                >
                  <PropertyImage
                    src={asset.public_url}
                    alt={asset.alt_text}
                    focalPoint={asset.focal_point}
                    aspectClass={
                      isWideFeature
                        ? "aspect-[4/3] md:aspect-[16/9]"
                        : isTallPortrait
                          ? "aspect-[4/3] lg:aspect-[3/4]"
                          : "aspect-[4/3]"
                    }
                    className="rounded-[4px]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-[#1A1917]/75 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  >
                    <span className="font-sans text-xs font-medium tracking-wider uppercase text-[#E8C97A]">
                      Inspect
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E8C97A]/50 bg-[#1A1917]/70 text-[#E8C97A]">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.15} />
                    </span>
                  </div>
                </button>
                <figcaption className="space-y-0.5 px-0.5">
                  <p className="font-display italic text-base text-charcoal transition-colors group-hover:text-bronze-deep">
                    {asset.display_title}
                  </p>
                  {asset.caption && (
                    <p className="font-sans text-xs text-taupe">{asset.caption}</p>
                  )}
                </figcaption>
              </figure>
            </Reveal>
          );
        })}
      </div>

      <Lightbox
        items={filteredAssets}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
