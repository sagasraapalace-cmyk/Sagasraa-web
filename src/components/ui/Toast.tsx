"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, XCircle, X } from "lucide-react";

export interface ToastMessage {
  tone: "success" | "warning" | "error";
  text: string;
}

export function Toast({
  message,
  onDismiss,
}: {
  message: ToastMessage | null;
  onDismiss: () => void;
}) {
  if (!message) return null;

  const styles = {
    success: "border-status-success/30 bg-porcelain text-status-success",
    warning: "border-status-warning/30 bg-porcelain text-status-warning",
    error: "border-status-error/30 bg-porcelain text-status-error",
  }[message.tone];

  const Icon =
    message.tone === "success"
      ? CheckCircle2
      : message.tone === "warning"
        ? AlertTriangle
        : XCircle;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-md items-start gap-3 rounded-card border px-4 py-3.5 shadow-elevated ${styles}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p className="font-sans text-sm font-medium text-charcoal">{message.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-2 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-brand text-taupe hover:bg-linen hover:text-charcoal"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
