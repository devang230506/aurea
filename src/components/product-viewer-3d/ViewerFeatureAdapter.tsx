"use client";

import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";
import type { RingDesignConfig } from "@/lib/design-lab/schema";
import type { ProductViewerSnapshot, ProductViewerSnapshotOptions } from "./types";

const OnHandTryOn = dynamic(() => import("./OnHandTryOn"), {
  ssr: false,
  loading: () => <div className="aspect-[4/3] animate-pulse rounded-card bg-theme-elevated" aria-label="Loading on-hand preview" />,
});

export function ViewerFeatureAdapter({
  children,
  config,
  tryOn,
  getSnapshot,
}: {
  children: ReactNode;
  config: RingDesignConfig;
  tryOn: boolean;
  getSnapshot: ProductViewerSnapshot;
}) {
  const [activeTab, setActiveTab] = useState<"3d" | "hand">("3d");
  const [snapshot, setSnapshot] = useState<Blob | null>(null);
  const id = useId();
  const tabId = (tab: "3d" | "hand") => `viewer-${id}-${tab}-tab`;

  useEffect(() => {
    if (!tryOn) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const loadSnapshot = async () => {
        for (let attempt = 0; attempt < 12 && !cancelled; attempt += 1) {
          try {
            const blob = await getSnapshot({ view: "angle", size: 768, transparent: true } satisfies ProductViewerSnapshotOptions);
            if (blob) {
              if (!cancelled) setSnapshot(blob);
              return;
            }
          } catch { /* A not-yet-ready WebGL scene can be retried without exposing user content. */ }
          await new Promise((resolve) => window.setTimeout(resolve, 250));
        }
        if (!cancelled) setSnapshot(null);
      };
      void loadSnapshot();
    }, 150);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [config, getSnapshot, tryOn]);

  if (!tryOn) return <>{children}</>;

  return (
    <section className="rounded-card border border-theme-border bg-theme-surface p-3 sm:p-4" aria-label="Ring preview and try-on">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Ring preview mode" onKeyDown={(event) => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === "Home" ? "3d" : event.key === "End" ? "hand" : activeTab === "3d" ? "hand" : "3d";
          setActiveTab(next);
          document.getElementById(tabId(next))?.focus();
        }} className="inline-flex rounded-pill border border-theme-border bg-theme-bg p-1">
          <button id={tabId("3d")} type="button" role="tab" aria-selected={activeTab === "3d"} aria-controls={`viewer-${id}-panel`} tabIndex={activeTab === "3d" ? 0 : -1} onClick={() => setActiveTab("3d")} className={`min-h-[44px] rounded-pill px-5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme-accent ${activeTab === "3d" ? "bg-theme-emerald text-theme-emerald-fg" : "text-theme-text"}`}>3D</button>
          <button id={tabId("hand")} type="button" role="tab" aria-selected={activeTab === "hand"} aria-controls={`viewer-${id}-panel`} tabIndex={activeTab === "hand" ? 0 : -1} onClick={() => setActiveTab("hand")} className={`min-h-[44px] rounded-pill px-5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme-accent ${activeTab === "hand" ? "bg-theme-emerald text-theme-emerald-fg" : "text-theme-text"}`}>On hand</button>
        </div>
        <p className="hidden text-xs text-theme-muted sm:block">Your configuration updates live</p>
      </div>
      <div id={`viewer-${id}-panel`} role="tabpanel" aria-labelledby={tabId(activeTab)} className="relative min-h-[260px]">
        <div className={activeTab === "3d" ? "relative" : "pointer-events-none absolute inset-0 h-0 w-full overflow-hidden opacity-0"} aria-hidden={activeTab !== "3d"} inert={activeTab !== "3d"}>
          {children}
        </div>
        {activeTab === "hand" && <OnHandTryOn config={config} ringSnapshot={snapshot} />}
      </div>
    </section>
  );
}
