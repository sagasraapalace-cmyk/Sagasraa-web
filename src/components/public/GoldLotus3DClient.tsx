"use client";

import dynamic from "next/dynamic";

const GoldLotus3D = dynamic(
  () => import("./GoldLotus3D").then((m) => m.GoldLotus3D),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] w-full sm:h-[340px]" aria-hidden="true" />
    ),
  }
);

export function GoldLotus3DClient() {
  return <GoldLotus3D />;
}
