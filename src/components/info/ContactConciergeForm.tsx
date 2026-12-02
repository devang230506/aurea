"use client";

import { FormEvent, useState } from "react";
import { Check, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactConciergeForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Diamond Certification & Sourcing");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentRef, setSentRef] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !EMAIL_RE.test(email.trim()) || message.trim().length < 10) {
      setError("Please provide your name, a valid email address, and a brief note (at least 10 characters).");
      return;
    }
    setError(null);
    setSentRef(`AUR-${Date.now().toString().slice(-6)}`);
    setName("");
    setEmail("");
    setMessage("");
  };

  if (sentRef) {
    return (
      <div
        role="status"
        className="rounded-card border border-theme-accent bg-theme-emerald text-theme-emerald-fg p-8 text-center space-y-4 shadow-emerald"
      >
        <div className="mx-auto w-12 h-12 rounded-full border border-theme-accent bg-theme-emerald-soft flex items-center justify-center text-theme-accent">
          <Check className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="font-serif text-2xl">Concierge Request Received</h2>
        <p className="text-sm text-theme-emerald-fg/85 max-w-md mx-auto">
          Reference <strong className="text-theme-champagne-soft tabular-nums">{sentRef}</strong>. A GIA-trained specialist will respond within one business day.
        </p>
        <Button
          type="button"
          variant="champagne"
          className="rounded-pill"
          onClick={() => setSentRef(null)}
        >
          Send Another Inquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-card border border-theme-border bg-theme-surface p-6 sm:p-8 shadow-emerald space-y-5"
    >
      <div className="flex items-center gap-2 text-theme-accent-text text-xs font-semibold uppercase tracking-[0.12em]">
        <MessageSquare className="w-4 h-4" aria-hidden="true" />
        <span>Private Gemologist Desk</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="concierge-name" className="block text-xs font-semibold uppercase tracking-[0.1em] text-theme-soft mb-1.5">
            Full Name
          </label>
          <Input
            id="concierge-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Elena Vance"
            required
          />
        </div>
        <div>
          <label htmlFor="concierge-email" className="block text-xs font-semibold uppercase tracking-[0.1em] text-theme-soft mb-1.5">
            Email Address
          </label>
          <Input
            id="concierge-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="elena@example.com"
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="concierge-topic" className="block text-xs font-semibold uppercase tracking-[0.1em] text-theme-soft mb-1.5">
          Consultation Topic
        </label>
        <select
          id="concierge-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full min-h-[44px] px-3.5 rounded-xl border border-theme-border bg-theme-surface text-sm text-theme-text focus:border-theme-accent focus:outline-none"
        >
          <option>Diamond Certification &amp; Sourcing</option>
          <option>3D Design Lab Custom Ring Inquiry</option>
          <option>International / NRI Order &amp; Wire Transfer</option>
          <option>Resizing, Care &amp; Lifetime Warranty</option>
        </select>
      </div>

      <div>
        <label htmlFor="concierge-msg" className="block text-xs font-semibold uppercase tracking-[0.1em] text-theme-soft mb-1.5">
          Details &amp; Preferred Time
        </label>
        <textarea
          id="concierge-msg"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share diamond shape preferences, target budget, certificate number, or ring size questions..."
          className={cn(
            "w-full p-3.5 rounded-xl border bg-theme-surface text-sm text-theme-text placeholder:text-theme-muted focus:border-theme-accent focus:outline-none",
            error ? "border-theme-sale" : "border-theme-border"
          )}
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-theme-sale">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full sm:w-auto rounded-pill px-8 min-h-[46px] cursor-pointer">
        Request Specialist Consultation
      </Button>
    </form>
  );
}
