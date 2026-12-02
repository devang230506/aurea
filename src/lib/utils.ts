import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { RingModel, Metal } from "./data";

export type CurrencyCode = "USD" | "EUR" | "GBP" | "AED" | "INR";

const CURRENCY_RATES: Record<CurrencyCode, { rate: number; locale: string }> = {
  USD: { rate: 1, locale: "en-US" },
  EUR: { rate: 0.92, locale: "de-DE" },
  GBP: { rate: 0.79, locale: "en-GB" },
  AED: { rate: 3.67, locale: "en-AE" },
  INR: { rate: 84.5, locale: "en-IN" },
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | undefined, currency: CurrencyCode = "USD"): string {
  const { rate, locale } = CURRENCY_RATES[currency] || CURRENCY_RATES.USD;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format((price || 0) * rate);
}

export function badgeClass(badge: string): string {
  if (badge === "Best Value") {
    return "bg-theme-emerald text-theme-champagne-soft border-theme-accent/40 backdrop-blur-sm";
  }
  if (badge === "Rare Carat Ideal") {
    return "bg-theme-emerald-soft text-theme-champagne-soft border-theme-accent/45 backdrop-blur-sm";
  }
  return "bg-theme-emerald text-theme-emerald-fg border-theme-accent/30 backdrop-blur-sm";
}

export function calculateRingPrice(
  model: RingModel | undefined | null,
  variantId: string | null,
  metal: Metal | undefined | null
): number {
  if (!model || !metal) return 0;
  const variant = model.variants.find((v) => v.id === variantId);
  return model.basePrice + (variant?.price || 0) + metal.price;
}
