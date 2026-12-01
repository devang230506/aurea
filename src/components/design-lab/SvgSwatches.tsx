import { BandStyle, GemShape, HeadStyle } from "@/lib/design-lab/catalog";

export function ShapeThumbSvg({ shape }: { shape: GemShape }) {
  const cls = "w-9 h-9 text-ink-soft";
  switch (shape) {
    case "Round":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><circle cx="20" cy="20" r="13" stroke="currentColor" strokeWidth="1.6" /></svg>;
    case "Oval":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><ellipse cx="20" cy="20" rx="9" ry="14" stroke="currentColor" strokeWidth="1.6" /></svg>;
    case "Cushion":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><rect x="8" y="8" width="24" height="24" rx="6" stroke="currentColor" strokeWidth="1.6" /></svg>;
    case "Princess":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><rect x="8" y="8" width="24" height="24" stroke="currentColor" strokeWidth="1.6" /></svg>;
    case "Emerald":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><polygon points="13,6 27,6 31,10 31,30 27,34 13,34 9,30 9,10" stroke="currentColor" strokeWidth="1.6" /></svg>;
    case "Pear":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><path d="M20 6C25 14 30 19 30 25C30 30.5 25.5 34 20 34C14.5 34 10 30.5 10 25C10 19 15 14 20 6Z" stroke="currentColor" strokeWidth="1.6" /></svg>;
    case "Radiant":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><polygon points="12,7 28,7 32,11 32,29 28,33 12,33 8,29 8,11" stroke="currentColor" strokeWidth="1.6" /><path d="M12 12L28 28M28 12L12 28" stroke="currentColor" strokeWidth="1.1" /></svg>;
    case "Marquise":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><path d="M20 6C26 13 28 20 20 34C12 20 14 13 20 6Z" stroke="currentColor" strokeWidth="1.6" /></svg>;
    case "Asscher":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><polygon points="13,7 27,7 33,13 33,27 27,33 13,33 7,27 7,13" stroke="currentColor" strokeWidth="1.6" /><rect x="14" y="14" width="12" height="12" stroke="currentColor" strokeWidth="1.1" /></svg>;
    case "Heart":
      return <svg viewBox="0 0 40 40" fill="none" className={cls}><path d="M20 33C20 33 8 25 8 16C8 11.5 11.4 8.5 15.2 8.5C17.6 8.5 19.3 9.7 20 11.2C20.7 9.7 22.4 8.5 24.8 8.5C28.6 8.5 32 11.5 32 16C32 25 20 33 20 33Z" stroke="currentColor" strokeWidth="1.6" /></svg>;
  }
}

export function HeadThumbSvg({ style }: { style: HeadStyle }) {
  const isHalo = style === "Halo" || style === "Hidden Halo";
  const isSix = style.includes("6");
  const isBezel = style === "Bezel";
  return (
    <svg viewBox="0 0 44 44" fill="none" className="w-9 h-9 text-ink-soft" aria-hidden="true">
      <circle cx="22" cy="22" r="9" stroke="currentColor" strokeWidth={isBezel ? "2.6" : "1.4"} />
      {isHalo && <circle cx="22" cy="22" r="14" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />}
      {!isBezel &&
        Array.from({ length: isSix ? 6 : 4 }).map((_, i) => {
          const a = (i / (isSix ? 6 : 4)) * Math.PI * 2 + Math.PI / 4;
          return (
            <circle
              key={i}
              cx={22 + Math.cos(a) * 10.5}
              cy={22 + Math.sin(a) * 10.5}
              r="1.5"
              fill="currentColor"
            />
          );
        })}
    </svg>
  );
}

export function BandThumbSvg({ style }: { style: BandStyle }) {
  const hasPave = style !== "Solitaire" && style !== "Euro Shank" && style !== "Twisted";
  const isSplit = style === "Split";
  const isTwisted = style.includes("Twisted") || style.includes("Crossover");
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-9 h-9 text-ink-soft" aria-hidden="true">
      <circle cx="24" cy="26" r="14" stroke="currentColor" strokeWidth={isSplit ? "1.3" : "2.4"} />
      {isSplit && <circle cx="24" cy="26" r="11.5" stroke="currentColor" strokeWidth="1.3" />}
      {isTwisted && (
        <path d="M11 22C16 14 32 14 37 22" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 2" />
      )}
      {hasPave && (
        <path d="M14 16C19 11 29 11 34 16" stroke="currentColor" strokeWidth="2.2" strokeDasharray="1.5 3" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function WidthThumbSvg({ widthMm }: { widthMm: number }) {
  return (
    <svg viewBox="0 0 48 24" fill="none" className="w-10 h-5 text-ink-soft" aria-hidden="true">
      <rect x="4" y={12 - widthMm * 1.4} width="40" height={widthMm * 2.8} rx="2" fill="currentColor" opacity="0.25" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
