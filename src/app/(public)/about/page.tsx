import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/data/site";
import { getPublishedMediaAssets } from "@/lib/data/media";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { GoldLotus3DClient } from "@/components/public/GoldLotus3DClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About",
  description:
    "About Sagasraa — a contemporary boutique hospitality destination offering ten guest rooms and an interior banquet hall.",
};

export default async function AboutPage() {
  const [settings, assets] = await Promise.all([
    getSiteSettings(),
    getPublishedMediaAssets(),
  ]);

  const bySlug = new Map(assets.map((a) => [a.slug, a]));
  const facadePhoto = bySlug.get("exterior-facade-night-1");
  const emblemPhoto = bySlug.get("wall-logo-detail");

  return (
    <div className="bg-[#F7F3EA]">
      <section className="section-padding bg-ivory">
        <div className="editorial-container space-y-12">
          <nav aria-label="Breadcrumb" className="text-xs text-taupe">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-charcoal">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-charcoal font-medium">About</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
                            <h1 className="font-display text-[42px] font-medium leading-[1.08] text-charcoal sm:text-[54px]">
                {settings.tagline}
              </h1>
              <div className="h-[1px] w-16 bg-champagne-metal" aria-hidden="true" />
              <p className="prose-measure font-sans text-base leading-[1.7] text-graphite">
                {settings.brand_name} is a contemporary hospitality destination bringing
                together an interior banquet hall and {settings.total_guest_rooms} guest
                rooms under one roof. Designed with warm ivory tones, natural wood
                finishes, and soft architectural lighting, the property welcomes both
                celebratory gatherings and unhurried family stays.
              </p>
              <p className="prose-measure font-sans text-base leading-[1.7] text-graphite">
                All bookings and venue discussions are handled personally by our team so
                every guest receives clear, direct confirmation on availability, rates,
                and event arrangements.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <Link
                  href="/banquet"
                  className="btn-luxury"
                >
                  Explore the Banquet Hall
                </Link>
                <Link href="/rooms" className="link-editorial">
                  Enquire About Rooms
                </Link>
              </div>
              <div className="pt-4">
                <GoldLotus3DClient />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 lg:col-span-6">
              {facadePhoto && (
                <div className="col-span-7">
                  <PropertyImage
                    src={facadePhoto.public_url}
                    alt={facadePhoto.alt_text}
                    focalPoint={facadePhoto.focal_point}
                    aspectClass="aspect-[3/4]"
                    className="rounded-card border border-border"
                  />
                </div>
              )}
              {emblemPhoto && (
                <div className="col-span-5 flex flex-col justify-end">
                  <PropertyImage
                    src={emblemPhoto.public_url}
                    alt={emblemPhoto.alt_text}
                    focalPoint={emblemPhoto.focal_point}
                    aspectClass="aspect-[3/4]"
                    className="rounded-card border border-border"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
