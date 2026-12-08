"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PropertyImage } from "@/components/ui/PropertyImage";
import type { SectionContent } from "@/types/cms";
import type { MediaAsset } from "@/types/database";

interface GalleryPreviewSectionProps {
  content: SectionContent;
  assets: MediaAsset[];
}

export function GalleryPreviewSection({
  content,
  assets,
}: GalleryPreviewSectionProps) {
  const displayItems = assets;

  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const updateMatch = () => setIsDesktop(mq.matches);
    updateMatch();
    mq.addEventListener("change", updateMatch);
    return () => mq.removeEventListener("change", updateMatch);
  }, []);

  useEffect(() => {
    if (!isDesktop) {
      setTranslateX(0);
      setProgress(0);
      return;
    }

    let rafId = 0;
    const updateScroll = () => {
      const section = sectionRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!section || !viewport || !track) return;

      const headerOffset = 82;
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - (window.innerHeight - headerOffset);
      if (scrollable <= 0) return;

      const raw = (headerOffset - rect.top) / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth);

      setProgress(clamped);
      setTranslateX(clamped * maxShift);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isDesktop, displayItems.length]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#F9F6F0] lg:min-h-[320vh]"
    >
      <div className="py-20 lg:sticky lg:top-[82px] lg:flex lg:min-h-[calc(100vh-82px)] lg:flex-col lg:justify-center lg:overflow-x-clip lg:py-10">
        <div className="editorial-container space-y-10">
          {/* Header Row */}
          <div className="flex flex-col justify-between gap-6 border-b border-stone-300/60 pb-8 md:flex-row md:items-end">
            <div className="space-y-3">
              <p className="eyebrow-luxury">Visual Tour</p>
              <h2
                className="font-display font-light leading-[1.06] tracking-[-0.02em] text-[#181615]"
                style={{ fontSize: "var(--h1)" }}
              >
                {content.heading ?? "Inside Sagasraa"}
              </h2>
              {content.subheading && (
                <p className="prose-measure font-sans text-base leading-relaxed text-[#595247]">
                  {content.subheading}
                </p>
              )}
            </div>

            <div className="flex flex-col items-start gap-3 md:items-end">
              <Link
                href={content.primaryCtaHref ?? "/gallery"}
                className="btn-luxury group shrink-0"
              >
                <span>{content.primaryCtaLabel ?? "View full gallery"}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.15}
                  aria-hidden="true"
                />
              </Link>
              <p className="hidden font-sans text-[10.5px] uppercase tracking-[0.22em] text-[#A68232] lg:block">
                Scroll to glide through {displayItems.length} photographs
              </p>
            </div>
          </div>

          {/* Horizontal Scroll-Driven Track (Desktop) / Swipe Carousel (Mobile) */}
          <div
            ref={viewportRef}
            className="overflow-x-auto pb-4 lg:overflow-hidden lg:pb-0"
          >
            <div
              ref={trackRef}
              style={
                isDesktop
                  ? { transform: `translate3d(-${translateX}px, 0, 0)` }
                  : undefined
              }
              className="flex snap-x snap-mandatory gap-6 will-change-transform lg:snap-none lg:gap-8"
            >
              {displayItems.map((item, idx) => (
                <Link
                  key={item.id}
                  href="/gallery"
                  className="group block w-[78vw] shrink-0 snap-start space-y-3 sm:w-[46vw] lg:w-[32vw] xl:w-[29vw]"
                >
                  <div className="relative overflow-hidden rounded-none">
                    <PropertyImage
                      src={item.public_url}
                      alt={item.alt_text}
                      focalPoint={item.focal_point}
                      aspectClass={idx % 2 === 0 ? "aspect-[4/3]" : "aspect-[4/5]"}
                      className="rounded-none"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-[#181615]/75 via-[#181615]/10 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      aria-hidden="true"
                    >
                      <span className="font-display italic text-lg text-[#F9F6F0]">
                        {item.display_title}
                      </span>
                      <span className="liquid-glass-dark inline-flex h-9 w-9 items-center justify-center rounded-full text-[#E6C988]">
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.15} />
                      </span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-t border-stone-300/60 pt-2.5">
                    <p className="font-display italic text-sm text-[#595247] transition-colors group-hover:text-[#181615]">
                      {item.display_title}
                    </p>
                    <span className="font-sans text-[10.5px] tracking-[0.2em] text-[#A68232]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Hair-thin scroll progress bar on desktop */}
          <div className="hidden h-[1px] w-full overflow-hidden bg-stone-300/60 lg:block">
            <div
              className="h-full bg-[#C5A059]"
              style={{ width: `${Math.max(4, progress * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
