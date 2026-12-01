"use client";

import { useEffect, useState } from "react";

export interface DeviceCapability {
  isMobile: boolean;
  isLowPower: boolean;
  reducedMotion: boolean;
}

export function useDeviceCapability(): DeviceCapability {
  const [cap, setCap] = useState<DeviceCapability>({
    isMobile: false,
    isLowPower: false,
    reducedMotion: false,
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency ?? 8;
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;
    const isLowPower = reducedMotion || cores <= 4 || mem <= 4;

    setCap({ isMobile, isLowPower, reducedMotion });
  }, []);

  return cap;
}
