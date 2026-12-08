"use client";

import dynamic from "next/dynamic";

const GoldGlobe = dynamic(
  () => import("./GoldGlobe").then((m) => m.GoldGlobe),
  {
    ssr: false,
    loading: () => (
      <div className="h-[260px] w-full sm:h-[300px] lg:h-[320px]" aria-hidden="true" />
    ),
  }
);

export function GoldGlobeClient() {
  return <GoldGlobe />;
}
