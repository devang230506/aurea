import { Suspense } from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryPhotoGrid } from "@/components/home/CategoryPhotoGrid";
import { ShapeDiscovery } from "@/components/home/ShapeDiscovery";
import { OfferBanner } from "@/components/home/OfferBanner";
import { PopularStylesSection } from "@/components/home/PopularStylesSection";
import { RingStylesSection } from "@/components/home/RingStylesSection";
import { GiftingSection } from "@/components/home/GiftingSection";
import { RingConfiguratorTeaser } from "@/components/home/RingConfiguratorTeaser";
import { ShowroomSection } from "@/components/home/ShowroomSection";
import { TrustPillarsSection } from "@/components/home/TrustPillarsSection";
import { BrandMissionSection } from "@/components/home/BrandMissionSection";
import { SocialProofSection } from "@/components/home/SocialProofSection";

export default function HomePage() {
  return (
    <>
      {/* 3. Full-bleed Emerald Hero + 3D Diamond */}
      <HeroSection />
      {/* 4. Shop by Category (8 photo tiles) */}
      <CategoryPhotoGrid />
      {/* 5. Shop Diamonds by Shape (10 loose-stone photo tiles) */}
      <ShapeDiscovery />
      {/* 6. Seasonal Offer Banner */}
      <OfferBanner />
      {/* 7. Featured Editorial Carousel */}
      <Suspense fallback={null}>
        <PopularStylesSection />
      </Suspense>
      {/* 8. Engagement Ring Styles (6 style tiles) */}
      <RingStylesSection />
      {/* 9. Gifting (4 category tiles + 3 price pills) */}
      <GiftingSection />
      {/* 10. Design Lab Teaser */}
      <RingConfiguratorTeaser />
      {/* 11. Showroom Appointment Block */}
      <ShowroomSection />
      {/* 12. Trust Pillars */}
      <TrustPillarsSection />
      {/* 13. Brand Mission Story + Collection Carousel */}
      <BrandMissionSection />
      {/* 14. Social Proof (Press + Verified Reviews + Instagram Gallery) */}
      <SocialProofSection />
    </>
  );
}
