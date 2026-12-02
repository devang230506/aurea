"use client";

import { Sheet } from "@/components/ui/Sheet";
import { RingDesignConfig } from "@/lib/design-lab/schema";
import { DesignPriceBreakdown } from "@/lib/design-lab/pricing";
import { GemDimensionsMm } from "@/lib/design-lab/sizing";
import { Diamond } from "@/lib/data";
import { formatPrice, type CurrencyCode } from "@/lib/utils";

interface SelectionBreakdownDrawerProps {
  open: boolean;
  onClose: () => void;
  config: RingDesignConfig;
  dims: GemDimensionsMm;
  pricing: DesignPriceBreakdown;
  selectedDiamond: Diamond | null;
  currency?: CurrencyCode;
  gstRatePct?: number;
  monthlyEmiUsd?: number;
  onEditSection?: (section: "style" | "metal" | "side" | "diamond") => void;
}

export function SelectionBreakdownDrawer({
  open,
  onClose,
  config,
  dims,
  pricing,
  selectedDiamond,
  currency = "USD",
  gstRatePct = 0,
  monthlyEmiUsd,
  onEditSection,
}: SelectionBreakdownDrawerProps) {
  const gstAmount = gstRatePct > 0 ? Math.round((pricing.totalPrice * gstRatePct) / 100) : 0;
  const grandTotal = pricing.totalPrice + gstAmount;
  const emiEstimate = monthlyEmiUsd ?? Math.round(grandTotal / 12);

  const EditLink = ({ target }: { target: "style" | "metal" | "side" | "diamond" }) =>
    onEditSection ? (
      <button
        type="button"
        onClick={() => {
          onEditSection(target);
          onClose();
        }}
        className="text-xs font-medium text-theme-accent-text hover:underline cursor-pointer"
      >
        Edit
      </button>
    ) : null;

  return (
    <Sheet open={open} onClose={onClose} title="Selection Breakdown" side="right">
      <div className="space-y-5 text-sm">
        {/* Setting Specs */}
        <div className="rounded-xl border border-theme-border bg-theme-bg p-4 space-y-2.5">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-serif text-base font-medium text-theme-text">Setting Specifications</h4>
            <EditLink target="style" />
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-theme-soft">Head Style</span>
            <span className="font-medium text-theme-text text-right">{config.head.style}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-theme-soft inline-flex items-center gap-2">
              Metal Finish <EditLink target="metal" />
            </span>
            <span className="font-medium text-theme-text text-right">
              {config.head.metal} {config.head.metalColor ?? ""}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-theme-soft inline-flex items-center gap-2">
              Side Diamonds <EditLink target="side" />
            </span>
            <span className="font-medium text-theme-text text-right">
              {config.head.sideType} ({config.head.sideColor})
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-theme-soft">Band Profile</span>
            <span className="font-medium text-theme-text text-right">
              {config.band.style} ({config.band.widthMm}mm)
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-theme-soft">Ring Size</span>
            <span className="font-medium text-theme-text">US {config.ringSize}</span>
          </div>
        </div>

        {/* Center Stone Specs */}
        <div className="rounded-xl border border-theme-border bg-theme-bg p-4 space-y-2">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-serif text-base font-medium text-theme-text">Center Diamond</h4>
            <EditLink target="diamond" />
          </div>
          {selectedDiamond ? (
            <>
              <div className="flex justify-between">
                <span className="text-theme-soft">Cut &amp; Carat</span>
                <span className="font-medium text-theme-text">
                  {selectedDiamond.carat.toFixed(2)} ct {selectedDiamond.shape}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-soft">Color &amp; Clarity</span>
                <span className="font-medium text-theme-text">
                  {selectedDiamond.color} · {selectedDiamond.clarity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-soft">Certificate</span>
                <span className="font-medium text-theme-text break-all">
                  {selectedDiamond.cert} {selectedDiamond.certNo}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-soft">Dimensions</span>
                <span className="font-sans text-xs font-medium tabular-nums text-theme-text">
                  {dims.lengthMm} × {dims.widthMm} × {dims.depthMm} mm
                </span>
              </div>
            </>
          ) : (
            <p className="text-xs text-theme-muted">
              No diamond selected yet ({config.diamond.carat.toFixed(2)} ct {config.diamond.shape} preview). Your diamond is chosen in Step 2.
            </p>
          )}
        </div>

        {/* Itemized Price Breakdown */}
        <div className="rounded-xl border border-theme-border bg-theme-surface p-4 space-y-2 tabular-nums">
          <h4 className="font-serif text-base font-medium text-theme-text mb-2">Price Breakdown ({currency})</h4>
          <div className="flex justify-between text-xs">
            <span className="text-theme-soft">Head Metal ({pricing.breakdown.headWeightGrams}g)</span>
            <span>{formatPrice(pricing.breakdown.headMetalCost, currency)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-theme-soft">Band Metal ({pricing.breakdown.bandWeightGrams}g)</span>
            <span>{formatPrice(pricing.breakdown.bandMetalCost, currency)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-theme-soft">Master Setting Labour</span>
            <span>{formatPrice(pricing.breakdown.labourCost, currency)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-theme-soft">Side &amp; Pavé Diamonds</span>
            <span>{formatPrice(pricing.breakdown.sideStoneCost, currency)}</span>
          </div>
          <div className="border-t border-theme-border pt-2 flex justify-between font-medium">
            <span>Setting Total</span>
            <span>{formatPrice(pricing.settingPrice, currency)}</span>
          </div>
          <div className="flex justify-between font-medium">
            <span>Center Diamond</span>
            <span>{selectedDiamond ? formatPrice(pricing.diamondPrice, currency) : "Chosen next"}</span>
          </div>
          <div className="flex justify-between text-xs text-theme-muted">
            <span>{gstRatePct > 0 ? `Estimated India GST (${gstRatePct}%)` : "Estimated Tax & Insured Delivery"}</span>
            <span>{gstRatePct > 0 ? formatPrice(gstAmount, currency) : "Insured Free Shipping"}</span>
          </div>
          <div className="border-t border-theme-border pt-2.5 flex justify-between font-serif text-lg font-medium text-theme-text">
            <span>{selectedDiamond ? "Estimated Total" : "Setting Estimate"}</span>
            <span>{formatPrice(grandTotal, currency)}</span>
          </div>
          <p className="text-[11px] text-theme-soft">
            Est. 0% EMI from <strong>{formatPrice(emiEstimate, currency)}/mo</strong> over 12 months
          </p>
          <p className="text-xs text-theme-accent-text pt-1">
            Estimated Dispatch: <strong>{pricing.shipByDate}</strong>
          </p>
        </div>
      </div>
    </Sheet>
  );
}
