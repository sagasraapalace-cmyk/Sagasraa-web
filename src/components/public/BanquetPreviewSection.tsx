"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";
import type { SectionContent } from "@/types/cms";
import type { MediaAsset } from "@/types/database";

interface BanquetPreviewSectionProps {
  content: SectionContent;
  primaryMedia?: MediaAsset;
  secondaryMedia?: MediaAsset;
  assets?: MediaAsset[];
}

interface BanquetView {
  key: string;
  label: string;
  src: string;
  alt: string;
  caption: string;
  focalPoint: string;
}

export function BanquetPreviewSection({
  content,
  primaryMedia,
  secondaryMedia,
  assets = [],
}: BanquetPreviewSectionProps) {
  const views: BanquetView[] = useMemo(() => {
    const bySlug = new Map(assets.map((a) => [a.slug, a]));

    const candidates: Array<{
      key: string;
      label: string;
      slug: string;
      fallbackSrc: string;
      fallbackAlt: string;
      fallbackCaption: string;
      mediaOverride?: MediaAsset;
    }> = [
      {
        key: "stage-wide",
        label: "I · Main Stage",
        slug: "banquet-hall-wide-stage",
        fallbackSrc: "/images/sagasraa/banquet-hall-wide-stage.webp",
        fallbackAlt: "Wide interior view of Sagasraa main banquet hall",
        fallbackCaption: "Wide interior view of the banquet hall looking toward the central stage.",
        mediaOverride: primaryMedia,
      },
      {
        key: "stage-front",
        label: "II · Front View",
        slug: "banquet-hall-stage-front",
        fallbackSrc: "/images/sagasraa/banquet-hall-stage-front.webp",
        fallbackAlt: "Front stage view of Sagasraa banquet hall",
        fallbackCaption: "Front stage framing with architectural ceiling lighting.",
        mediaOverride: secondaryMedia,
      },
      {
        key: "seating",
        label: "III · Center Seating",
        slug: "banquet-hall-seating-center",
        fallbackSrc: "/images/sagasraa/banquet-hall-seating-center.webp",
        fallbackAlt: "Center seating view inside Sagasraa banquet hall",
        fallbackCaption: "Central seating layout prepared for family gatherings.",
      },
      {
        key: "alcove",
        label: "IV · Side Alcove",
        slug: "banquet-hall-side-alcove",
        fallbackSrc: "/images/sagasraa/banquet-hall-side-alcove.webp",
        fallbackAlt: "Side architectural alcove inside Sagasraa banquet hall",
        fallbackCaption: "Warm recessed alcoves and ambient side-wall detailing.",
      },
    ];

    return candidates.map((c) => {
      const m = c.mediaOverride ?? bySlug.get(c.slug);
      return {
        key: c.key,
        label: c.label,
        src: m?.public_url ?? c.fallbackSrc,
        alt: m?.alt_text ?? c.fallbackAlt,
        caption: m?.caption ?? c.fallbackCaption,
        focalPoint: m?.focal_point ?? "50% 50%",
      };
    });
  }, [assets, primaryMedia, secondaryMedia]);

  const sectionRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [scrollPos, setScrollPos] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [autoPausedUntil, setAutoPausedUntil] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const updateMatch = () => setIsDesktop(mq.matches);
    updateMatch();
    mq.addEventListener("change", updateMatch);
    return () => mq.removeEventListener("change", updateMatch);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isDesktop || !isInView || views.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = setInterval(() => {
      if (Date.now() < autoPausedUntil) return;
      setScrollPos((prev) => (Math.round(prev) + 1) % views.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [isDesktop, isInView, views.length, autoPausedUntil]);

  useEffect(() => {
    if (!isDesktop) return;

    let rafId = 0;
    const updateFromScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const headerOffset = 82;
      const scrollable = el.offsetHeight - (window.innerHeight - headerOffset);
      if (scrollable <= 0) return;

      const raw = (headerOffset - rect.top) / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setScrollPos(clamped * (views.length - 1));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isDesktop, views.length]);

  const activeIndex = Math.round(scrollPos);
  const activeView = views[activeIndex] ?? views[0];
  const progressPercent =
    views.length > 1 ? (scrollPos / (views.length - 1)) * 100 : 100;

  const handleTabClick = (idx: number) => {
    if (!isDesktop || !sectionRef.current) {
      setAutoPausedUntil(Date.now() + 8000);
      setScrollPos(idx);
      return;
    }

    const el = sectionRef.current;
    const headerOffset = 82;
    const scrollable = el.offsetHeight - (window.innerHeight - headerOffset);
    if (scrollable <= 0) {
      setScrollPos(idx);
      return;
    }

    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    const targetProgress = idx / (views.length - 1);
    const targetScrollY = sectionTop - headerOffset + targetProgress * scrollable;

    window.scrollTo({ top: targetScrollY, behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      className="relative border-y border-[#C5A049]/20 bg-[#F5EFE4] text-[#181615] lg:min-h-[260vh]"
    >
      {/* Sticky full-height showcase runway on desktop */}
      <div className="relative overflow-x-clip py-16 lg:sticky lg:top-[82px] lg:flex lg:min-h-[calc(100vh-82px)] lg:items-center lg:py-8">
        {/* Whisper-soft ambient champagne glow */}
        <div
          className="pointer-events-none absolute right-0 top-0 h-[440px] w-[440px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #E7CA7E 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="editorial-container relative z-10 w-full space-y-8">
          {/* Header Row + Seamless French Architectural Tabs */}
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="eyebrow-luxury">
                Celebrations &amp; Gatherings
              </p>
              <h2
                className="font-display font-medium leading-[1.04] tracking-[-0.02em] text-[#181615]"
                style={{ fontSize: "clamp(2.1rem, 3.6vw, 3.25rem)" }}
              >
                {content.heading ?? "The Banquet Hall"}
              </h2>
              {content.body && (
                <p className="prose-measure font-sans text-[15px] leading-[1.68] text-[#595247] lg:text-[16px]">
                  {content.body}
                </p>
              )}
            </div>

            <div className="relative border-b border-[#C5A049]/25">
              <div
                role="tablist"
                aria-label="Banquet hall perspectives"
                className="flex flex-wrap items-center gap-6 md:gap-8"
              >
                {views.map((view, idx) => {
                  const active = idx === activeIndex;
                  const [numeral, ...titleParts] = view.label.split(" · ");
                  const title = titleParts.join(" ");
                  return (
                    <button
                      key={view.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleTabClick(idx)}
                      className={clsx(
                        "group relative pb-3.5 text-left transition-colors duration-300",
                        active
                          ? "text-[#181615]"
                          : "text-[#595247]/70 hover:text-[#181615]"
                      )}
                    >
                      <span className="inline-flex items-baseline gap-2">
                        <span
                          className={clsx(
                            "font-display italic text-sm transition-colors",
                            active ? "text-[#A68232]" : "text-[#A68232]/60 group-hover:text-[#A68232]"
                          )}
                        >
                          {numeral}.
                        </span>
                        <span className="font-sans text-[11px] font-medium uppercase tracking-[0.18em]">
                          {title}
                        </span>
                      </span>
                      <span
                        className={clsx(
                          "absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[#C5A049] transition-transform duration-300 origin-left",
                          active ? "scale-x-100" : "scale-x-0"
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
              {/* Hair-thin scroll progression indicator */}
              <div
                className="pointer-events-none absolute bottom-[-1px] left-0 hidden h-[1.5px] bg-gradient-to-r from-[#A68232] via-[#E7CA7E] to-[#C5A049] opacity-60 lg:block"
                style={{ width: `${Math.max(4, progressPercent)}%` }}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Scroll-driven Sliding + Cross-fading Showcase Frame (Edge-Bleed on Desktop, Swipeable on Mobile) */}
          <figure className="lg:-mr-[var(--gutter)]">
            <div
              className="relative aspect-[4/3] w-full overflow-hidden rounded-none border-y border-l border-[#C5A049]/40 bg-[#EFE4C8] shadow-[0_32px_70px_-22px_rgba(138,104,50,0.32)] touch-pan-y lg:aspect-[16/8.2]"
              onTouchStart={(e) => {
                const touch = e.touches[0];
                if (touch) {
                  touchStartRef.current = { x: touch.clientX, y: touch.clientY };
                }
              }}
              onTouchEnd={(e) => {
                if (isDesktop || !touchStartRef.current || views.length <= 1) return;
                const touch = e.changedTouches[0];
                if (!touch) return;
                const dx = touch.clientX - touchStartRef.current.x;
                const dy = touch.clientY - touchStartRef.current.y;
                touchStartRef.current = null;
                if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.1) {
                  setAutoPausedUntil(Date.now() + 8000);
                  setScrollPos((prev) => {
                    const current = Math.round(prev);
                    return dx < 0
                      ? (current + 1) % views.length
                      : (current - 1 + views.length) % views.length;
                  });
                }
              }}
            >
              {views.map((view, idx) => {
                const delta = idx - scrollPos;
                const absDelta = Math.abs(delta);
                const opacity = absDelta >= 1 ? 0 : 1 - absDelta;
                const translateX = delta * 14;
                const scale = 1 + absDelta * 0.03;

                return (
                  <img
                    key={view.key}
                    src={view.src}
                    alt={view.alt}
                    loading={idx === 0 ? "eager" : "lazy"}
                    style={{
                      objectPosition: view.focalPoint,
                      opacity,
                      transform: `translate3d(${translateX}%, 0, 0) scale(${scale})`,
                      transition: isDesktop
                        ? "none"
                        : "opacity 700ms cubic-bezier(0.16, 1, 0.3, 1), transform 700ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                    className="absolute inset-0 h-full w-full object-cover will-change-transform"
                  />
                );
              })}

              {/* Mobile Prev / Next Tap Controls */}
              {views.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous banquet hall view"
                    onClick={() => {
                      setAutoPausedUntil(Date.now() + 8000);
                      setScrollPos((prev) => (Math.round(prev) - 1 + views.length) % views.length);
                    }}
                    className="absolute left-2.5 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#C5A049]/45 bg-[#181615]/60 text-[#F9F6F0] backdrop-blur-sm transition-colors hover:bg-[#181615]/85 lg:hidden"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next banquet hall view"
                    onClick={() => {
                      setAutoPausedUntil(Date.now() + 8000);
                      setScrollPos((prev) => (Math.round(prev) + 1) % views.length);
                    }}
                    className="absolute right-2.5 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#C5A049]/45 bg-[#181615]/60 text-[#F9F6F0] backdrop-blur-sm transition-colors hover:bg-[#181615]/85 lg:hidden"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}

              {/* Floating Liquid Glass perspective caption bar */}
              <div
                className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 sm:inset-x-4 sm:bottom-4 md:inset-x-6 md:bottom-6"
                aria-hidden="true"
              >
                <div className="liquid-glass-dark flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 sm:rounded-full sm:px-6 sm:py-3">
                  <p className="font-display italic text-sm leading-snug text-[#F9F6F0] sm:text-base md:text-lg">
                    {activeView.caption}
                  </p>
                  <span className="shrink-0 font-sans text-[10px] uppercase tracking-[0.2em] text-[#E6C988] sm:text-[10.5px] sm:tracking-[0.22em]">
                    0{activeIndex + 1} / 0{views.length}
                  </span>
                </div>
              </div>
            </div>
          </figure>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href={content.primaryCtaHref ?? "/banquet"}
                className="btn-luxury group"
              >
                <span>{content.primaryCtaLabel ?? "Explore the banquet hall"}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.15}
                  aria-hidden="true"
                />
              </Link>
              {content.secondaryCtaLabel && (
                <Link
                  href={content.secondaryCtaHref ?? "/banquet#enquiry"}
                  className="link-editorial"
                >
                  {content.secondaryCtaLabel}
                </Link>
              )}
            </div>

            <p className="hidden font-sans text-xs tracking-[0.16em] uppercase text-[#6E6659] lg:block">
              Scroll to explore perspectives
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
