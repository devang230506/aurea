"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { Check, Copy, Download, ExternalLink, Eye, FileText, ShieldCheck } from "lucide-react";
import type { CertificateContent } from "@/content/authenticity";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { useRevealOnScroll } from "@/lib/hooks/useRevealOnScroll";
import { cn } from "@/lib/utils";

const CertificateViewer = dynamic(
  () => import("./CertificateViewer").then((m) => m.CertificateViewer),
  { ssr: false }
);

interface CertificateCardProps {
  certificate: CertificateContent | null;
  id?: string;
  className?: string;
}

function isCleanValue(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed === "undefined" || trimmed === "null") return false;
  if (/^\[.*\]$/.test(trimmed)) return false;
  return true;
}

function CertificateCardInner({
  certificate,
  id = "diamond-certificate",
  className,
}: CertificateCardProps) {
  const { ref, isInView } = useRevealOnScroll<HTMLElement>();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [thumbError, setThumbError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (!certificate) return null;

  const isDemo = Boolean(certificate.isDemo);
  const isPdf = certificate.fileType === "pdf" || /\.pdf(\?|$)/i.test(certificate.fileUrl);
  const isSvg = /\.svg(\?|$)/i.test(certificate.fileUrl);
  const hasValidVerifyUrl = !isDemo && /^https?:\/\//i.test(certificate.verifyUrl);

  const specs: Array<{ label: string; value: string }> = [
    { label: "Laboratory", value: certificate.lab },
    { label: "Origin", value: certificate.origin },
    { label: "Shape", value: certificate.shape },
    { label: "Carat Weight", value: certificate.caratWeight },
    { label: "Colour Grade", value: certificate.colorGrade },
    { label: "Clarity Grade", value: certificate.clarityGrade },
    { label: "Cut Grade", value: certificate.cutGrade ?? "" },
    { label: "Polish", value: certificate.polish ?? "" },
    { label: "Symmetry", value: certificate.symmetry ?? "" },
    { label: "Fluorescence", value: certificate.fluorescence ?? "" },
    { label: "Issue Date", value: certificate.issueDate ?? "" },
  ].filter((item) => isCleanValue(item.value));

  const verifySteps = (certificate.verifySteps || []).filter(isCleanValue);

  const handleCopyReport = async () => {
    let copiedOk = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(certificate.reportNumber);
        copiedOk = true;
      }
    } catch {
      copiedOk = false;
    }

    if (!copiedOk && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = certificate.reportNumber;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        copiedOk = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        copiedOk = false;
      }
    }

    if (copiedOk) {
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id={id}
      ref={ref}
      aria-labelledby="certificate-card-heading"
      className={cn(
        "scroll-mt-28 rounded-card border border-theme-border bg-theme-surface p-6 sm:p-8 shadow-emerald opacity-100",
        !reducedMotion && "transition-transform duration-[450ms] ease-out",
        !reducedMotion && !isInView ? "translate-y-2" : "translate-y-0",
        "motion-reduce:transition-none motion-reduce:transform-none",
        className
      )}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 lg:gap-8 items-start">
        {/* Left: Certificate Thumbnail */}
        <div className="w-full max-w-[270px] mx-auto lg:mx-0">
          <button
            type="button"
            onClick={() => setViewerOpen(true)}
            aria-label={`Open ${certificate.lab} diamond certificate report ${certificate.reportNumber}`}
            className="group relative block w-full aspect-[3/4] rounded-xl border border-theme-border bg-theme-bg overflow-hidden text-left transition-all duration-200 hover:border-theme-accent hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2"
          >
            {!isPdf && certificate.fileUrl && !thumbError ? (
              <Image
                src={certificate.fileUrl}
                alt={`Diamond certificate ${certificate.lab}, report ${certificate.reportNumber}`}
                width={540}
                height={720}
                unoptimized={isSvg}
                loading="lazy"
                sizes="(max-width: 1024px) 270px, 270px"
                onError={() => setThumbError(true)}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:transform-none"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center gap-2.5 bg-theme-bg">
                <FileText className="w-9 h-9 text-theme-accent-text" aria-hidden="true" />
                <span className="font-serif text-base text-theme-text">{certificate.lab}</span>
                <span className="text-xs text-theme-soft break-all">#{certificate.reportNumber}</span>
              </div>
            )}

            <span className="absolute inset-x-3 bottom-3 rounded-pill border border-theme-border bg-theme-surface/95 backdrop-blur-sm px-3 py-1.5 text-[11px] font-medium text-theme-text inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors group-hover:border-theme-accent">
              <Eye className="w-3.5 h-3.5 text-theme-accent-text" aria-hidden="true" />
              <span>Click to inspect</span>
            </span>
          </button>
        </div>

        {/* Right: Certificate Details & Verification */}
        <div className="space-y-6 min-w-0">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-theme-accent-text">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Certified Authenticity</span>
              </div>
              {isDemo && (
                <span className="rounded-pill border border-theme-accent/40 bg-theme-bg px-2.5 py-0.5 text-[11px] font-medium text-theme-accent-text">
                  Sample certificate — demo content
                </span>
              )}
            </div>
            <h2
              id="certificate-card-heading"
              className="font-serif text-2xl sm:text-3xl font-normal text-theme-text"
            >
              {certificate.headline}
            </h2>
            {isCleanValue(certificate.statement) && (
              <p className="text-sm text-theme-soft leading-relaxed max-w-measure">
                {certificate.statement}
              </p>
            )}
          </div>

          {/* Report Number + Copy */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-theme-border bg-theme-bg px-4 py-3">
            <div className="min-w-0">
              <span className="text-[11px] uppercase tracking-[0.1em] text-theme-muted block">
                Certificate Report Number
              </span>
              <span className="font-serif text-lg text-theme-text break-all">
                {certificate.reportNumber}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyReport}
              aria-label="Copy report number"
              className="min-h-[38px] px-3 rounded-btn border border-theme-border bg-theme-surface text-xs font-medium text-theme-text inline-flex items-center gap-1.5 hover:border-theme-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-theme-accent-text" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-theme-accent-text" aria-hidden="true" />
                  <span>Copy number</span>
                </>
              )}
            </button>
          </div>

          {/* Spec Grid */}
          {specs.length > 0 && (
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 border-y border-theme-border py-4 text-xs">
              {specs.map((spec) => (
                <div key={spec.label} className="min-w-0">
                  <dt className="text-theme-muted">{spec.label}</dt>
                  <dd className="font-medium text-theme-text mt-0.5 break-words">{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {/* How to Verify */}
          {verifySteps.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-serif text-base font-medium text-theme-text">How to verify</h3>
              <ol className="space-y-1.5 text-xs text-theme-soft list-decimal list-inside">
                {verifySteps.map((step, idx) => (
                  <li key={`${idx}-${step}`} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              className="min-h-[42px] px-5 rounded-pill bg-theme-emerald text-theme-emerald-fg text-xs font-medium tracking-[0.06em] uppercase inline-flex items-center gap-2 transition-colors hover:bg-theme-emerald-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>View certificate</span>
            </button>

            {certificate.fileUrl && (
              <a
                href={certificate.fileUrl}
                download
                className="min-h-[42px] px-4 rounded-pill border border-theme-border bg-theme-surface text-xs font-medium text-theme-text inline-flex items-center gap-2 transition-colors hover:border-theme-accent hover:bg-theme-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2"
              >
                <Download className="w-4 h-4 text-theme-accent-text" aria-hidden="true" />
                <span>Download</span>
              </a>
            )}

            {hasValidVerifyUrl ? (
              <a
                href={certificate.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-4 rounded-pill border border-theme-border bg-theme-surface text-xs font-medium text-theme-text inline-flex items-center gap-2 transition-colors hover:border-theme-accent hover:bg-theme-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2"
              >
                <span>Verify on lab website</span>
                <ExternalLink className="w-3.5 h-3.5 text-theme-accent-text" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                title="Available once a real certificate is added"
                className="min-h-[42px] px-4 rounded-pill border border-theme-border/70 bg-theme-bg text-xs font-medium text-theme-muted inline-flex items-center gap-2 cursor-not-allowed"
              >
                <span>Verify on lab website</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {!isDemo && (
            <p className="text-[11px] text-theme-muted leading-relaxed">
              Where this information comes from: Grading report issued by the independent laboratory named above. You can check the report number on the laboratory&apos;s own website.
            </p>
          )}
        </div>
      </div>

      {viewerOpen && (
        <CertificateViewer
          open={viewerOpen}
          onClose={() => setViewerOpen(false)}
          certificate={certificate}
        />
      )}
    </section>
  );
}

export function CertificateCard(props: CertificateCardProps) {
  return (
    <ErrorBoundary fallback={null}>
      <CertificateCardInner {...props} />
    </ErrorBoundary>
  );
}
