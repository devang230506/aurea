"use client";

import { useReportWebVitals } from "next/web-vitals";

export function WebVitalsReporter() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV === "development") {
      // Structured Core Web Vitals log for local profiling
      if (["LCP", "INP", "CLS", "FCP", "TTFB"].includes(metric.name)) {
        console.info(`[WebVitals] ${metric.name}: ${metric.value.toFixed(2)} (${metric.rating})`);
      }
    }
  });

  return null;
}
