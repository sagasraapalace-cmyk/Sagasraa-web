import React from "react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/data/site";
import { getAllPages } from "@/lib/data/pages";
import { getAllMediaAssetsAdmin } from "@/lib/data/media";
import { getAllRoomCategoriesAdmin } from "@/lib/data/rooms";
import { getBanquetSettings } from "@/lib/data/banquet";
import { getAdminEnquiries } from "@/lib/data/enquiries";
import { LaunchChecklist } from "@/components/admin/LaunchChecklist";

export default async function AdminDashboardPage() {
  const [settings, pages, assets, rooms, banquet, enquiries] = await Promise.all([
    getSiteSettings(),
    getAllPages(),
    getAllMediaAssetsAdmin(),
    getAllRoomCategoriesAdmin(),
    getBanquetSettings(),
    getAdminEnquiries(),
  ]);

  const stats = [
    {
      label: "Published Pages",
      value: pages.filter((p) => p.status === "published").length,
      href: "/admin/pages",
    },
    {
      label: "Media Library Assets",
      value: assets.length,
      href: "/admin/media",
    },
    {
      label: "Configured Guest Rooms",
      value: settings.total_guest_rooms,
      href: "/admin/rooms",
    },
    {
      label: "Stored Enquiries",
      value: enquiries.length,
      href: "/admin/enquiries",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow-label">DASHBOARD</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          Sagasraa Content Overview
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Manage public pages, property photography, guest rooms, banquet hall details,
          and official WhatsApp enquiry settings.
        </p>
      </div>

      {/* Real Inventory Summary Cards — zero manufactured analytics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-card border border-border bg-porcelain p-5 shadow-soft transition-colors hover:border-bronze"
          >
            <p className="font-sans text-xs font-medium uppercase tracking-wider text-taupe">
              {stat.label}
            </p>
            <p className="mt-2 font-display text-4xl font-medium text-charcoal tabular-figures">
              {stat.value}
            </p>
          </Link>
        ))}
      </div>

      <LaunchChecklist
        settings={settings}
        banquet={banquet}
        rooms={rooms}
        assets={assets}
      />
    </div>
  );
}
