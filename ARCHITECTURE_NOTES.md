# Ring viewer and try-on architecture notes

## Repository conventions

- Framework: Next.js 14.2.5 App Router with React 18 and TypeScript. The ring design lab route is `src/app/(root)/design-lab/page.tsx`.
- Styling: Tailwind CSS plus shared CSS in `src/app/globals.css`; colors, surfaces, spacing, borders, and radius come from existing `theme-*` classes and CSS variables. The visual identity uses ivory, deep green, and champagne gold.
- Project state: the current ring configuration is a typed `RingDesignConfig` from `src/lib/design-lab/schema.ts`, held by the design-lab React workspace and passed into `ProductViewer3D`. Existing URL synchronization is handled by the design-lab workspace and is outside this change.
- State ownership: the builder config is controlled by the page/workspace. `ProductViewer3D` has local view/mode state and receives `designLabConfig` plus `onDesignConfigChange`; the viewer does not own pricing or cart state.

## Ring builder options

- Center stone: shape, carat, color, and optional stock ID (`diamond`). Shape and carat dimensions are approximated in `src/lib/design-lab/sizing.ts`; stock measurements override estimates.
- Head: style, metal grade/color, side-stone type (Lab/Natural), and side-stone color (`head`). Head styles include prongs, halo, hidden halo, diamond prongs, bezel, and tulip.
- Band: style, width, metal grade/color, pavé type, and pavé color (`band`). The band has its own metal selection, independent of the head; preserve that distinction.
- Ring size: US 3–13 in half sizes. `usRingSizeToDiameterMm` converts the chosen size to an inner diameter.
- Validation and compatibility rules live in `schema.ts` and `compatibility.ts`. They must remain untouched.

## Existing 3D viewer

- Public component and handle: `src/components/product-viewer-3d/ProductViewer3D.tsx` and `types.ts`. Keep the existing props and methods (`captureScreenshot`, `setMode`, `setView`, `resetView`) working.
- The scene is dynamically imported with SSR disabled and rendered by React Three Fiber / Three.js. It uses Drei `Environment`, `Lightformer`, `ContactShadows`, `OrbitControls`, `PerformanceMonitor`, a demand-render loop, and a centralized one-WebGL-context budget.
- The procedural ring is `AssembledRing3D` in `src/components/design-lab/ModularParts3D.tsx`: torus band, procedural head seat/prongs, instanced halo/pavé stones, and generated faceted center gem. Dimensions use a local conversion of 1 Three.js unit = 10 mm. Head and band already resolve their selected metals independently; current geometry/material treatment is intentionally left as the flag-off baseline.
- `ProductViewer3D` already offers 360 Spin, Inspect, Views, Material, Gem Focus, screenshot, fullscreen, and image-sequence fallback. An instant poster is rendered before the WebGL scene.
- Environment docs in `node_modules/next/dist/docs/` are not present in this checkout; no Next API changes are needed for the new client-only feature flags.

## New experiments and constraints

- `?viewer=v2` or `NEXT_PUBLIC_RING_VIEWER_V2=true` selects the opt-in viewer adapter. With the flag off, render the current viewer unchanged.
- `?tryon=1` or `NEXT_PUBLIC_RING_TRYON=true` selects the opt-in on-hand tab. The image path is local-only (browser memory/canvas); do not upload, persist, or log image bytes.
- The classic and guided builders synchronize their own option query strings. Each captures the opt-in viewer/try-on booleans once from the initial search params and passes them through a viewer-only React context, so the feature flags survive the builder's existing URL replacement without changing that encoding.
- V2 adds an offscreen transparent snapshot method to the viewer imperative handle. It renders the existing Three.js scene to a bounded 64–1024px RGBA target, restores renderer state, and returns a PNG `Blob`; it is available when either the V2 viewer or On Hand flag is enabled.
- V2 geometry uses the selected configuration in real mm-derived dimensions (the existing conversion remains 1 Three.js unit = 10 mm), an approximate typed table for each supported stone shape, a D-profile comfort shank, and independent PBR head/band materials. The procedural softbox environment is retained because no licensed HDRI was found.
- No licensed hand photographs, authored ring GLBs, or studio HDRI were present during inspection. Use an unmistakably labeled local model-hand placeholder and document the assets/licences needed before presenting it as photography.
- On Hand is a client-only canvas compositor. User-selected photos are decoded, downscaled, and held in browser memory; no image bytes are uploaded, persisted, or sent through analytics. The seven skin-tone choices currently tint a labeled vector placeholder because a licensed, pose-matched photo set was unavailable.
- Automatic hand landmarks are not bundled. The current try-on always exposes manual drag, pinch/rotate, size, brightness, and reset controls; a licensed internally hosted MediaPipe WASM/model bundle remains an optional follow-up listed in `ASSETS_NEEDED.md`.
- Do not modify config validation, pricing, cart, checkout, route/state encoding, or pages outside the ring viewer and try-on.
