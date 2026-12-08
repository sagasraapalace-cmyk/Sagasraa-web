import React from "react";
import clsx from "clsx";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
}

export function Select({
  id,
  label,
  options,
  helperText,
  error,
  className,
  required,
  ...props
}: SelectProps) {
  const selectId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const errorId = `${selectId}-error`;

  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={selectId}
        className="block font-sans text-sm font-medium text-charcoal"
      >
        {label}
        {required && (
          <span className="ml-1 text-status-error" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        id={selectId}
        required={required}
        suppressHydrationWarning
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={clsx(
          "min-h-[44px] w-full rounded-control border bg-porcelain px-3.5 py-2.5 font-sans text-base text-charcoal transition-colors duration-150 focus:border-bronze focus:outline-none",
          error ? "border-status-error" : "border-border",
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-status-error">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-taupe">{helperText}</p>
      ) : null}
    </div>
  );
}
