"use client";

interface LoaderOverlayProps {
  visible: boolean;
  progress?: number;
  poster?: string;
}

export function LoaderOverlay({ visible, progress = 0, poster }: LoaderOverlayProps) {
  if (!visible) return null;

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-bg-alt/90 backdrop-blur-sm transition-opacity">
      {poster && (
        <img
          src={poster}
          alt="Loading 360° preview"
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
      )}
      <div className="relative z-10 flex flex-col items-center gap-3 px-6 py-4 bg-theme-surface/95 rounded-2xl border border-theme-border shadow-sm">
        <div className="w-8 h-8 rounded-full border-2 border-line border-t-gold animate-spin" />
        <p className="text-xs font-medium tracking-wider uppercase text-ink-soft">
          Loading 360° View {progress > 0 ? `(${progress}%)` : ""}
        </p>
      </div>
    </div>
  );
}
