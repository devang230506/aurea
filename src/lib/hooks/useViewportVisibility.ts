"use client";

import { useEffect, useRef, useState } from "react";

export function useViewportVisibility<T extends HTMLElement = HTMLDivElement>(rootMargin = "250px") {
  const ref = useRef<T | null>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [tabActive, setTabActive] = useState(true);

  useEffect(() => {
    const onVisibility = () => setTabActive(document.visibilityState === "visible");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setHasEntered(true);
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) setHasEntered(true);
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return {
    ref,
    hasEntered,
    isActive: isVisible && tabActive,
  };
}
