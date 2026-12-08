import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedMediaAssets } from "@/lib/data/media";
import { GalleryGrid } from "@/components/public/GalleryGrid";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse authentic architectural and interior photographs of Sagasraa — exterior facade, main banquet hall, VIP lounge, and property details.",
};

export default async function GalleryPage() {
  const assets = await getPublishedMediaAssets();

  return (
    <div className="bg-[#F7F3EA]">
      <section className="section-padding bg-ivory">
        <div className="editorial-container space-y-10">
          <nav aria-label="Breadcrumb" className="text-xs text-taupe">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-charcoal">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-charcoal font-medium">Gallery</li>
            </ol>
          </nav>

          <div className="max-w-2xl space-y-4">
            <p className="eyebrow-luxury">Visual Tour</p>
            <h1 className="font-display text-[44px] font-medium leading-[1.06] text-charcoal sm:text-[58px]">
              Sagasraa in Photographs
            </h1>
            <hr className="gold-rule max-w-[140px]" aria-hidden="true" />
            <p className="font-sans text-base leading-relaxed text-graphite">
              Every photograph shown below depicts the real Sagasraa property. Select any
              image to inspect it in full view with keyboard or touch navigation.
            </p>
          </div>

          <GalleryGrid assets={assets} />
        </div>
      </section>
    </div>
  );
}
