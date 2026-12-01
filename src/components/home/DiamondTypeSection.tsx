"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { AnimatedCounter, Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { Button } from "@/components/ui/Button";

const DIAMOND_TYPES = [
  {
    badge: "Earth-Mined Heritage",
    statValue: 100,
    statSuffix: "%",
    title: "Natural Diamonds",
    description:
      "Formed over billions of years beneath the earth's crust. Individually GIA-certified with AI price transparency.",
    points: ["100% Conflict-Free Kimberley Process", "GIA & GCAL Graded", "Rare heirloom appreciation"],
    cta: "Shop Natural Diamonds",
    href: "/diamonds?type=Natural",
    image: "https://images.unsplash.com/photo-1748598603856-a60dcca806cf?auto=format&fit=crop&w=900&q=85",
  },
  {
    badge: "Optical Precision",
    statValue: 40,
    statSuffix: "%",
    title: "Lab-Grown Diamonds",
    description:
      "Chemically, physically, and optically identical to mined diamonds—crafted in controlled precision chambers.",
    points: ["IGI & GCAL Certified", "Type IIa optical purity", "Maximum size for your budget"],
    cta: "Shop Lab Diamonds",
    href: "/diamonds?type=Lab-Grown",
    image: "https://images.unsplash.com/photo-1750767323886-164156e82e62?auto=format&fit=crop&w=900&q=85",
  },
] as const;

export function DiamondTypeSection() {
  return (
    <section
      id="diamond-types"
      aria-labelledby="diamond-types-heading"
      className="py-section-y bg-theme-bg text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Reveal variant="clip-wipe">
            <span className="font-sans text-fluid-label uppercase tracking-[0.12em] text-theme-accent">
              Origin &amp; Grading
            </span>
          </Reveal>
          <Reveal variant="line-mask" delay={80}>
            <h2 id="diamond-types-heading" className="font-serif text-fluid-h2 font-normal text-theme-text mt-2">
              Shop diamonds by <em className="italic text-theme-accent">type</em>
            </h2>
          </Reveal>
          <Reveal variant="word-blur" delay={140}>
            <p className="text-sm text-theme-soft mt-3">
              Compare earth-mined natural stones and IGI/GIA-certified lab-grown diamonds side by side.
            </p>
          </Reveal>
        </div>

        <div className="grid md:grid-cols-2 gap-grid-gap">
          {DIAMOND_TYPES.map((item, idx) => (
            <Reveal key={item.title} variant={idx === 0 ? "slide-left" : "slide-right"} delay={idx * 90}>
              <TiltCard maxTilt={4}>
                <article className="group rounded-card border border-theme-border bg-theme-surface overflow-hidden grid sm:grid-cols-[0.88fr_1.12fr] transition-colors duration-300 hover:border-theme-accent">
                  <div className="relative min-h-[240px] bg-theme-elevated overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, 320px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-accent">
                          {item.badge}
                        </span>
                        <Reveal variant="scale-fade" delay={120}>
                          <span className="font-sans text-lg font-bold text-theme-text tabular-nums">
                            <AnimatedCounter target={item.statValue} suffix={item.statSuffix} />
                          </span>
                        </Reveal>
                      </div>

                      <h3 className="font-serif text-2xl font-medium text-theme-text">{item.title}</h3>
                      <p className="text-sm text-theme-soft mt-2 leading-relaxed">{item.description}</p>

                      <ul className="mt-4 space-y-1.5 text-xs text-theme-soft">
                        {item.points.map((pt) => (
                          <li key={pt} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-theme-accent shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link href={item.href} className="mt-6 inline-block">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 border-theme-border bg-transparent text-theme-accent hover:bg-theme-accent hover:text-theme-accent-fg min-h-[44px]"
                      >
                        <span>{item.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
