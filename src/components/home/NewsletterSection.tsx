"use client";

import { FormEvent, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/Button";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CONFETTI_SPARKLES = [
  { top: "-12px", left: "10%", delay: "0ms" },
  { top: "-18px", left: "32%", delay: "90ms" },
  { top: "-10px", left: "58%", delay: "160ms" },
  { top: "-16px", left: "82%", delay: "60ms" },
];

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="py-section-y bg-theme-surface text-theme-text border-b border-theme-border"
    >
      <div className="max-w-container mx-auto px-6">
        <Reveal variant="scale-fade">
          <div className="relative rounded-card border border-theme-border bg-theme-bg p-8 md:p-12 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-8 overflow-hidden">
            <div className="relative z-10 max-w-lg">
              <span className="font-sans text-fluid-label font-semibold uppercase tracking-[0.12em] text-theme-accent">
                Private Client Offer
              </span>
              <h2 id="newsletter-heading" className="font-serif text-fluid-h2 font-normal text-theme-text mt-2">
                Get <em className="italic text-theme-accent">$100 off</em> your first ring
              </h2>
              <p className="text-sm text-theme-soft mt-2">
                Minimum purchase required. Receive early access to GIA Ideal drops and private gemologist
                consultations.
              </p>
            </div>

            <div className="relative z-10 w-full max-w-md">
              {submitted ? (
                <div
                  role="status"
                  className="relative flex items-center gap-2.5 rounded-btn border border-theme-accent bg-theme-elevated px-4 py-3.5 text-sm font-medium text-theme-accent animate-fade-in"
                >
                  {CONFETTI_SPARKLES.map((sp, i) => (
                    <Sparkles
                      key={i}
                      style={{ top: sp.top, left: sp.left, animationDelay: sp.delay }}
                      className="pointer-events-none absolute w-3.5 h-3.5 text-theme-accent animate-ping"
                      aria-hidden="true"
                    />
                  ))}
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Welcome to AUREA. Check your inbox for your $100 code.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Enter your email address"
                      aria-label="Email address for $100 off"
                      aria-invalid={Boolean(error)}
                      className="flex-1 min-h-[48px] px-4 py-2.5 text-sm rounded-btn border border-theme-border bg-theme-surface text-theme-text placeholder:text-theme-muted transition-colors focus:border-theme-accent focus:outline-none"
                    />
                    <Magnetic>
                      <Button
                        type="submit"
                        size="lg"
                        className="shrink-0 min-h-[48px] bg-theme-accent text-theme-accent-fg hover:opacity-90 font-semibold"
                      >
                        Claim $100 Off
                      </Button>
                    </Magnetic>
                  </div>
                  {error && (
                    <p role="alert" className="mt-2 text-xs text-red-500">
                      {error}
                    </p>
                  )}
                  <p className="mt-3 text-[11px] text-theme-muted leading-relaxed">
                    Minimum purchase of $1,000 required. By signing up, you agree to AUREA&apos;s Terms of
                    Use and Privacy Policy. Unsubscribe anytime.
                  </p>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
