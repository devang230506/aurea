"use client";

import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;
    setEnabled(true);

    const onMove = (event: MouseEvent) => {
      const cursor = cursorRef.current;
      if (!cursor) return;
      const target = event.target instanceof Element ? event.target : null;
      const inModal = Boolean(target?.closest('[role="dialog"], [data-modal]'));
      const selectingText = Boolean(window.getSelection()?.toString());
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
      cursor.style.opacity = inModal || selectingText ? "0" : "1";
    };
    const hide = () => { if (cursorRef.current) cursorRef.current.style.opacity = "0"; };
    const show = () => { if (cursorRef.current) cursorRef.current.style.opacity = "1"; };
    const onSelectionChange = () => { if (window.getSelection()?.toString()) hide(); };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("blur", hide);
    window.addEventListener("focus", show);
    document.addEventListener("mouseleave", hide);
    document.addEventListener("mouseenter", show);
    document.addEventListener("selectionchange", onSelectionChange);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("blur", hide);
      window.removeEventListener("focus", show);
      document.removeEventListener("mouseleave", hide);
      document.removeEventListener("mouseenter", show);
      document.removeEventListener("selectionchange", onSelectionChange);
    };
  }, []);

  if (!enabled) return null;
  return <div ref={cursorRef} aria-hidden="true" className="custom-cursor" />;
}
