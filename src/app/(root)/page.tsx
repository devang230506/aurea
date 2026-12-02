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
import { HomepageSectionBoundary } from "@/components/home/HomepageSectionBoundary";
import { resolveHomepageSections, type HomepageSectionId } from "@/lib/homepage-sections";

function renderSection(id: HomepageSectionId, sectionNumber: string) {
  switch (id) {
    case "curated-silhouettes":
      return <CategoryPhotoGrid sectionNumber={sectionNumber} />;
    case "loose-shapes":
      return <ShapeDiscovery sectionNumber={sectionNumber} />;
    case "atelier-edit":
      return <PopularStylesSection sectionNumber={sectionNumber} />;
    case "ring-styles":
      return <RingStylesSection sectionNumber={sectionNumber} />;
    case "milestone-jewellery":
      return <GiftingSection sectionNumber={sectionNumber} />;
    case "design-lab-teaser":
      return <RingConfiguratorTeaser sectionNumber={sectionNumber} />;
    case "showroom":
      return <ShowroomSection sectionNumber={sectionNumber} />;
    case "trust-pillars":
      return <TrustPillarsSection sectionNumber={sectionNumber} />;
    case "brand-mission":
      return <BrandMissionSection sectionNumber={sectionNumber} />;
    case "social-proof":
      return <SocialProofSection sectionNumber={sectionNumber} />;
  }
}

export default function HomePage() {
  const activeSections = resolveHomepageSections();

  return (
    <>
      <HeroSection />
      {activeSections.map((section) => (
        <div key={section.id} data-section-id={section.id} data-section-number={section.sectionNumber}>
          <HomepageSectionBoundary sectionId={section.id} label={section.config.title}>
            {renderSection(section.id, section.sectionNumber)}
          </HomepageSectionBoundary>
          {section.id === "loose-shapes" && <OfferBanner />}
        </div>
      ))}
    </>
  );
}
