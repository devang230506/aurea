"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-theme-border rounded-card border border-theme-border bg-theme-surface shadow-emerald">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="w-full min-h-[56px] px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-theme-bg/60 transition-colors"
            >
              <span className="font-serif text-lg sm:text-xl text-theme-text">{item.question}</span>
              <ChevronDown
                className={cn(
                  "w-5 h-5 text-theme-accent-text shrink-0 transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm sm:text-base text-theme-soft leading-relaxed max-w-measure">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
