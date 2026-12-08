"use client";

import React from "react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 text-center"
    >
      <p className="eyebrow-label">SAGASRAA</p>
      <h1 className="mt-3 font-display text-4xl font-medium text-charcoal">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md font-sans text-sm text-graphite">
        We encountered an unexpected issue while loading this page. Please try again.
      </p>
      <div className="mt-6">
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
