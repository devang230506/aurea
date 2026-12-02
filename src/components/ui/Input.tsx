import { InputHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-theme-border rounded-btn bg-theme-bg text-theme-text placeholder:text-theme-muted focus:border-theme-accent focus:ring-2 focus:ring-theme-accent/25 focus:outline-none transition-all duration-200",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export interface FloatingInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  errorText?: string;
}

export const FloatingInput = forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ label, helperText, errorText, className, id, placeholder = " ", ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="space-y-1.5">
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            placeholder={placeholder}
            aria-invalid={Boolean(errorText) || undefined}
            className={cn(
              "peer w-full min-h-[50px] px-4 pt-5 pb-1.5 text-sm border rounded-btn bg-theme-bg text-theme-text placeholder-transparent focus:outline-none focus:ring-2 transition-all duration-200",
              errorText
                ? "border-theme-sale focus:border-theme-sale focus:ring-theme-sale/25"
                : "border-theme-border focus:border-theme-accent focus:ring-theme-accent/25",
              className
            )}
            {...props}
          />
          <label
            htmlFor={inputId}
            className="pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-theme-muted transition-all duration-200 peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-xs peer-placeholder-shown:font-medium peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.12em] peer-focus:text-theme-accent"
          >
            {label}
          </label>
        </div>
        {errorText ? (
          <p role="alert" className="text-xs text-theme-sale px-1">
            {errorText}
          </p>
        ) : helperText ? (
          <p className="text-xs text-theme-muted px-1">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
FloatingInput.displayName = "FloatingInput";
