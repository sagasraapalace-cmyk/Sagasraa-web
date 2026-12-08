import React from "react";
import clsx from "clsx";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  helperText?: string;
  error?: string;
  currentLength?: number;
}

export function Textarea({
  id,
  label,
  helperText,
  error,
  maxLength,
  currentLength,
  className,
  required,
  rows = 3,
  ...props
}: TextareaProps) {
  const inputId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={inputId}
          className="block font-sans text-sm font-medium text-charcoal"
        >
          {label}
          {required && (
            <span className="ml-1 text-status-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {typeof maxLength === "number" && typeof currentLength === "number" && (
          <span className="tabular-figures text-xs text-taupe">
            {currentLength}/{maxLength}
          </span>
        )}
      </div>
      <textarea
        id={inputId}
        rows={rows}
        maxLength={maxLength}
        required={required}
        suppressHydrationWarning
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={clsx(
          "w-full rounded-control border bg-porcelain px-3.5 py-2.5 font-sans text-base text-charcoal placeholder:text-taupe/70 transition-colors duration-150 focus:border-bronze focus:outline-none disabled:cursor-not-allowed disabled:bg-linen",
          error ? "border-status-error" : "border-border",
          className
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-status-error">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-taupe">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
