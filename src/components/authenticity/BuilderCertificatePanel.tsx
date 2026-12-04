"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import { Eye, FileText, ShieldCheck } from "lucide-react";
import type { CertificateContent } from "@/content/authenticity";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { cn } from "@/lib/utils";

const CertificateViewer = dynamic(
  () => import("./CertificateViewer").then((m) => m.CertificateViewer),
  { ssr: false }
);

interface BuilderCertificatePanelProps {
  certificate: CertificateContent | null;
  className?: string;
}

function BuilderCertificatePanelInner({ certificate, className }: BuilderCertificatePanelProps) {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [thumbError, setThumbError] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  if (!certificate) return null;

  const isDemo = Boolean(certificate.isDemo);
  const isPdf = certificate.fileType === "pdf" || /\.pdf(\?|$)/i.test(certificate.fileUrl);
  const isSvg = /\.svg(\?|$)/i.test(certificate.fileUrl);

  return (
    <div
      className={cn(
        "rounded-xl border border-theme-border bg-theme-bg p-3.5 flex items-center gap-3.5",
        className
      )}
    >
      <div className="w-12 aspect-[3/4] rounded-lg border border-theme-border bg-theme-surface overflow-hidden shrink-0 flex items-center justify-center">
        {!isPdf && certificate.fileUrl && !thumbError ? (
          <Image
            src={certificate.fileUrl}
            alt={`Diamond certificate ${certificate.lab}, report ${certificate.reportNumber}`}
            width={96}
            height={128}
            unoptimized={isSvg}
            loading="lazy"
            onError={() => setThumbError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <FileText className="w-5 h-5 text-theme-accent-text" aria-hidden="true" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-theme-accent-text">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Your ring comes with</span>
        </div>
        <p className="font-serif text-sm text-theme-text truncate mt-0.5">
          {certificate.lab} Certificate · {certificate.caratWeight}
        </p>
        <p className="text-[11px] text-theme-soft truncate">
          Report #{certificate.reportNumber}
        </p>
        {isDemo && (
          <p className="text-[10px] text-theme-accent-text mt-0.5">
            Sample certificate — demo content
          </p>
        )}
      </div>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setViewerOpen(true)}
        className="shrink-0 min-h-[36px] px-3 rounded-pill border border-theme-border bg-theme-surface text-xs font-medium text-theme-text inline-flex items-center gap-1.5 transition-colors hover:border-theme-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
      >
        <Eye className="w-3.5 h-3.5 text-theme-accent-text" aria-hidden="true" />
        <span>View certificate</span>
      </button>

      {viewerOpen && (
        <CertificateViewer
          open={viewerOpen}
          onClose={() => setViewerOpen(false)}
          certificate={certificate}
        />
      )}
    </div>
  );
}

export function BuilderCertificatePanel(props: BuilderCertificatePanelProps) {
  return (
    <ErrorBoundary fallback={null}>
      <BuilderCertificatePanelInner {...props} />
    </ErrorBoundary>
  );
}
