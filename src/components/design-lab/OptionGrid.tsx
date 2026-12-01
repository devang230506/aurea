"use client";
import type { ReactNode } from "react";
import { cn, formatPrice } from "@/lib/utils";

interface OptionGridProps<T extends { id: string; name: string; price?: number }> {
  options: T[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  renderOption: (opt: T) => ReactNode;
  columns?: 2 | 3;
  showPrice?: boolean;
}

export function OptionGrid<T extends { id: string; name: string; price?: number }>({
  options,
  selectedId,
  onSelect,
  renderOption,
  columns = 3,
  showPrice = true,
}: OptionGridProps<T>) {
  return (
    <div
      className={cn(
        "grid gap-3",
        columns === 3 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"
      )}
      role="radiogroup"
    >
      {options.map((opt) => {
        const isSelected = selectedId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            className={cn(
              "relative group p-4 border-2 rounded-xl transition-all duration-200 text-left",
              isSelected ? "border-ink bg-ink/5" : "border-line hover:border-gold/50"
            )}
            role="radio"
            aria-checked={isSelected}
          >
            <div className="aspect-square rounded-lg overflow-hidden bg-bg-alt bg-ring-placeholder mb-3 relative flex items-center justify-center">
              {renderOption(opt)}
            </div>
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium text-sm text-ink">{opt.name}</p>
              {showPrice && opt.price !== undefined && (
                <span
                  className={cn(
                    "text-sm font-medium",
                    opt.price > 0 ? "text-gold" : opt.price < 0 ? "text-emerald-600" : "text-ink"
                  )}
                >
                  {opt.price > 0 ? "+" : ""}
                  {formatPrice(opt.price)}
                </span>
              )}
            </div>
            {isSelected && (
              <div className="absolute bottom-2 right-2 w-5 h-5 bg-ink text-white rounded-full flex items-center justify-center text-xs">
                ✓
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
