"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Expand, Minimize2, RotateCcw, Share2, Upload, Video } from "lucide-react";
import { usRingSizeToDiameterMm } from "@/lib/design-lab/sizing";
import type { RingDesignConfig } from "@/lib/design-lab/schema";
import { US_RING_SIZES, type USRingSize } from "@/lib/design-lab/catalog";
import { moveHandPlacement, toCanvasPoint, transformHandPlacement, type HandPlacement } from "@/lib/viewer-3d/on-hand-placement";
import "./on-hand-try-on.css";

const TONES = ["#edcdb5", "#d9ad8d", "#bd896b", "#9d6d53", "#79513f", "#573b32", "#352721"] as const;
const ANCHOR = { x: 0.571, y: 0.46, rotation: 0, fingerWidthRatio: 0.085 };
type Placement = HandPlacement;

function announce(event: string, detail?: Record<string, string | number>) {
  // Integrators may listen to these no-image-data events; no network request is made here.
  window.dispatchEvent(new CustomEvent(event, { detail }));
}

export default function OnHandTryOn({ config, ringSnapshot }: { config: RingDesignConfig; ringSnapshot: Blob | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const drawVersionRef = useRef(0);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragStartRef = useRef<{ point: { x: number; y: number }; placement: Placement } | null>(null);
  const pinchStartRef = useRef<{ distance: number; angle: number; placement: Placement } | null>(null);
  const [mode, setMode] = useState<"model" | "your">("model");
  const [tone, setTone] = useState(3);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [placement, setPlacement] = useState<Placement>({ x: ANCHOR.x, y: ANCHOR.y, scale: 1, rotation: ANCHOR.rotation });
  const [tryOnSize, setTryOnSize] = useState<USRingSize>(config.ringSize);
  const [brightness, setBrightness] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [shareSupported, setShareSupported] = useState(false);
  const [announceText, setAnnounceText] = useState("Model hand preview placeholder");
  const photoUrl = useMemo(() => photo ? URL.createObjectURL(photo) : null, [photo]);
  const snapshotUrl = useMemo(() => ringSnapshot ? URL.createObjectURL(ringSnapshot) : null, [ringSnapshot]);
  const innerDiameterMm = usRingSizeToDiameterMm(tryOnSize);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("aurea-tryon-tone"));
      if (Number.isInteger(saved) && saved >= 0 && saved < TONES.length) setTone(saved);
    } catch { /* Tone persistence is optional when browser storage is unavailable. */ }
    announce("tryon_opened", { mode: "model" });
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);
  useEffect(() => { setShareSupported(typeof navigator.share === "function"); }, []);

  useEffect(() => { setTryOnSize(config.ringSize); }, [config.ringSize]);

  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);
  useEffect(() => () => { if (snapshotUrl) URL.revokeObjectURL(snapshotUrl); }, [snapshotUrl]);
  useEffect(() => {
    const onFullscreen = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  const draw = useCallback(async () => {
    const drawVersion = ++drawVersionRef.current;
    const canvas = canvasRef.current;
    const panel = panelRef.current;
    if (!canvas || !panel) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--theme-bg").trim() || "#f7f4ee";
    ctx.fillRect(0, 0, rect.width, rect.height);

    const image = photoUrl ? await createImageBitmap(await (await fetch(photoUrl)).blob()) : null;
    if (drawVersion !== drawVersionRef.current) {
      image?.close();
      return;
    }
    if (image) {
      const scale = Math.max(rect.width / image.width, rect.height / image.height);
      ctx.filter = `brightness(${brightness})`;
      ctx.drawImage(image, (rect.width - image.width * scale) / 2, (rect.height - image.height * scale) / 2, image.width * scale, image.height * scale);
      ctx.filter = "none";
      image.close();
    } else {
      // This vector is an explicitly labeled alignment placeholder, not a licensed hand photograph.
      const fill = TONES[tone];
      const x = rect.width * 0.5;
      const palmY = rect.height * 0.49;
      ctx.save();
      ctx.shadowColor = "rgba(54, 69, 64, 0.18)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x - rect.width * 0.22, palmY - rect.height * 0.05, rect.width * 0.44, rect.height * 0.37, rect.width * 0.14);
      ctx.fill();
      const fingerXs = [0.375, 0.455, 0.535, 0.615];
      const fingerHeights = [0.24, 0.30, 0.32, 0.25];
      fingerXs.forEach((fingerX, index) => {
        ctx.beginPath();
        ctx.roundRect(rect.width * fingerX, rect.height * (0.49 - fingerHeights[index]), rect.width * 0.072, rect.height * fingerHeights[index] + rect.height * 0.05, rect.width * 0.04);
        ctx.fill();
      });
      ctx.beginPath();
      ctx.ellipse(x - rect.width * 0.19, palmY + rect.height * 0.04, rect.width * 0.075, rect.height * 0.15, -0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const ringImage = snapshotUrl ? await createImageBitmap(await (await fetch(snapshotUrl)).blob()) : null;
    if (drawVersion !== drawVersionRef.current) {
      ringImage?.close();
      return;
    }
    if (ringImage) {
      const fingerWidthPx = rect.width * ANCHOR.fingerWidthRatio;
      const pixelsPerMm = fingerWidthPx / innerDiameterMm;
      const ringSizePx = (innerDiameterMm + 4) * pixelsPerMm * placement.scale;
      const anchorX = rect.width * placement.x;
      const anchorY = rect.height * placement.y;
      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.rotate(placement.rotation);
      ctx.fillStyle = "rgba(54, 69, 64, 0.22)";
      ctx.filter = "blur(7px)";
      ctx.beginPath();
      ctx.ellipse(0, ringSizePx * 0.13, ringSizePx * 0.31, ringSizePx * 0.085, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.filter = "none";
      ctx.globalAlpha = 0.98;
      ctx.drawImage(ringImage, -ringSizePx / 2, -ringSizePx / 2, ringSizePx, ringSizePx);
      ctx.restore();
      ringImage.close();
    }
    if (!photoUrl) {
      ctx.fillStyle = "rgba(14, 26, 23, 0.78)";
      ctx.font = "600 11px Manrope, Arial, sans-serif";
      ctx.fillText("ILLUSTRATION PLACEHOLDER · NOT PHOTOGRAPHY", 12, rect.height - 14);
    }
  }, [brightness, innerDiameterMm, photoUrl, placement, snapshotUrl, tone]);

  useEffect(() => {
    let disposed = false;
    const observer = new ResizeObserver(() => { if (!disposed) void draw(); });
    if (canvasRef.current) observer.observe(canvasRef.current);
    const timer = window.setTimeout(() => { if (!disposed) void draw(); }, 150);
    return () => { disposed = true; observer.disconnect(); window.clearTimeout(timer); };
  }, [draw]);

  useEffect(() => {
    if (!cameraOpen || !videoRef.current || !streamRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    void videoRef.current.play().catch(() => setCameraError("The camera preview could not start. Try uploading a photo instead."));
  }, [cameraOpen]);

  const changeTone = (next: number) => {
    setTone(next);
    try { localStorage.setItem("aurea-tryon-tone", String(next)); } catch { /* Keep the active session usable. */ }
    setAnnounceText(`Tone ${next + 1} of ${TONES.length}`);
    announce("tone_changed", { tone: next + 1 });
  };

  const handleImage = async (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      const decoded = await createImageBitmap(file, { imageOrientation: "from-image" });
      const ratio = Math.min(1, 1600 / Math.max(decoded.width, decoded.height));
      const target = document.createElement("canvas");
      target.width = Math.round(decoded.width * ratio);
      target.height = Math.round(decoded.height * ratio);
      target.getContext("2d")?.drawImage(decoded, 0, 0, target.width, target.height);
      decoded.close();
      const resized = await new Promise<Blob | null>((resolve) => target.toBlob(resolve, "image/webp", 0.9));
      if (resized) setPhoto(resized);
    } catch {
      setCameraError("This image could not be opened. Try another image or use the model hand preview.");
    }
  };

  const startCamera = async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported here. You can upload a photo instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setCameraError("Camera permission was not granted. You can upload a photo instead.");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const captureCamera = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    const target = document.createElement("canvas");
    target.width = Math.round(video.videoWidth * scale);
    target.height = Math.round(video.videoHeight * scale);
    target.getContext("2d")?.drawImage(video, 0, 0, target.width, target.height);
    const blob = await new Promise<Blob | null>((resolve) => target.toBlob(resolve, "image/webp", 0.9));
    if (blob) setPhoto(blob);
    stopCamera();
  };

  const saveImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aurea-on-hand.png";
    link.click();
    URL.revokeObjectURL(url);
    announce("image_saved", { format: "png" });
  };

  const shareImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !navigator.share) return saveImage();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    const file = new File([blob], "aurea-on-hand.png", { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) await nav.share({ files: [file], title: "AUREA ring try-on" }).catch(() => {});
    else await saveImage();
    announce("image_saved", { format: "png" });
  };

  const togglePreviewFullscreen = async () => {
    const root = rootRef.current;
    if (fullscreen && document.fullscreenElement !== root) {
      setFullscreen(false);
      return;
    }
    if (document.fullscreenElement === root) {
      try { await document.exitFullscreen(); } catch { setCameraError("The preview could not exit fullscreen. Press Escape to return."); }
      return;
    }
    if (!root?.requestFullscreen) {
      setFullscreen((current) => !current);
      return;
    }
    try {
      await root.requestFullscreen();
    } catch {
      setCameraError("Fullscreen is unavailable in this browser. You can still use the preview here.");
    }
  };

  const getLocalPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return toCanvasPoint(event.clientX, event.clientY, rect.left, rect.top);
  };

  const updatePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const point = getLocalPoint(event);
    pointersRef.current.set(event.pointerId, point);
    if (pointersRef.current.size === 1 && dragStartRef.current) {
      const start = dragStartRef.current;
      setPlacement(moveHandPlacement(start.point, point, start.placement, rect.width, rect.height));
    } else if (pointersRef.current.size === 2) {
      const [a, b] = Array.from(pointersRef.current.values());
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      if (!pinchStartRef.current) pinchStartRef.current = { distance, angle, placement };
      const start = pinchStartRef.current;
      setPlacement(transformHandPlacement(start.placement, start.distance, distance, start.angle, angle));
    }
  };

  const startPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = getLocalPoint(event);
    pointersRef.current.set(event.pointerId, point);
    if (pointersRef.current.size === 1) {
      dragStartRef.current = { point, placement };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      dragStartRef.current = null;
      const [a, b] = Array.from(pointersRef.current.values());
      pinchStartRef.current = {
        distance: Math.hypot(b.x - a.x, b.y - a.y),
        angle: Math.atan2(b.y - a.y, b.x - a.x),
        placement,
      };
    }
  };

  const endPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const method = pointersRef.current.size > 1 ? "pinch" : "drag";
    pointersRef.current.delete(event.pointerId);
    pinchStartRef.current = null;
    const remaining = pointersRef.current.values().next().value as { x: number; y: number } | undefined;
    dragStartRef.current = remaining ? { point: remaining, placement } : null;
    setAnnounceText("Ring placement adjusted");
    announce("manual_adjusted", { method });
  };

  const handlePlacementKey = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    const step = event.shiftKey ? 0.02 : 0.005;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      setPlacement((prev) => ({
        ...prev,
        x: Math.max(0.05, Math.min(0.95, prev.x + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0))),
        y: Math.max(0.05, Math.min(0.95, prev.y + (event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0))),
      }));
      setAnnounceText("Ring placement adjusted");
      announce("manual_adjusted", { method: "keyboard" });
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      setPlacement((prev) => ({ ...prev, scale: Math.min(1.8, prev.scale + 0.05) }));
    } else if (event.key === "-") {
      event.preventDefault();
      setPlacement((prev) => ({ ...prev, scale: Math.max(0.65, prev.scale - 0.05) }));
    } else if (event.key === "[" || event.key === "]") {
      event.preventDefault();
      setPlacement((prev) => ({ ...prev, rotation: prev.rotation + (event.key === "[" ? -0.05 : 0.05) }));
    }
  };

  return (
    <div ref={rootRef} className={`relative ${fullscreen ? "fixed inset-0 z-[120] overflow-auto bg-theme-bg p-5" : ""}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Try-on hand source" className="inline-flex rounded-pill border border-theme-border bg-theme-bg p-1">
          <button type="button" aria-pressed={mode === "model"} onClick={() => { setMode("model"); setPhoto(null); stopCamera(); announce("mode", { mode: "model" }); }} className={`min-h-[44px] rounded-pill px-4 text-sm ${mode === "model" ? "bg-theme-emerald text-theme-emerald-fg" : "text-theme-text"}`}>Model hand</button>
          <button type="button" aria-pressed={mode === "your"} onClick={() => { setMode("your"); announce("mode", { mode: "your" }); }} className={`min-h-[44px] rounded-pill px-4 text-sm ${mode === "your" ? "bg-theme-emerald text-theme-emerald-fg" : "text-theme-text"}`}>Your hand</button>
        </div>
        <div className="flex items-center gap-2">
        <button type="button" onClick={() => { setPlacement({ x: ANCHOR.x, y: ANCHOR.y, scale: 1, rotation: ANCHOR.rotation }); setAnnounceText("Ring placement reset"); }} className="min-h-[44px] rounded-pill border border-theme-border px-3 text-xs text-theme-text">Reset placement</button>
        <button type="button" aria-label={fullscreen ? "Exit fullscreen" : "Expand preview"} onClick={() => void togglePreviewFullscreen()} className="min-h-[44px] min-w-[44px] rounded-pill border border-theme-border text-theme-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme-accent">{fullscreen ? <Minimize2 className="mx-auto h-4 w-4" aria-hidden="true" /> : <Expand className="mx-auto h-4 w-4" aria-hidden="true" />}</button>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_56px] gap-3">
        <div ref={panelRef} className="relative overflow-hidden rounded-card border border-theme-border bg-theme-elevated">
          <canvas ref={canvasRef} role="img" tabIndex={0} aria-label={photo ? "Your hand photo with ring placement preview" : "Illustrated model hand placeholder with ring preview"} aria-describedby="on-hand-placement-help" className="block aspect-[4/3] w-full touch-none cursor-move focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme-accent" onKeyDown={handlePlacementKey} onPointerDown={startPointer} onPointerMove={(event) => { if (pointersRef.current.has(event.pointerId)) updatePointer(event); }} onPointerUp={endPointer} onPointerCancel={endPointer} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void handleImage(event.dataTransfer.files?.[0]); setMode("your"); }} />
          {ringSnapshot && <span aria-hidden="true" className="pointer-events-none absolute z-[1] h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-theme-accent bg-theme-emerald/75 shadow-[0_0_0_3px_rgba(201,170,107,0.24)]" style={{ left: `${placement.x * 100}%`, top: `${placement.y * 100}%` }} />}
          {!ringSnapshot && <p className="absolute bottom-3 left-3 rounded-pill bg-theme-surface/95 px-3 py-1 text-xs text-theme-text">Return to 3D view to load the ring image</p>}
          {!photo && <p className="pointer-events-none absolute left-3 top-3 rounded-pill bg-theme-surface/95 px-3 py-1 text-xs font-medium text-theme-text">Illustration placeholder · not a photograph</p>}
          {cameraOpen && <div className="absolute inset-0 z-10 grid place-items-center bg-theme-emerald/80 p-4"><video ref={videoRef} playsInline muted className="max-h-full max-w-full rounded-card" /><div className="pointer-events-none absolute inset-0 grid place-items-center"><svg aria-hidden="true" viewBox="0 0 240 300" className="h-3/4 max-w-[65%] fill-none stroke-theme-champagne-soft stroke-2"><path d="M75 270c-16-20-28-42-33-65-3-15-4-32-4-51 0-9 12-10 14 0l9 36V68c0-12 18-12 18 0v99-126c0-13 18-13 18 0v121-132c0-13 18-13 18 0v134-111c0-12 18-12 18 0v132l9-39c4-15 20-10 17 5-7 39-14 68-27 91-10 18-25 28-44 28-13 0-25-9-33-20Z" /></svg><span className="absolute bottom-20 rounded-pill bg-theme-emerald/85 px-3 py-1 text-xs text-theme-champagne-soft">Center your hand inside the guide</span></div><div className="absolute inset-x-0 bottom-4 flex justify-center gap-2"><button type="button" onClick={() => void captureCamera()} className="min-h-[44px] rounded-pill bg-theme-accent px-5 text-theme-accent-fg">Capture</button><button type="button" onClick={stopCamera} className="min-h-[44px] rounded-pill border border-theme-accent px-5 text-theme-emerald-fg">Cancel</button></div></div>}
        </div>
        {mode === "model" ? (
          <label className="flex h-full min-h-[220px] cursor-pointer flex-col items-center justify-center gap-2 rounded-pill border border-theme-border bg-theme-bg py-3 focus-within:outline focus-within:outline-2 focus-within:outline-theme-accent">
            <span className="text-xs text-theme-text">Skin tone</span>
            <input type="range" min={0} max={6} step={1} value={tone} onChange={(event) => changeTone(Number(event.target.value))} aria-label="Skin tone" aria-orientation="vertical" aria-valuetext={`Tone ${tone + 1} of 7`} className="skin-tone-slider h-40 w-11 cursor-pointer [writing-mode:vertical-lr] [direction:rtl]" />
            <span className="h-5 w-5 rounded-full border border-theme-border" style={{ background: TONES[tone] }} aria-hidden="true" />
          </label>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 rounded-card border border-theme-border bg-theme-bg p-2">
            <label className="text-center text-xs text-theme-text">Zoom<input type="range" min="0.7" max="1.6" step="0.05" value={placement.scale} onChange={(event) => setPlacement((prev) => ({ ...prev, scale: Number(event.target.value) }))} aria-label="Photo ring size" className="w-16 accent-theme-accent" /></label>
            <label className="text-center text-xs text-theme-text">Brightness<input type="range" min="0.9" max="1.1" step="0.02" value={brightness} onChange={(event) => setBrightness(Number(event.target.value))} aria-label="Photo brightness" className="w-16 accent-theme-accent" /></label>
          </div>
        )}
      </div>
      <label className="mt-2 inline-flex items-center gap-2 text-xs text-theme-muted">Ring size
        <select value={tryOnSize} onChange={(event) => setTryOnSize(event.target.value as USRingSize)} className="min-h-[44px] rounded-pill border border-theme-border bg-theme-bg px-3 text-theme-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme-accent">
          {US_RING_SIZES.map((size) => <option key={size} value={size}>US {size}</option>)}
        </select>
        <span>Approximate size on hand · {innerDiameterMm.toFixed(1)} mm inner diameter</span>
      </label>
      <p className="sr-only" aria-live="polite">{announceText}</p>
      <p id="on-hand-placement-help" className="mt-2 text-xs text-theme-muted">Hand detection is not included in this preview. Drag to place; pinch to resize and rotate. Focus the preview and use arrow keys to move, +/− to resize, and [/] to rotate.</p>
      {mode === "your" && <div className="mt-3 flex flex-wrap gap-2">
        <p className="basis-full text-sm text-theme-muted">Camera access is requested only after you choose Use camera. You can upload a photo instead.</p>
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-pill border border-theme-border px-4 text-sm text-theme-text focus-within:outline focus-within:outline-2 focus-within:outline-theme-accent"><Upload className="h-4 w-4" aria-hidden="true" />Upload photo<input className="sr-only" type="file" accept="image/*" onChange={(event) => void handleImage(event.target.files?.[0])} /></label>
        {!cameraOpen && <button type="button" onClick={() => void startCamera()} className="inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-theme-border px-4 text-sm text-theme-text"><Video className="h-4 w-4" aria-hidden="true" />Use camera</button>}
        {photo && <button type="button" onClick={() => { setPhoto(null); setPlacement({ x: ANCHOR.x, y: ANCHOR.y, scale: 1, rotation: 0 }); }} className="inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-theme-border px-4 text-sm text-theme-text"><RotateCcw className="h-4 w-4" aria-hidden="true" />Retake / reset</button>}
      </div>}
      {cameraError && <p role="alert" className="mt-2 text-sm text-theme-text">{cameraError}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void saveImage()} className="inline-flex min-h-[44px] items-center gap-2 rounded-pill bg-theme-emerald px-4 text-sm font-medium text-theme-emerald-fg"><Download className="h-4 w-4" aria-hidden="true" />Save image</button>
        {shareSupported && <button type="button" onClick={() => void shareImage()} className="inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-theme-border px-4 text-sm text-theme-text"><Share2 className="h-4 w-4" aria-hidden="true" />Share</button>}
        <p className="text-sm text-theme-text">Your photo stays on your device.</p>
      </div>
    </div>
  );
}
