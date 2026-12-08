import React from "react";
import clsx from "clsx";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export function Input({
  id,
  label,
  helperText,
  error,
  className,
  required,
  ...props
}: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="w-full space-y-1.5">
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
      <input
        id={inputId}
        required={required}
        suppressHydrationWarning
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={clsx(
          "min-h-[44px] w-full rounded-control border bg-porcelain px-3.5 py-2.5 font-sans text-base text-charcoal placeholder:text-taupe/70 transition-colors duration-150 focus:border-bronze focus:outline-none disabled:cursor-not-allowed disabled:bg-linen",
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
