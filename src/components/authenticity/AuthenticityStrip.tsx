"use client";

import { Award, CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import type { CertificateContent } from "@/content/authenticity";
import { cn } from "@/lib/utils";

interface AuthenticityStripProps {
  certificate: CertificateContent | null;
  targetId?: string;
  className?: string;
}

const BADGE_ICONS = [ShieldCheck, FileCheck2, Award, CheckCircle2];

export function AuthenticityStrip({
  certificate,
  targetId = "diamond-certificate",
  className,
}: AuthenticityStripProps) {
  if (!certificate || !Array.isArray(certificate.badges) || certificate.badges.length === 0) {
    return null;
  }

  const badges = certificate.badges
    .filter((b) => {
      if (typeof b !== "string") return false;
      const t = b.trim();
      return t.length > 0 && t !== "undefined" && t !== "null" && !/^\[.*\]$/.test(t);
    })
    .slice(0, 4);
  if (badges.length === 0) return null;

  const handleScrollToCard = () => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <button
      type="button"
      onClick={handleScrollToCard}
      aria-label={`View ${certificate.lab} diamond certificate and authenticity details`}
      className={cn(
        "group w-full text-left rounded-xl border border-theme-border bg-theme-surface/90 px-3.5 py-2.5 transition-colors duration-200",
        "hover:border-theme-accent/70 hover:bg-theme-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {badges.map((badge, index) => {
          const Icon = BADGE_ICONS[index % BADGE_ICONS.length];
          return (
            <span
              key={`${badge}-${index}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-soft group-hover:text-theme-text transition-colors"
            >
              <Icon className="w-3.5 h-3.5 text-theme-accent-text shrink-0" aria-hidden="true" />
              <span>{badge}</span>
            </span>
          );
        })}
      </div>
    </button>
  );
}
