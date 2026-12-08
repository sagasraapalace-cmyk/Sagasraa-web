"use client";

import dynamic from "next/dynamic";

const ChampagneMotes = dynamic(
  () => import("./ChampagneMotes").then((m) => m.ChampagneMotes),
  { ssr: false }
);

export function ChampagneMotesClient() {
  return <ChampagneMotes />;
}
