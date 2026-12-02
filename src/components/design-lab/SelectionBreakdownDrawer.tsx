"use client";

import { Sheet } from "@/components/ui/Sheet";
import { RingDesignConfig } from "@/lib/design-lab/schema";
import { DesignPriceBreakdown } from "@/lib/design-lab/pricing";
import { GemDimensionsMm } from "@/lib/design-lab/sizing";
import { Diamond } from "@/lib/data";
import { formatPrice } from "@/lib/utils";

interface SelectionBreakdownDrawerProps {
  open: boolean;
  onClose: () => void;
  config: RingDesignConfig;
  dims: GemDimensionsMm;
  pricing: DesignPriceBreakdown;
  selectedDiamond: Diamond | null;
}

export function SelectionBreakdownDrawer({
  open,
  onClose,
  config,
  dims,
  pricing,
  selectedDiamond,
}: SelectionBreakdownDrawerProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Selection Breakdown" side="right">
      <div className="space-y-6 text-sm">
        {/* Setting Specs */}
        <div className="rounded-xl border border-line bg-bg-alt p-4 space-y-2">
          <h4 className="font-serif text-base font-medium text-ink mb-2">Setting Specifications</h4>
          <div className="flex justify-between"><span className="text-ink-soft">Head Style</span><span className="font-medium text-ink">{config.head.style}</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Head Metal</span><span className="font-medium text-ink">{config.head.metal} {config.head.metalColor ?? ""}</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Head Side Stones</span><span className="font-medium text-ink">{config.head.sideType} ({config.head.sideColor})</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Band Style</span><span className="font-medium text-ink">{config.band.style} ({config.band.widthMm}mm)</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Band Metal</span><span className="font-medium text-ink">{config.band.metal} {config.band.metalColor ?? ""}</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Ring Size</span><span className="font-medium text-ink">US {config.ringSize}</span></div>
        </div>

        {/* Diamond Specs */}
        <div className="rounded-xl border border-line bg-bg-alt p-4 space-y-2">
          <h4 className="font-serif text-base font-medium text-ink mb-2">Center Diamond</h4>
          <div className="flex justify-between"><span className="text-ink-soft">Shape &amp; Carat</span><span className="font-medium text-ink">{selectedDiamond ? `${selectedDiamond.carat.toFixed(2)} ct` : `${config.diamond.carat.toFixed(2)} ct`} {config.diamond.shape}</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Color</span><span className="font-medium text-ink">{selectedDiamond ? `${selectedDiamond.color} (${config.diamond.color})` : config.diamond.color}</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">Measurements (mm)</span><span className="font-sans text-xs font-medium tabular-nums text-ink">{dims.lengthMm} × {dims.widthMm} × {dims.depthMm}</span></div>
          <div className="flex justify-between"><span className="text-ink-soft">L/W Ratio</span><span className="font-sans text-xs font-medium tabular-nums text-ink">{dims.lwRatio}</span></div>
          {selectedDiamond && (
            <>
              <div className="flex justify-between"><span className="text-ink-soft">Clarity &amp; Cut</span><span className="font-medium text-ink">{selectedDiamond.clarity} · {selectedDiamond.cut}</span></div>
              <div className="flex justify-between"><span className="text-ink-soft">Certificate</span><span className="font-medium text-ink">{selectedDiamond.cert} {selectedDiamond.certNo}</span></div>
            </>
          )}
        </div>

        {/* Server Price Breakdown */}
        <div className="rounded-xl border border-line bg-card p-4 space-y-2">
          <h4 className="font-serif text-base font-medium text-ink mb-2">Price Breakdown</h4>
          <div className="flex justify-between text-xs"><span className="text-ink-soft">Head Metal ({pricing.breakdown.headWeightGrams}g)</span><span>{formatPrice(pricing.breakdown.headMetalCost)}</span></div>
          <div className="flex justify-between text-xs"><span className="text-ink-soft">Band Metal ({pricing.breakdown.bandWeightGrams}g)</span><span>{formatPrice(pricing.breakdown.bandMetalCost)}</span></div>
          <div className="flex justify-between text-xs"><span className="text-ink-soft">Master Setting Labour</span><span>{formatPrice(pricing.breakdown.labourCost)}</span></div>
          <div className="flex justify-between text-xs"><span className="text-ink-soft">Side &amp; Pavé Diamonds</span><span>{formatPrice(pricing.breakdown.sideStoneCost)}</span></div>
          <div className="border-t border-line pt-2 flex justify-between font-medium"><span>Setting Only</span><span>{formatPrice(pricing.settingPrice)}</span></div>
          <div className="flex justify-between font-medium"><span>Center Diamond</span><span>{selectedDiamond ? formatPrice(pricing.diamondPrice) : "Select Diamond"}</span></div>
          <div className="flex justify-between text-xs text-muted"><span>Discount / Shipping / Tax</span><span>{pricing.discount} until checkout</span></div>
          <div className="border-t border-line pt-2 flex justify-between font-serif text-lg font-medium text-ink">
            <span>Total</span>
            <span className="tabular-nums">{formatPrice(pricing.totalPrice)}</span>
          </div>
          <p className="text-xs text-theme-accent pt-1">Estimated Ship-By Date: <strong>{pricing.shipByDate}</strong></p>
        </div>
      </div>
    </Sheet>
  );
}
