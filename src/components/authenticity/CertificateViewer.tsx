"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, ExternalLink, X, ZoomIn, ZoomOut } from "lucide-react";
import type { CertificateContent } from "@/content/authenticity";
import { cn } from "@/lib/utils";

interface CertificateViewerProps {
  open: boolean;
  onClose: () => void;
  certificate: CertificateContent;
  returnFocusTo?: HTMLElement | null;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function CertificateViewer({
  open,
  onClose,
  certificate,
  returnFocusTo,
}: CertificateViewerProps) {
  const [mounted, setMounted] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [imageError, setImageError] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setZoomed(false);
    setImageError(false);
    previousFocusRef.current =
      returnFocusTo ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose, returnFocusTo]);

  if (!open || !mounted) return null;

  const isDemo = Boolean(certificate.isDemo);
  const hasValidVerifyUrl = !isDemo && /^https?:\/\//i.test(certificate.verifyUrl);
  const isPdf = certificate.fileType === "pdf" || /\.pdf(\?|$)/i.test(certificate.fileUrl);

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-viewer-title"
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm animate-fade-in motion-reduce:animate-none"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        className="relative z-10 w-full max-w-4xl max-h-[92vh] rounded-card border border-theme-border bg-theme-surface text-theme-text shadow-emerald-lg flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-theme-border bg-theme-surface">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-theme-accent-text">
                {certificate.lab} Grading Dossier
              </p>
              {isDemo && (
                <span className="rounded-pill border border-theme-accent/40 bg-theme-bg px-2 py-0.5 text-[10px] font-medium text-theme-accent-text">
                  Sample certificate — demo content
                </span>
              )}
            </div>
            <h2
              id="certificate-viewer-title"
              className="font-serif text-lg sm:text-xl font-normal text-theme-text truncate"
            >
              Report #{certificate.reportNumber}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isPdf && certificate.fileUrl && !imageError && (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? "Zoom out certificate" : "Zoom in certificate"}
                className="min-h-[40px] min-w-[40px] px-3 rounded-btn border border-theme-border bg-theme-bg text-xs font-medium text-theme-text inline-flex items-center gap-1.5 hover:border-theme-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Reset</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Zoom</span>
                  </>
                )}
              </button>
            )}

            {certificate.fileUrl && (
              <a
                href={certificate.fileUrl}
                download
                aria-label="Download certificate"
                className="min-h-[40px] px-3 rounded-btn border border-theme-border bg-theme-bg text-xs font-medium text-theme-text inline-flex items-center gap-1.5 hover:border-theme-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Download</span>
              </a>
            )}

            {hasValidVerifyUrl ? (
              <a
                href={certificate.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Verify certificate on laboratory website"
                className="min-h-[40px] px-3 rounded-btn border border-theme-border bg-theme-bg text-xs font-medium text-theme-text inline-flex items-center gap-1.5 hover:border-theme-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Verify</span>
              </a>
            ) : isDemo ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                title="Available once a real certificate is added"
                aria-label="Verify certificate on laboratory website (available once a real certificate is added)"
                className="min-h-[40px] px-3 rounded-btn border border-theme-border/70 bg-theme-bg text-xs font-medium text-theme-muted inline-flex items-center gap-1.5 cursor-not-allowed"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Verify</span>
              </button>
            ) : null}

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close certificate viewer"
              className="min-h-[40px] min-w-[40px] rounded-btn border border-theme-border bg-theme-bg text-theme-text inline-flex items-center justify-center hover:border-theme-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-theme-bg p-4 sm:p-6 flex items-center justify-center touch-pinch-zoom">
          {!certificate.fileUrl ? (
            <div className="text-center py-12 space-y-2">
              <p className="font-serif text-lg text-theme-text">Certificate file unavailable</p>
              <p className="text-xs text-theme-soft">
                Use the report number ({certificate.reportNumber}) to verify directly with {certificate.lab}.
              </p>
            </div>
          ) : isPdf ? (
            <div className="w-full h-[70vh] flex flex-col gap-3">
              <iframe
                src={certificate.fileUrl}
                title={`Diamond certificate ${certificate.lab}, report ${certificate.reportNumber}`}
                className="w-full flex-1 rounded-xl border border-theme-border bg-white"
              />
              <p className="text-xs text-theme-soft text-center">
                If the PDF preview does not display in your browser,{" "}
                <a href={certificate.fileUrl} download className="font-medium text-theme-accent-text underline">
                  download the certificate PDF
                </a>
                .
              </p>
            </div>
          ) : imageError ? (
            <div className="text-center py-12 space-y-2">
              <p className="font-serif text-lg text-theme-text">Unable to preview certificate image</p>
              <a href={certificate.fileUrl} download className="text-xs font-medium text-theme-accent-text underline">
                Download certificate file
              </a>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? "Click to reset zoom" : "Click to zoom certificate"}
              className={cn(
                "relative block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent rounded-lg",
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={certificate.fileUrl}
                alt={`Diamond certificate ${certificate.lab}, report ${certificate.reportNumber}`}
                onError={() => setImageError(true)}
                className={cn(
                  "rounded-lg border border-theme-border bg-white shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none",
                  zoomed ? "max-w-none w-[150%] sm:w-[135%]" : "max-h-[72vh] w-auto object-contain"
                )}
              />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
