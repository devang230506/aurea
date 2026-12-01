"use client";

import { useState } from "react";
import { Check, Copy, Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface SharePopoverProps {
  shareUrl: string;
  onSaveImage: () => void;
  summaryText: string;
}

export function SharePopover({ shareUrl, onSaveImage, summaryText }: SharePopoverProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`Check out my custom AUREA ring: ${summaryText}`);

  const channels = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodedText}%20${encodedUrl}` },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { label: "Pinterest", href: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedText}` },
    { label: "Instagram", href: "https://www.instagram.com/" },
  ];

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        className="min-h-[40px] gap-1.5"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Share2 className="w-4 h-4" />
        <span className="hidden sm:inline">Share</span>
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 z-50 w-56 rounded-xl border border-line bg-card p-3 shadow-xl space-y-2 animate-fade-in"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted px-2">
            Share Custom Ring
          </p>
          <div className="grid grid-cols-1 gap-1">
            {channels.map((ch) => (
              <a
                key={ch.label}
                href={ch.href}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-bg-alt transition-colors"
              >
                <span>{ch.label}</span>
                <span className="text-muted">&rarr;</span>
              </a>
            ))}
          </div>
          <div className="border-t border-line pt-2 space-y-1">
            <button
              type="button"
              onClick={handleCopy}
              className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-bg-alt"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Link Copied!" : "Copy Design Link"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveImage();
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-bg-alt"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save 3D Snapshot (PNG)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
