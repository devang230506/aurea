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

export function Reveal({
  children,
  variant = "line-mask",
  delay = 0,
  className,
  immediate = false,
}: RevealProps) {
  const { ref, isInView } = useRevealOnScroll<HTMLDivElement>();
  const active = immediate || isInView;

  if (variant === "scramble" && typeof children === "string") {
    return (
      <span ref={ref} className={cn("inline-block", className)}>
        <ScrambleText text={children} active={active} />
      </span>
    );
  }

  if (variant === "char-stagger" && typeof children === "string") {
    return (
      <span ref={ref} className={cn("inline-block [perspective:800px]", className)}>
        {children.split("").map((char, idx) => (
          <span
            key={idx}
            style={{
              transitionDelay: `${delay + idx * 24}ms`,
            }}
            className={cn(
              "inline-block origin-bottom transition-all duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
              active
                ? "opacity-100 translate-y-0 [transform:rotateX(0deg)]"
                : "opacity-0 translate-y-4 [transform:rotateX(75deg)]"
            )}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    );
  }

  if (variant === "word-blur" && typeof children === "string") {
    return (
      <span ref={ref} className={cn("inline-block", className)}>
        {children.split(" ").map((word, idx) => (
          <span
            key={idx}
            style={{
              transitionDelay: `${delay + idx * 30}ms`,
            }}
            className={cn(
              "inline-block mr-[0.28em] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
              active ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
            )}
          >
            {word}
          </span>
        ))}
      </span>
    );
  }

  const variantClasses: Record<RevealVariant, { from: string; to: string }> = {
    "line-mask": {
      from: "opacity-0 translate-y-8",
      to: "opacity-100 translate-y-0",
    },
    "char-stagger": {
      from: "opacity-0 translate-y-6",
      to: "opacity-100 translate-y-0",
    },
    "word-blur": {
      from: "opacity-0 blur-[4px] translate-y-2",
      to: "opacity-100 blur-0 translate-y-0",
    },
    "slide-left": {
      from: "opacity-0 -translate-x-8",
      to: "opacity-100 translate-x-0",
    },
    "slide-right": {
      from: "opacity-0 translate-x-8",
      to: "opacity-100 translate-x-0",
    },
    "scale-fade": {
      from: "opacity-0 scale-90",
      to: "opacity-100 scale-100",
    },
    "clip-wipe": {
      from: "opacity-0 [clip-path:inset(0_100%_0_0)]",
      to: "opacity-100 [clip-path:inset(0_0%_0_0)]",
    },
    scramble: {
      from: "opacity-0",
      to: "opacity-100",
    },
    "diamond-mask": {
      from: "opacity-0 [clip-path:polygon(50%_50%,50%_50%,50%_50%,50%_50%)]",
      to: "opacity-100 [clip-path:polygon(-20%_-20%,120%_-20%,120%_120%,-20%_120%)]",
    },
  };

  const { from, to } = variantClasses[variant];

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "transition-all duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
        !immediate && "scroll-reveal-css",
        active ? to : from,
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
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let frame = 0;
    const totalFrames = 42;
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
