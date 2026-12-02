"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRevealOnScroll } from "@/lib/hooks/useRevealOnScroll";
import { cn } from "@/lib/utils";

export type RevealVariant =
  | "line-mask"
  | "char-stagger"
  | "word-blur"
  | "slide-left"
  | "slide-right"
  | "scale-fade"
  | "clip-wipe"
  | "scramble"
  | "diamond-mask";

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  immediate?: boolean;
  as?: "div" | "span";
}

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function ScrambleText({ text, active }: { text: string; active: boolean }) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(text);
      return;
    }

    let iteration = 0;
    const interval = setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((char, idx) => {
            if (char === " ") return " ";
            if (idx < iteration) return text[idx];
            return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          })
          .join("")
      );
      iteration += 0.6;
      if (iteration >= text.length) {
        setDisplay(text);
        clearInterval(interval);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [active, text]);

  return <span>{display}</span>;
}

/**
 * Progressive reveal wrapper that NEVER renders content at opacity 0 or 0x0 clip-path.
 * Content is always visible without JavaScript and respects prefers-reduced-motion.
 */
export function Reveal({
  children,
  variant = "line-mask",
  delay = 0,
  className,
  immediate = false,
  as,
}: RevealProps) {
  const { ref, isInView } = useRevealOnScroll<HTMLDivElement>();
  const active = immediate || isInView;

  if (variant === "scramble" && typeof children === "string") {
    return (
      <span ref={ref} className={cn("inline-block opacity-100", className)}>
        <ScrambleText text={children} active={active} />
      </span>
    );
  }

  const useInline =
    as === "span" || variant === "word-blur" || variant === "char-stagger";

  if (useInline) {
    return (
      <span
        ref={ref as React.RefObject<HTMLSpanElement>}
        style={delay > 0 ? { transitionDelay: `${Math.min(delay, 180)}ms` } : undefined}
        className={cn(
          "inline-block opacity-100 transition-transform duration-300 ease-out",
          !immediate && "scroll-reveal-css",
          className
        )}
      >
        {children}
      </span>
    );
  }

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${Math.min(delay, 180)}ms` } : undefined}
      className={cn(
        "opacity-100 transition-transform duration-300 ease-out",
        !immediate && "scroll-reveal-css",
        className
      )}
    >
      {children}
    </div>
  );
}

export function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
}: {
  target: number;
  suffix?: string;
  prefix?: string;
}) {
  const { ref, isInView } = useRevealOnScroll<HTMLSpanElement>();
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (!isInView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVal(target);
      return;
    }
    let frame = 0;
    const totalFrames = 28;
    setVal(0);
    const tick = () => {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      setVal(Math.round(target * progress));
      if (frame < totalFrames) requestAnimationFrame(tick);
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isInView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {val.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}
