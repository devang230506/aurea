"use client";
import { Fragment } from "react";
import Image from "next/image";
import { Diamond } from "@/lib/data";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { formatPrice, badgeClass, cn } from "@/lib/utils";
import { ChevronRight, Lock, RotateCcw, ShieldCheck, Truck } from "lucide-react";

interface DiamondModalProps {
  diamond: Diamond | null;
  onClose: () => void;
  onDiamondOnly: () => void;
  onCustomize: () => void;
}

export function DiamondModal({ diamond, onClose, onDiamondOnly, onCustomize }: DiamondModalProps) {
  if (!diamond) return null;

  return (
    <Dialog open={true} onClose={onClose} title={`${diamond.carat.toFixed(2)} ct ${diamond.shape} ${diamond.type}`}>
      <div className="space-y-6">
        <div className="aspect-[4/3] relative bg-bg-alt bg-diamond-placeholder rounded-xl overflow-hidden border border-line/60">
          <Image
            src={diamond.image}
            alt={`${diamond.carat.toFixed(2)} Carat ${diamond.shape} ${diamond.type} Diamond`}
            fill
            sizes="(max-width: 640px) 90vw, 520px"
            className="object-cover"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-baseline gap-4 flex-wrap">
            <span className="font-serif text-3xl font-medium text-ink">{formatPrice(diamond.price)}</span>
            {diamond.compareAt > diamond.price && (
              <span className="text-lg text-muted line-through self-end mb-1">{formatPrice(diamond.compareAt)}</span>
            )}
            {diamond.badge && (
              <span className={cn("px-3 py-1 text-xs font-medium rounded-full border", badgeClass(diamond.badge))}>
                {diamond.badge}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
            {[
              { icon: ShieldCheck, label: "Certified Dossier" },
              { icon: Lock, label: "Secure Payment" },
              { icon: Truck, label: "Insured Shipping" },
              { icon: RotateCcw, label: "30-Day Returns" },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-1.5 text-xs text-ink-soft px-3 py-1.5 bg-bg-alt rounded-full">
                <Icon className="w-3.5 h-3.5 text-theme-accent-text" aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-serif text-lg font-medium mb-4">Specifications</h3>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {[
              ["Carat", `${diamond.carat.toFixed(2)} ct`],
              ["Shape", diamond.shape],
              ["Cut", diamond.cut],
              ["Color", diamond.color],
              ["Clarity", diamond.clarity],
              ["Measurements", diamond.measurements],
              ["Table %", `${diamond.table}%`],
              ["Depth %", `${diamond.depth}%`],
              ["Fluorescence", diamond.fluorescence],
              ["Certificate", `${diamond.cert} ${diamond.certNo}`],
              ["Type", diamond.type],
            ].map(([label, value]) => (
              <Fragment key={label}>
                <dt className="text-ink-soft">{label}</dt>
                <dd className="font-medium text-ink text-right">{value}</dd>
              </Fragment>
            ))}
          </dl>
        </div>
      </div>

      <div className="border-t border-line pt-4 flex flex-col sm:flex-row gap-3 mt-6">
        <Button variant="secondary" className="flex-1" onClick={onDiamondOnly}>
          Continue with Diamond Only
        </Button>
        <Button variant="primary" className="flex-1" onClick={onCustomize}>
          Customize Your Ring <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </Dialog>
  );
}
