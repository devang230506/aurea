"use client";

import { useMemo, useRef } from "react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { getVisibleSocialProof } from "@/lib/social-proof";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { EditorialSectionHeader } from "@/components/ui/SignatureElements";

export function SocialProofSection({ sectionNumber = "10" }: { sectionNumber?: string }) {
  const pressRail = useRef<HTMLDivElement>(null);
  const entries = getVisibleSocialProof(process.env.NODE_ENV === "production");
  const reviews = entries.filter((entry) => entry.type === "review");
  const press = entries.filter((entry) => entry.type === "press" && entry.sourceUrl);
  const verifiedReviews = reviews.filter((entry) => entry.verified && entry.sourceUrl);
  const aggregate = useMemo(() => verifiedReviews.length
    ? { ratingValue: verifiedReviews.reduce((sum, review) => sum + review.rating, 0) / verifiedReviews.length, reviewCount: verifiedReviews.length }
    : null, [verifiedReviews]);
  const scrollPress = (direction: -1 | 1) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pressRail.current?.scrollBy({ left: direction * 320, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const reviewJsonLd = verifiedReviews.length ? {
    "@context": "https://schema.org",
    "@graph": [
      ...verifiedReviews.map((review) => ({
        "@type": "Review",
        reviewBody: review.quote,
        author: { "@type": "Person", name: review.author },
        reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 },
        ...(review.date ? { datePublished: review.date } : {}),
        url: review.sourceUrl,
      })),
      ...(aggregate ? [{ "@type": "AggregateRating", ...aggregate, bestRating: 5 }] : []),
    ],
  } : null;

  return (
    <section id="social-proof" aria-labelledby="social-proof-heading" className="py-12 sm:py-16 bg-theme-bg facet-pattern-light text-theme-text">
      {reviewJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewJsonLd) }} />}
      <div className="max-w-container mx-auto px-4 sm:px-6 mb-8">
        <Reveal variant="slide-right">
          <EditorialSectionHeader
            number={sectionNumber}
            eyebrow="Client & Press Stories"
            className="social-proof-intro"
            headingId="social-proof-heading"
            title={<>Stories from the <em className="italic text-theme-accent-text">atelier</em></>}
            subtitle="Feedback and press coverage appear here after their sources are confirmed."
          />
        </Reveal>
      </div>

      {press.length > 0 && (
        <div className="max-w-container mx-auto px-4 sm:px-6 mb-10">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-theme-text">Press coverage</h3>
            <div className="flex gap-2">
              <button type="button" aria-label="Scroll press coverage left" onClick={() => scrollPress(-1)} className="min-h-11 min-w-11 rounded-full border border-theme-border text-theme-text hover:border-theme-accent focus-visible:outline"><ArrowLeft aria-hidden="true" className="mx-auto h-4 w-4" /></button>
              <button type="button" aria-label="Scroll press coverage right" onClick={() => scrollPress(1)} className="min-h-11 min-w-11 rounded-full border border-theme-border text-theme-text hover:border-theme-accent focus-visible:outline"><ArrowRight aria-hidden="true" className="mx-auto h-4 w-4" /></button>
            </div>
          </div>
          <div ref={pressRail} tabIndex={0} aria-label="Press coverage" className="press-snap-rail">
            {press.map((entry) => (
              <a key={entry.id} href={entry.sourceUrl!} target="_blank" rel="noreferrer" className="press-snap-card">
                <span className="font-serif text-lg text-theme-text">{entry.author}</span>
                <span className="text-theme-text-soft">&ldquo;{entry.quote}&rdquo;</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {reviews.length > 0 && (
        <div className="max-w-container mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {reviews.map((review, idx) => (
            <Reveal key={review.id} variant="scale-fade" delay={idx * 50}>
              <TiltCard maxTilt={3.5} className="rounded-card h-full">
                <article className="card-luxury h-full rounded-card border border-theme-border bg-theme-surface p-6 sm:p-7 flex flex-col justify-between gap-4 shadow-emerald">
                  <div className="space-y-3">
                    {!review.verified && <span className="inline-flex rounded-pill border border-theme-accent/50 px-2.5 py-1 text-[13px] font-semibold uppercase tracking-[0.12em] text-theme-accent-text">Sample</span>}
                    <span role="img" aria-label={`${review.rating} out of 5`} className="flex items-center gap-1">
                      {Array.from({ length: review.rating }).map((_, starIndex) => <Star key={starIndex} className="h-4 w-4 fill-theme-accent text-theme-accent" aria-hidden="true" />)}
                    </span>
                    <p className="text-[clamp(1.25rem,1.5vw,1.375rem)] leading-[1.5] text-theme-text">&ldquo;{review.quote}&rdquo;</p>
                  </div>
                  <div className="pt-3 border-t border-theme-border flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-semibold text-theme-text">{review.author}</span>
                    <span className="text-[15px] text-theme-accent-text">{review.location}{review.verified ? " · Verified Client" : " · Sample"}</span>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
