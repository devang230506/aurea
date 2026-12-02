"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Providers } from "./providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PriceBar } from "@/components/layout/PriceBar";
import { Toaster } from "@/components/ui/Toaster";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { PageTransition } from "@/components/motion/PageTransition";
import { BrandedLoader } from "@/components/motion/BrandedLoader";
import { WebVitalsReporter } from "@/components/monitoring/WebVitalsReporter";
import { cn } from "@/lib/utils";

export default function GroupLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <Providers>
      <WebVitalsReporter />
      <BrandedLoader />
      <ScrollProgress />
      <CustomCursor />
      <PageTransition />
      <Header />
      <main className={cn("flex-1 relative", !isHome && "pt-28")}>{children}</main>
      <Suspense fallback={null}>
        <PriceBar />
      </Suspense>
      <Footer />
      <Toaster />
    </Providers>
  );
}
