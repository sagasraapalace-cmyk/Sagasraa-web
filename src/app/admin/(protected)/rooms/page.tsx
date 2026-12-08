import React from "react";
import { getSiteSettings } from "@/lib/data/site";
import { getAllRoomCategoriesAdmin } from "@/lib/data/rooms";
import { getAllMediaAssetsAdmin } from "@/lib/data/media";
import { RoomManager } from "@/components/admin/RoomManager";

export default async function AdminRoomsPage() {
  const [settings, categories, assets] = await Promise.all([
    getSiteSettings(),
    getAllRoomCategoriesAdmin(),
    getAllMediaAssetsAdmin(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">ACCOMMODATION</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          Guest Rooms Management
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Manage the confirmed room count and publish verified room categories once
          bedroom photographs and tariffs are approved.
        </p>
      </div>

      <RoomManager
        initialTotalRooms={settings.total_guest_rooms}
        initialCategories={categories}
        assets={assets}
      />
    </div>
  );
}
