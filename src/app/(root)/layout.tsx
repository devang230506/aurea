import { Suspense, type ReactNode } from "react";
import { Providers } from "./providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PriceBar } from "@/components/layout/PriceBar";
import { Toaster } from "@/components/ui/Toaster";

export default function GroupLayout({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <Header />
      <main className="flex-1 pt-20 relative">{children}</main>
      <Suspense fallback={null}>
        <PriceBar />
      </Suspense>
      <Footer />
      <Toaster />
    </Providers>
  );
}
