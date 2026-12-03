"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { MegaMenuItem } from "@/lib/emerald-content";
import { FacetCornerOrnaments } from "@/components/ui/SignatureElements";

interface MegaMenuProps {
  item: MegaMenuItem | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}

export function MegaMenu({ item, onMouseEnter, onMouseLeave, onClose }: MegaMenuProps) {
  if (!item) return null;

  return (
    <div
      id={`mega-menu-${item.id}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onKeyDown={(event) => {
        const links = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a"));
        const currentIndex = links.indexOf(document.activeElement as HTMLElement);
        let nextIndex: number | null = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (currentIndex + 1) % links.length;
        if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + links.length) % links.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = links.length - 1;
        if (nextIndex !== null && links.length) {
          event.preventDefault();
          links[nextIndex].focus();
        }
      }}
      aria-labelledby={`nav-${item.id}-trigger`}
      className="hidden lg:block absolute left-0 right-0 top-full bg-theme-surface facet-pattern-light border-b border-theme-accent/30 shadow-emerald-lg z-40 animate-fade-in"
      role="region"
      aria-label={`${item.label} menu`}
    >
      <div className="max-w-container mx-auto px-6 py-9 grid grid-cols-12 gap-7">
        <div className="col-span-9 grid grid-cols-4 gap-6">
          {item.columns.map((col, idx) => (
            <div key={col.heading} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-serif italic text-xs text-theme-accent tabular-nums">
                  0{idx + 1}
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-theme-accent">
                  {col.heading}
                </p>
              </div>
              <div className="h-px w-full bg-theme-border" aria-hidden="true" />
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      onClick={onClose}
                      className="text-sm text-theme-soft hover:text-theme-accent hover:translate-x-1 inline-block transition-all duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Link
          href={item.promo.href}
          onClick={onClose}
          className="col-span-3 group relative arch-frame overflow-hidden border border-theme-accent/40 bg-theme-emerald flex flex-col justify-end min-h-[240px] shadow-emerald"
        >
          <FacetCornerOrnaments subtle />
          <Image
            src={item.promo.image}
            alt={item.promo.title}
            fill
            sizes="320px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-theme-emerald via-theme-emerald/55 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 p-5 text-theme-emerald-fg space-y-1">
            <p className="font-serif text-xl leading-tight text-balance group-hover:text-theme-champagne-soft transition-colors">
              {item.promo.title}
            </p>
            <p className="text-xs text-theme-emerald-fg/80 text-pretty">{item.promo.subtitle}</p>
            <span className="inline-flex items-center gap-1.5 pt-1.5 text-[11px] uppercase tracking-[0.12em] text-theme-accent font-semibold">
              Explore <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}
