import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "champagne";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", disabled, children, type = "button", ...props }, ref) => {
    const base =
      "btn-luxury-sheen inline-flex items-center justify-center font-medium tracking-[0.06em] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-btn focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-theme-emerald text-theme-emerald-fg border border-theme-accent/30 shadow-emerald hover:bg-theme-emerald-soft",
      champagne:
        "bg-theme-accent text-theme-accent-fg border border-theme-accent hover:bg-theme-champagne-soft shadow-emerald",
      secondary:
        "bg-theme-surface text-theme-text border border-theme-border hover:border-theme-accent hover:bg-theme-elevated",
      ghost: "text-theme-soft hover:text-theme-text hover:bg-theme-elevated",
      outline:
        "border border-theme-border bg-transparent text-theme-text hover:border-theme-accent hover:bg-theme-elevated",
    };
    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "min-h-[38px] px-3.5 py-2 text-xs",
      md: "min-h-[44px] px-5 py-2.5 text-sm",
      lg: "min-h-[50px] px-7 py-3.5 text-sm",
    };
    return (
      <button
        ref={ref}
        type={type}
        className={cn(base, variants[variant], sizes[size], className)}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
