"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

export function AmbientSoundToggle({ dark = true }: { dark?: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggleSound = () => {
    if (!enabled) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!ctxRef.current) {
          const ctx = new AudioCtx();
          const master = ctx.createGain();
          master.gain.value = 0.025;
          master.connect(ctx.destination);

          // Soft ambient harmonic chord (C4, G4, E5)
          [261.63, 392.0, 659.25].forEach((freq) => {
            const osc = ctx.createOscillator();
            osc.type = "sine";
            osc.frequency.value = freq;
            osc.connect(master);
            osc.start();
          });

          ctxRef.current = ctx;
          gainRef.current = master;
        } else {
          ctxRef.current.resume().catch(() => {});
          if (gainRef.current) gainRef.current.gain.value = 0.025;
        }
        setEnabled(true);
      } catch {
        setEnabled(false);
      }
    } else {
      if (gainRef.current) gainRef.current.gain.value = 0;
      ctxRef.current?.suspend().catch(() => {});
      setEnabled(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={enabled ? "Mute ambient sound" : "Play ambient sound"}
      aria-pressed={enabled}
      title={enabled ? "Ambient Sound: On" : "Ambient Sound: Off"}
      className={cn(
        "hidden sm:inline-flex items-center justify-center min-h-[44px] min-w-[44px] transition-colors",
        dark ? "text-white/75 hover:text-champagne" : "text-ink-soft hover:text-ink"
      )}
    >
      {enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
    </button>
  );
}
