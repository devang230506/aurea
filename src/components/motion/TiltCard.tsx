"use client";

import { ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltCard({ children, className, maxTilt = 6 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState({ rx: 0, ry: 0, glareX: 50, glareY: 50, hovered: false });

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setStyle({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      glareX: px * 100,
      glareY: py * 100,
      hovered: true,
    });
  };

  const onMouseLeave = () =>
    setStyle({ rx: 0, ry: 0, glareX: 50, glareY: 50, hovered: false });

  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${style.rx}deg) rotateY(${style.ry}deg)`,
      }}
      className={cn("relative transition-transform duration-300 ease-out will-change-transform", className)}
    >
      {children}
      {/* Specular Light-Reflection Sweep */}
      <div
        aria-hidden="true"
        style={{
          opacity: style.hovered ? 0.16 : 0,
          background: `radial-gradient(circle at ${style.glareX}% ${style.glareY}%, rgba(255,255,255,0.7), transparent 55%)`,
        }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
      />
    </div>
  );
}
