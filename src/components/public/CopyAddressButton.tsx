"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyAddressButton({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="btn-luxury"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" strokeWidth={1.15} aria-hidden="true" />
          <span>Address Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" strokeWidth={1.15} aria-hidden="true" />
          <span>Copy Address</span>
        </>
      )}
    </button>
  );
}
