import { Suspense } from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { SocialProofMarquee } from "@/components/home/SocialProofMarquee";
import { ShapeDiscovery } from "@/components/home/ShapeDiscovery";
import { ShopJewelrySection } from "@/components/home/ShopJewelrySection";
import { CollectionsShowcase } from "@/components/home/CollectionsShowcase";
import { DiamondTypeSection } from "@/components/home/DiamondTypeSection";
import { BrandPromiseSection } from "@/components/home/BrandPromiseSection";
import { PopularStylesSection } from "@/components/home/PopularStylesSection";
import { RingConfiguratorTeaser } from "@/components/home/RingConfiguratorTeaser";
import { NewsletterSection } from "@/components/home/NewsletterSection";

function PopularStylesFallback() {
  return (
    <div className="bg-obsidian py-16">
      <div className="max-w-container mx-auto px-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="rounded-card border border-white/10 bg-obsidian-surface overflow-hidden">
            <div className="aspect-square bg-obsidian-elevated animate-pulse" />
            <div className="p-4 space-y-2">
              <div className="h-3 w-1/3 bg-obsidian-elevated animate-pulse rounded" />
              <div className="h-4 w-4/5 bg-obsidian-elevated animate-pulse rounded" />
              <div className="h-4 w-1/2 bg-obsidian-elevated animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SocialProofMarquee />
      <ShapeDiscovery />
      <ShopJewelrySection />
      <CollectionsShowcase />
      <DiamondTypeSection />
      <BrandPromiseSection />
      <Suspense fallback={<PopularStylesFallback />}>
        <PopularStylesSection />
      </Suspense>
      <RingConfiguratorTeaser />
      <NewsletterSection />
    </>
  );
}
