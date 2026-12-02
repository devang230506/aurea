"use client";

import { Suspense, type ReactNode } from "react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

export function HomepageSectionSkeleton({ label }: { label: string }) {
  return (
    <div
      aria-label={`Loading ${label}`}
      className="py-12 max-w-container mx-auto px-4 sm:px-6"
    >
      <div className="h-6 w-48 rounded bg-theme-elevated animate-pulse mb-6" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-card bg-theme-elevated animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export function HomepageSectionBoundary({
  sectionId,
  label,
  fallback,
  children,
}: {
  sectionId: string;
  label: string;
  fallback?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ErrorBoundary
      fallback={
        fallback ?? (
          <div
            data-section-fallback={sectionId}
            className="hidden"
            aria-hidden="true"
          />
        )
      }
    >
      <Suspense fallback={<HomepageSectionSkeleton label={label} />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}
