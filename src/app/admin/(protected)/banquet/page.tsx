import React from "react";
import { getBanquetSettings } from "@/lib/data/banquet";
import { BanquetManager } from "@/components/admin/BanquetManager";

export default async function AdminBanquetPage() {
  const banquet = await getBanquetSettings();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">EVENTS &amp; CELEBRATIONS</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          Banquet Hall Settings
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Enter confirmed capacity, dimensions, and policies. Unverified fields remain
          hidden from public visitors until explicitly published.
        </p>
      </div>

      <BanquetManager initialBanquet={banquet} />
    </div>
  );
}
