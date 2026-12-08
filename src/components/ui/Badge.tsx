import React from "react";
import clsx from "clsx";
import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";

export type BadgeTone = "neutral" | "success" | "warning" | "error";

const toneStyles: Record<BadgeTone, string> = {
  neutral: "bg-linen text-graphite border-border",
  success: "bg-status-success/10 text-status-success border-status-success/25",
  warning: "bg-status-warning/10 text-status-warning border-status-warning/25",
  error: "bg-status-error/10 text-status-error border-status-error/25",
};

const toneIcons: Record<BadgeTone, React.ReactNode> = {
  neutral: <Info className="h-3.5 w-3.5" aria-hidden="true" />,
  success: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
  warning: <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />,
  error: <XCircle className="h-3.5 w-3.5" aria-hidden="true" />,
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-brand border px-2.5 py-1 font-sans text-xs font-medium",
        toneStyles[tone],
        className
      )}
    >
      {toneIcons[tone]}
      <span>{children}</span>
    </span>
  );
}
