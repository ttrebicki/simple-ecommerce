"use client";

import React, { forwardRef, useId } from "react";
import clsx from "clsx";
import { TextFieldProps } from "./types";

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, id, className, description, error, ...inputProps }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <div className={clsx("flex min-w-0 flex-1 flex-col gap-2", className)}>
        <label htmlFor={inputId} className="text-sm font-medium tracking-normal">
          {label}
        </label>

        <input
          {...inputProps}
          id={inputId}
          ref={ref}
          aria-invalid={!!error}
          aria-describedby={
            error
              ? `${inputId}-error`
              : description
              ? `${inputId}-desc`
              : undefined
          }
          className={clsx(
            "min-h-13 w-full rounded-control border bg-surface px-4 py-3 placeholder:text-muted focus:outline-2 focus:-outline-offset-1 disabled:border-line disabled:bg-subtle disabled:text-muted",
            error
              ? "border-danger focus:outline-danger"
              : "border-control focus:outline-accent-strong"
          )}
        />

        {description && !error && (
          <p id={`${inputId}-desc`} className="text-sm text-muted">
            {description}
          </p>
        )}

        {error && (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="text-sm text-danger"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

TextField.displayName = "TextField";
