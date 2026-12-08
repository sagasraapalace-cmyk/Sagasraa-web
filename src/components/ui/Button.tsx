import React from "react";
import clsx from "clsx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "light";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-bronze text-porcelain hover:bg-bronze-deep active:bg-bronze-deep border border-transparent shadow-soft",
  secondary:
    "bg-porcelain text-charcoal border border-border hover:border-bronze hover:text-bronze-deep",
  ghost:
    "bg-transparent text-charcoal hover:bg-linen border border-transparent",
  danger:
    "bg-status-error text-porcelain hover:opacity-90 border border-transparent",
  light:
    "bg-porcelain/95 text-charcoal hover:bg-porcelain border border-porcelain/20",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-4 py-2 text-sm",
  md: "min-h-[44px] px-6 py-2.5 text-sm",
  lg: "min-h-[48px] px-7 py-3 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  type = "button",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      suppressHydrationWarning
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-control font-sans font-semibold tracking-normal transition-colors duration-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    />
  );
}
