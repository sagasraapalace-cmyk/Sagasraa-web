"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  BedDouble,
  Sparkles,
  MessageCircle,
  Palette,
  Compass,
  Inbox,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Pages & Sections", href: "/admin/pages", icon: FileText },
  { label: "Media Library", href: "/admin/media", icon: ImageIcon },
  { label: "Rooms", href: "/admin/rooms", icon: BedDouble },
  { label: "Banquet Hall", href: "/admin/banquet", icon: Sparkles },
  { label: "WhatsApp & Contact", href: "/admin/whatsapp", icon: MessageCircle },
  { label: "Navigation", href: "/admin/navigation", icon: Compass },
  { label: "Theme & Tokens", href: "/admin/theme", icon: Palette },
  { label: "Enquiries", href: "/admin/enquiries", icon: Inbox },
];

export function AdminShell({
  adminEmail,
  adminRole,
  children,
}: {
  adminEmail: string;
  adminRole: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch {
      setSigningOut(false);
    }
  };

  const renderNavLinks = () => (
    <nav aria-label="Admin navigation" className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setDrawerOpen(false)}
            className={clsx(
              "flex min-h-[44px] items-center gap-3 rounded-control px-3.5 text-sm font-medium transition-colors",
              active
                ? "bg-bronze text-porcelain"
                : "text-ivory/80 hover:bg-porcelain/10 hover:text-porcelain"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-ivory lg:flex">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:justify-between bg-walnut-night p-5 text-ivory">
        <div className="space-y-6">
          <div className="border-b border-porcelain/10 pb-4">
            <p className="font-display text-2xl font-semibold uppercase tracking-[0.16em] text-porcelain">
              Sagasraa
            </p>
            <p className="mt-1 font-sans text-xs text-champagne-mist">
              Hospitality CMS &middot; {adminRole}
            </p>
          </div>
          {renderNavLinks()}
        </div>

        <div className="space-y-3 border-t border-porcelain/10 pt-4 text-xs">
          <p className="truncate text-ivory/65" title={adminEmail}>
            {adminEmail}
          </p>
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-control border border-porcelain/20 px-3 text-xs font-medium text-porcelain hover:bg-porcelain/10"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Public Site</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-control px-3 text-xs font-medium text-ivory/75 hover:bg-porcelain/10 hover:text-porcelain"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{signingOut ? "Signing out..." : "Sign out"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="flex h-16 items-center justify-between border-b border-border bg-walnut-night px-4 text-porcelain lg:hidden">
        <span className="font-display text-xl font-semibold uppercase tracking-[0.14em]">
          Sagasraa CMS
        </span>
        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-label={drawerOpen ? "Close admin menu" : "Open admin menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-control hover:bg-porcelain/10"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {drawerOpen && (
        <div className="bg-walnut-night px-4 pb-6 pt-2 text-ivory lg:hidden">
          {renderNavLinks()}
          <div className="mt-4 flex items-center justify-between border-t border-porcelain/10 pt-4 text-xs">
            <Link href="/" target="_blank" className="text-champagne-mist underline">
              View Public Site
            </Link>
            <button type="button" onClick={handleSignOut} className="text-ivory/80">
              Sign out
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 p-5 md:p-8 lg:p-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
