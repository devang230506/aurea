"use client";

import { FormEvent, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { FloatingInput, Input } from "@/components/ui/Input";
import { RingDesignConfig } from "@/lib/design-lab/schema";
import { GEM_SHAPES, METAL_COLORS, METAL_GRADES } from "@/lib/design-lab/catalog";

interface QuoteRequestModalProps {
  open: boolean;
  onClose: () => void;
  config: RingDesignConfig;
}

export function QuoteRequestModal({ open, onClose, config }: QuoteRequestModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [diamondType, setDiamondType] = useState("Lab-Grown");
  const [jewelleryType, setJewelleryType] = useState("Engagement Ring");
  const [shape, setShape] = useState<string>(config.diamond.shape);
  const [metal, setMetal] = useState<string>(config.head.metal);
  const [carat, setCarat] = useState(String(config.diamond.carat));
  const [metalColor, setMetalColor] = useState<string>(config.head.metalColor ?? "Yellow");
  const [attachmentName, setAttachmentName] = useState("");
  const [notes, setNotes] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const captchaExpected = 9; // 4 + 5 = 9

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/design-lab/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          diamondType,
          jewelleryType,
          shape,
          metal,
          carat,
          metalColor,
          attachmentName,
          notes,
          captchaExpected,
          captchaAnswer,
          config,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request.");
      } else {
        setReferenceId(data.referenceId);
      }
    } catch {
      setError("Network error while submitting quote.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Bring Your Vision to Life">
      {referenceId ? (
        <div className="py-6 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-theme-accent/40 bg-theme-elevated text-theme-accent">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <h4 className="font-serif text-xl font-medium text-theme-text">Bespoke Request Received</h4>
          <p className="text-sm text-theme-soft">
            Your custom 3D configuration has been attached. Reference ID:{" "}
            <strong className="font-sans font-semibold text-theme-text tabular-nums">{referenceId}</strong>
          </p>
          <Button onClick={onClose} className="mt-2 rounded-pill gap-1.5">
            <Check className="w-4 h-4" aria-hidden="true" />
            Back to Design Lab
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
          <p className="text-xs text-theme-soft">
            Our master bench jewellers will review your custom 3D design and send CAD renders and a formal quote.
          </p>

          <div className="grid sm:grid-cols-2 gap-3">
            <FloatingInput required label="Full Name *" value={name} onChange={(e) => setName(e.target.value)} />
            <FloatingInput required type="email" label="Email Address *" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="grid sm:grid-cols-3 gap-3 items-start">
            <FloatingInput label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <select
              aria-label="Diamond Type"
              value={diamondType}
              onChange={(e) => setDiamondType(e.target.value)}
              className="px-3 py-2 border border-theme-border rounded-lg bg-theme-bg text-theme-text text-sm"
            >
              <option value="Lab-Grown">Lab-Grown Diamond</option>
              <option value="Natural">Natural Diamond</option>
            </select>
            <select
              aria-label="Jewellery Type"
              value={jewelleryType}
              onChange={(e) => setJewelleryType(e.target.value)}
              className="px-3 py-2 border border-theme-border rounded-lg bg-theme-bg text-theme-text text-sm"
            >
              <option value="Engagement Ring">Engagement Ring</option>
              <option value="Wedding Band">Wedding Band</option>
              <option value="Bespoke Pendant">Bespoke Pendant</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <select aria-label="Shape" value={shape} onChange={(e) => setShape(e.target.value)} className="px-3 py-2 border border-theme-border rounded-lg bg-theme-bg text-theme-text text-sm">
              {GEM_SHAPES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select aria-label="Metal" value={metal} onChange={(e) => setMetal(e.target.value)} className="px-3 py-2 border border-theme-border rounded-lg bg-theme-bg text-theme-text text-sm">
              {METAL_GRADES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <Input placeholder="Carat" value={carat} onChange={(e) => setCarat(e.target.value)} />
            <select aria-label="Metal Color" value={metalColor} onChange={(e) => setMetalColor(e.target.value)} className="px-3 py-2 border border-theme-border rounded-lg bg-theme-bg text-theme-text text-sm">
              {METAL_COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs text-ink-soft mb-1">Reference Image or Video (optional)</label>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || "")}
              className="block w-full text-xs text-ink-soft file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-line file:bg-bg-alt file:text-xs file:font-medium"
            />
          </div>

          <textarea
            rows={2}
            placeholder="Custom engraving, gallery notes, or timeline..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg bg-theme-bg text-theme-text focus:border-theme-accent focus:outline-none"
          />

          <div className="flex items-center gap-3">
            <label htmlFor="quote-captcha" className="text-xs font-medium text-ink whitespace-nowrap">
              Verification: 4 + 5 =
            </label>
            <Input
              id="quote-captcha"
              required
              placeholder="Answer"
              value={captchaAnswer}
              onChange={(e) => setCaptchaAnswer(e.target.value)}
              className="w-24"
            />
          </div>

          {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Bespoke Request"}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
