"use client";
import Image from "next/image";
import { Fragment } from "react";
import { Diamond } from "@/lib/data";
import { DiamondCard } from "./DiamondCard";
import { Button } from "@/components/ui/Button";
import { formatPrice, cn, type CurrencyCode } from "@/lib/utils";

interface DiamondGridProps {
  diamonds: Diamond[];
  viewMode: "grid" | "list";
  currency?: CurrencyCode;
  selectedId: string | null;
  expandedId: string | null;
  onSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onViewDetails: (id: string) => void;
}

export function DiamondGrid({
  diamonds,
  viewMode,
  currency = "USD",
  selectedId,
  expandedId,
  onSelect,
  onToggleExpand,
  onViewDetails,
}: DiamondGridProps) {
  if (diamonds.length === 0) {
    return (
      <div className="text-center py-20 bg-card border border-line rounded-3xl">
        <svg
          width="56"
          height="56"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="mx-auto text-muted mb-4"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <h3 className="font-serif text-2xl font-medium text-ink mb-2">No diamonds match your selection</h3>
        <p className="text-sm text-ink-soft mb-6 max-w-md mx-auto">
          Try widening your carat, color, clarity, or price sliders to explore our global vault.
        </p>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="bg-card border border-line rounded-2xl overflow-hidden shadow-[0_8px_30px_rgba(26,26,26,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-theme-emerald text-theme-emerald-fg text-[11px] font-semibold uppercase tracking-[0.14em]">
                <th className="py-4 px-5">Shape &amp; Origin</th>
                <th className="py-4 px-4">Price</th>
                <th className="py-4 px-4">Carat</th>
                <th className="py-4 px-4">Color</th>
                <th className="py-4 px-4">Clarity</th>
                <th className="py-4 px-4">Cut</th>
                <th className="py-4 px-4">Lab</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {diamonds.map((d) => {
                const isSelected = selectedId === d.id;
                const isExpanded = expandedId === d.id;
                return (
                  <Fragment key={d.id}>
                    <tr
                      onClick={() => onToggleExpand(d.id)}
                      className={cn(
                        "cursor-pointer transition-colors",
                        isSelected
                          ? "bg-theme-emerald text-theme-emerald-fg"
                          : isExpanded
                          ? "bg-bg-alt text-ink"
                          : "hover:bg-bg/80 text-ink"
                      )}
                    >
                      <td className="py-3.5 px-5 font-medium">
                        <div className="flex items-center gap-3">
                          <Image
                            src={d.image}
                            alt={`${d.carat.toFixed(2)} ct ${d.shape} diamond`}
                            width={32}
                            height={32}
                            loading="lazy"
                            className="w-8 h-8 rounded-lg object-cover border border-line/40 flex-shrink-0"
                          />
                          <div>
                            <span className="block">
                              {d.shape} ({d.returnable ? "R" : "F"})
                              {isSelected ? " — Selected" : ""}
                            </span>
                            <span
                              className={cn(
                                "text-[11px]",
                                isSelected ? "text-gold-light" : "text-muted"
                              )}
                            >
                              {d.type}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-baseline gap-2">
                          {d.compareAt > d.price && (
                            <span
                              className={cn(
                                "text-xs line-through",
                                isSelected ? "text-white/55" : "text-muted"
                              )}
                            >
                              {formatPrice(d.compareAt, currency)}
                            </span>
                          )}
                          <span className="font-semibold">{formatPrice(d.price, currency)}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium">{d.carat.toFixed(2)} ct</td>
                      <td className="py-3.5 px-4">{d.color}</td>
                      <td className="py-3.5 px-4">{d.clarity}</td>
                      <td className="py-3.5 px-4">{d.cut}</td>
                      <td className="py-3.5 px-4 text-xs font-semibold">{d.cert}</td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-theme-surface text-theme-text animate-fade-in">
                        <td colSpan={7} className="p-6 border-t border-line">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1">
                              <Image
                                src={d.image}
                                alt={`${d.carat.toFixed(2)}ct ${d.shape} diamond`}
                                width={96}
                                height={96}
                                loading="lazy"
                                className="w-24 h-24 rounded-xl object-cover border border-line flex-shrink-0"
                              />
                              <div className="space-y-3 flex-1">
                                <h4 className="font-serif text-lg font-medium text-ink">
                                  {d.cert} Certified {d.carat.toFixed(2)} {d.color}-{d.clarity} {d.shape}{" "}
                                  {d.type === "Lab-Grown" ? "Lab-Created" : "Natural"} Diamond (
                                  {d.returnable ? "R" : "F"})
                                </h4>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-xs text-ink-soft">
                                  <div>
                                    <span className="text-muted block">Measurements</span>
                                    <span className="font-medium text-ink">{d.measurements}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted block">L/W Ratio</span>
                                    <span className="font-medium text-ink">{d.lwRatio.toFixed(2)}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted block">Table / Depth</span>
                                    <span className="font-medium text-ink">
                                      {d.table}% / {d.depth}%
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-muted block">Polish / Symmetry</span>
                                    <span className="font-medium text-ink">
                                      {d.polish} / {d.symmetry}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex sm:flex-row lg:flex-col gap-2.5 lg:w-52 flex-shrink-0">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1 rounded-xl"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onViewDetails(d.id);
                                }}
                              >
                                View Diamond Details
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                className="flex-1 rounded-xl"
                                disabled={isSelected}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelect(d.id);
                                }}
                              >
                                {isSelected ? "Selected ✓" : "Select Stone"}
                              </Button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      role="list"
      aria-label="Diamond gallery"
    >
      {diamonds.map((diamond) => (
        <DiamondCard
          key={diamond.id}
          diamond={diamond}
          currency={currency}
          isSelected={selectedId === diamond.id}
          onSelect={() => onSelect(diamond.id)}
          onViewDetails={() => onViewDetails(diamond.id)}
        />
      ))}
    </div>
  );
}
