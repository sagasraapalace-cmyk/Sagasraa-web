"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import clsx from "clsx";
import { BrandMark } from "@/components/ui/BrandMark";
import type { NavItem } from "@/types/cms";

interface SiteHeaderProps {
  brandName: string;
  navItems: NavItem[];
}

/**
 * Scroll-aware Warm Ivory translucent sticky bar with Lotus BrandMark
 * and a full-height luxury mobile slide-over drawer.
 */
export function SiteHeader({ brandName, navItems }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const visibleNav = navItems.filter((item) => item.visible);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={clsx(
          "sticky top-0 z-40 h-[74px] md:h-[82px] transition-all duration-300 liquid-glass border-x-0 border-t-0",
          scrolled
            ? "border-b border-white/60 shadow-[0_14px_38px_-14px_rgba(24,22,21,0.16)]"
            : "border-b border-white/40 shadow-none"
        )}
      >
        <div className="editorial-container flex h-full items-center justify-between gap-6">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 sm:gap-3 font-display text-[22px] sm:text-[28px] md:text-[32px] font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase text-[#181615]"
          >
            <BrandMark className="transition-transform duration-500 group-hover:scale-105" />
            <span>{brandName}</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
            {visibleNav.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    "relative py-2 font-sans text-[13px] uppercase tracking-[0.12em] transition-colors duration-200",
                    active
                      ? "font-semibold text-[#181615]"
                      : "font-medium text-[#4A4338] hover:text-[#181615]"
                  )}
                >
                  {item.label}
                  <span
                    className={clsx(
                      "absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#8A7848] via-[#C9A24D] to-[#8A7848] transition-transform duration-300 origin-left",
                      active ? "scale-x-100" : "scale-x-0"
                    )}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/rooms#enquiry"
              className="relative hidden sm:inline-flex items-center py-2 font-sans text-[13px] font-semibold tracking-[0.14em] uppercase text-[#181615] transition-colors duration-300 hover:text-[#A68232] after:absolute after:bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-[#C5A059] after:transition-all after:duration-500 hover:after:w-full"
            >
              Enquire
            </Link>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center text-[#181615] transition-opacity hover:opacity-70 lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.15} />
              ) : (
                <span className="flex w-6 flex-col items-end gap-[6px]" aria-hidden="true">
                  <span className="block h-[1px] w-6 bg-[#181615]" />
                  <span className="block h-[1px] w-4 bg-[#181615]" />
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-height Luxury Mobile Slide-Over Drawer */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!menuOpen}
        className={clsx(
          "fixed inset-0 z-50 lg:hidden transition-all duration-300",
          menuOpen ? "pointer-events-auto visible" : "pointer-events-none invisible"
        )}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className={clsx(
            "absolute inset-0 bg-[#1A1917]/50 backdrop-blur-sm transition-opacity duration-300",
            menuOpen ? "opacity-100" : "opacity-0"
          )}
        />

        <div
          className={clsx(
            "absolute right-0 top-0 flex h-full w-full max-w-sm flex-col justify-between bg-[#1A1917] p-7 text-[#FDFBF7] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            menuOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-[#F7F3EA]/12 pb-5">
              <div className="inline-flex items-center gap-3 font-display text-2xl font-medium uppercase tracking-[0.14em] text-[#FDFBF7]">
                <BrandMark />
                <span>{brandName}</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F7F3EA]/20 text-[#F7F3EA] hover:border-[#E8C97A] hover:text-[#E8C97A]"
              >
                <X className="h-5 w-5" strokeWidth={1.15} />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {visibleNav.map((item, idx) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    style={{ transitionDelay: `${idx * 40}ms` }}
                    className={clsx(
                      "flex items-center justify-between border-b border-[#F7F3EA]/10 py-4 font-display text-2xl transition-colors",
                      active
                        ? "text-[#E8C97A]"
                        : "text-[#F7F3EA]/85 hover:text-[#E8C97A]"
                    )}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 opacity-60" strokeWidth={1.15} aria-hidden="true" />
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 border-t border-[#F7F3EA]/12 pt-6">
            <Link
              href="/rooms#enquiry"
              onClick={() => setMenuOpen(false)}
              className="btn-gold w-full justify-center"
            >
              Enquire about rooms
            </Link>
            <Link
              href="/banquet#enquiry"
              onClick={() => setMenuOpen(false)}
              className="btn-glass w-full justify-center"
            >
              Banquet event enquiry
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
