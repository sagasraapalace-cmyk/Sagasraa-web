"use client";

import dynamic from "next/dynamic";

const GoldSilkWave = dynamic(
  () => import("./GoldSilkWave").then((m) => m.GoldSilkWave),
  { ssr: false }
);

export function GoldSilkWaveClient() {
  return <GoldSilkWave />;
}
