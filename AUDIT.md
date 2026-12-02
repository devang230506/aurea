# AUREA Storefront — Full Production Audit (`AUDIT.md`)

## Part 0 · Homepage Empty Sections & Image Resolution Audit (`fix/homepage-sections-images`)

**Branch:** `fix/homepage-sections-images`  
**Color Ratio Verified (`src/app/globals.css`):** Ivory canvas `#f7f4ee` & `#ffffff` (~60–65%), Deep Emerald `#0b2e26` / Charcoal Ink `#0e1a17` (~30%), Champagne Gold accent `#c9aa6b` / `#73551d` (≤ 10%).

### Phase 0 Measured Homepage Baseline (`/` @ `http://localhost:3001`, Chrome CDP)

| Viewport | FCP | CLS | Overflow X | HTTP ≥ 400 Failures | Console / Page Errors |
|---|---|---|---|---|---|
| `375px` (Mobile) | `492 ms` | `0.000` | `false` | `0` | `0` |
| `768px` (Tablet) | `292 ms` | `0.000` | `false` | `4` (`/_next/image` HTTP 500) | `0` |
| `1024px` (Small Desktop) | `228 ms` | `0.000` | `false` | `6` (`/_next/image` HTTP 500) | `0` |
| `1440px` (Desktop) | `216 ms` | `0.000` | `false` | `0` | `0` |
| `1440px` (JS Disabled) | — | — | — | — | Entire viewport blocked by `BrandedLoader` (`opacity-0` + `0×0` clip-path in SSR HTML) |

---

### Confirmed Root Causes

#### 1. Empty Sections — `"01 Curated Silhouettes"` (`#shop-by-category`) & `"05 Milestone Jewellery"` (`#gifting`)
- **Evidence (`hp-before-sec01.png`, `hp-before-sec05.png`, `hp-before-nojs-1440.png`, `hp-baseline.json`):**
  - `CategoryPhotoGrid.tsx:45-83` (`01`) rendered an `1150px` tall container where **all 8 category cards (16 DOM reveal/inner nodes)** remained invisible even after scrolling through the entire document (`hiddenRevealNodesAfterScroll: 16`).
  - `GiftingSection.tsx:19-78` (`05`) rendered a `783px` tall container where the header `<Reveal variant="line-mask">` and **all 4 milestone cards (8 DOM reveal/inner nodes)** remained invisible (`hiddenRevealNodesAfterScroll: 8`).
  - `PopularStylesSection.tsx` (`03`: `75` hidden nodes), `RingStylesSection.tsx` (`04`: `6`), `ShowroomSection.tsx` (`07`: `2`), `BrandMissionSection.tsx` (`09`: `1` at `opacity: 0.28`), and `SocialProofSection.tsx` (`10`: `11`) showed identical trapped reveal states.
- **Root Cause (a — `0×0` Clip-Path Breaks IntersectionObserver + Blocking Splash Screen):**
  - `src/components/motion/Reveal.tsx:158-161` initializes `variant="diamond-mask"` with Tailwind `opacity-0 [clip-path:polygon(50%_50%,50%_50%,50%_50%,50%_50%)]`.
  - In Chromium/Blink, `IntersectionObserver` (`src/lib/hooks/useRevealOnScroll.ts:24-35`) tests intersection against the element's painted/clipped rect; a `0×0` point clip-path prevents `isIntersecting` from firing cleanly on scroll, trapping every card at `opacity: 0`.
  - With JavaScript disabled (`hp-before-nojs-1440.png`), `src/components/motion/BrandedLoader.tsx:6-32` renders a full-screen `fixed inset-0 z-[100]` curtain until `useEffect` timers run, while SSR HTML emits `opacity-0 [clip-path:polygon(50%_50%,...)]`.
- **Root Cause (b — Unfiltered Dead-End Destinations):**
  - `GIFTING_PRICE_PILLS` (`src/lib/emerald-content.ts:194-198`) (`Under $250`, `Under $500`, `Under $1,000`) all link to `/diamonds` without price params (`DIAMONDS` min price is `$410`, so `?priceMax=250` would return 0 diamonds).
  - `CATEGORY_PHOTO_TILES` (`lines 156-165`: `Earrings`, `Necklaces`, `Bracelets`) link to `#editorial-carousel` instead of filtered shop routes, and `DiamondsClient.tsx` has no `?category=` or `?occasion=` filter support.
- **Root Cause (d — Handwritten Section Numbering):**
  - Numbers `"01"`..`"10"` are hardcoded strings across 10 separate components (`BrandMissionSection.tsx:66` duplicates custom marker markup instead of `EditorialSectionHeader`), with no typed section registry, no minimum-item fallback guard, and no continuous auto-numbering (`01`, `02`, `03`...).

#### 2. Wrong, Generic & Failing Images (Shapes & Homepage Products)
- **Missing Local Shape Files (`/public/images/shapes/`):** `src/lib/shapes.ts:23-113` declares `/images/shapes/shape-<slug>.webp` for all 10 shapes, **but `/public/images/shapes/` does not exist on disk**.
- **Hardcoded Remote URLs + `/_next/image` 500s (`hp-before-sec02.png`):** `ShapeDiscovery.tsx:119` renders `shape.stockImage` (Unsplash) instead of local WebP assets; when `/_next/image` fails to fetch remote Unsplash URLs offline/under rate limit (`status: 500`, `ENOTFOUND images.unsplash.com`), **every tile in `02 Certified Loose Stones` falls back to flat emerald SVGs** (`hp-before-sec02.png`), while offscreen lazy tiles (`Marquise`, `Asscher`, `Heart`) report `naturalWidth === 0`.
- **Every Shape & Homepage Product Image Audit (Baseline):**

| Item / Shape | Resolved Image (`current` source) | Flagged Status |
|---|---|---|
| `Round` (`shapes.ts`, `D001`, `D002`, `D011`, `D014`, `D018`) | `photo-1750767324156`, `photo-1748598603856`, `photo-1702149001693` | Missing local `/images/shapes/shape-round.webp`; `D002`/`D018` share photo with `Radiant` (`photo-1748598603856`) |
| `Oval` (`shapes.ts`, `D003`, `D012`) | `photo-1750767323886` | Missing local `/images/shapes/shape-oval.webp`; HTTP 500 in sandbox |
| **`Emerald` (`shapes.ts:45`, `D004`, `D015`)** | `photo-1599707367072-cd6ada2bc375` | **MISMATCH:** Uses generic colored gemstone (`PROMO_IMAGES.gemstone`, Colombian green emerald crystal), NOT an emerald-cut diamond; missing `/images/shapes/shape-emerald.webp` |
| `Cushion` (`shapes.ts`, `D005`, `D016`) | `photo-1645201233154` | Missing local `/images/shapes/shape-cushion.webp` |
| `Princess` (`shapes.ts`, `D006`) | `photo-1750767323908` | Missing local `/images/shapes/shape-princess.webp` |
| `Pear` (`shapes.ts`, `D007`, `D017`) | `photo-1750767323956` | Missing local `/images/shapes/shape-pear.webp` |
| **`Radiant` (`shapes.ts:85`, `D009`)** | `shapes.ts` uses `photo-1748598603856`; **`D009` (`data.ts:67`) uses `DIAMOND_IMAGES.emerald` (`photo-1599707367072`)** | **MISMATCH:** `D009` Radiant displays the `Emerald` image; `shapes.ts` duplicates `Round` (`D002`) URL; missing `shape-radiant.webp` |
| `Marquise` (`shapes.ts`, `D008`) | `photo-1750767323968` | Missing local `shape-marquise.webp`; `naturalWidth: 0` offscreen |
| `Asscher` (`shapes.ts`, `D010`) | `photo-1750767323880` | Missing local `shape-asscher.webp`; `naturalWidth: 0` offscreen |
| `Heart` (`shapes.ts`, `D013`) | `photo-1721919850259` | Missing local `shape-heart.webp`; `naturalWidth: 0` offscreen |
| **`POPULAR_STYLES` (`src/lib/home-data.ts:127-136`)** | Cycles `STYLE_IMAGES[idx % 12]` ignoring category/shape | **MISMATCH:** `PS-03` Bracelet → Halo Ring; `PS-04` Diamond Studs → Three-Stone Ring; `PS-08` Pendant → Men's Band; `PS-10` Hoops → Bracelet; `PS-11` Emerald Ring → Necklace; `PS-12` Men's Band → Green Gemstone; `PS-14` Necklace → Pavé Ring |

---

## Part 1 · Ring Design Lab ("Choose your setting") Baseline Audit (`feat/builder-v2`)

**Feature Flag:** `/design-lab?builder=v2` (preserves v1 configurator untouched at `/design-lab`)  
**Color Ratio Extracted (`src/app/globals.css`):** Warm Ivory `--theme-bg: #f7f4ee` & `#ffffff` cards (~65–70%), Deep Emerald `--theme-emerald: #0b2e26` & Charcoal-Ink `#0e1a17` (~28–30%), Champagne Gold accent `--theme-accent: #c9aa6b` & dark accessible text `--theme-accent-text: #73551d` (<= 8%).

### Phase 0 Measured Baseline (`/design-lab` @ `http://localhost:3001`)

| Viewport | FCP | CLS | Overflow X | JS Payload | Total Transfer | Interactive Rotate FPS (SwiftShader) | Console Errors |
|---|---|---|---|---|---|---|---|
| `375px` (Mobile) | `456 ms` | `0.000` | `false` | `451 KB` | `616 KB` | — | `0` |
| `768px` (Tablet) | `168 ms` | `0.000` | `false` | `426 KB` | `23 KB` (cached) | — | `0` |
| `1024px` (Small Desktop) | `188 ms` | `0.000` | `false` | `426 KB` | `31 KB` (cached) | — | `0` |
| `1440px` (Desktop) | `212 ms` | `0.000` | `false` | `426 KB` | `23 KB` (cached) | `24 fps` | `0` |

### Ranked Design Lab Findings (`P0` / `P1` / `P2`)

1. **P0-DL1 · Conflicting / Truncated Metal Controls (`ProductViewer3D.tsx:641-661` vs `DesignLabWorkspace.tsx:528-573`)**
   - **Evidence:** Viewer `"Material"` mode slices `METAL_GRADES.slice(0, 3)` (`Silver`, `10K`, `14K`), omits `18K` & `Platinum`, and conflicts with `DEFAULT_DESIGN_CONFIG` (`18K Yellow`) on initial load (`knownBugChecks.viewerMaterialGrades: ["Silver", "10K", "14K"]`).
   - **Fix:** Remove duplicate Material controls inside Design Lab mode (`hideMaterialControls`), drive all metal/side-diamond/head rules from one unified `BuilderV2State` synced via `?head=...&metal=...&side=...` URL query parameters.

2. **P0-DL2 · "Setting + Diamond $2,257" Displayed Before Diamond Selection (`DesignLabWorkspace.tsx:58, 865-870`)**
   - **Evidence:** `dl-before-375.png` & `dl-before-1440.png` show `Setting Only $1,017` AND `Setting + Diamond $2,257` on Step 1 because `DEFAULT_DESIGN_CONFIG.diamond.stockId` pre-binds `D001`.
   - **Fix:** Keep diamond selection unattached initially in `?builder=v2` (`diamondId: null` until explicitly picked on Step 2), showing `"Setting from $..."` and `"Your diamond is chosen next"` until Step 2 diamond choice.

3. **P0-DL3 · 3D Metals Render Dark-Green/Near-Black, Gem Lacks Specular Sparkle, Halo/Prongs Clipping (`ModularParts3D.tsx`, `ProductViewer3DScene.tsx`)**
   - **Evidence:** `dl-before-1440.png` shows `metalness: 1` prongs reflecting empty black gaps between 4 small `<Lightformer>` panels (rendering dark green `#14503f`/black shadows), unseated halo ring gap, matte white crown, and bottom shank cropped behind the sticky price bar.
   - **Fix:** Wrap `<Environment>` in a bright softbox studio dome so every metallic normal reflects warm specular light; align prongs/halo/gem girdle mathematically in `ModularParts3D.tsx`; calibrate `CAMERA_PRESETS` & canvas sizing cleanly above the sticky bar; disable overlapping floating hotspots during builder focus mode.

4. **P0-DL4 · Overlays Colliding with Model & Chrome on `375px` (`dl-before-375.png`)**
   - **Evidence:** `"Drag to spin · Pinch to zoom"` pill sits directly over the crown, `"HIDDEN HALO · 18K YELLOW"` overlaps the shank, and the bottom sticky price bar slices through the zoom/reset toolbar.
   - **Fix:** Pin compact mobile 3D viewport (`~45vh`) at top under Focus header + step bar, move controls into dedicated non-overlapping frames below the model, and lift bottom toolbar clearance cleanly above the sticky CTA bar with safe-area inset padding.

5. **P1-DL1 · Invalid Options Selectable / Poor Progressive Disclosure**
   - **Evidence:** Platinum & Silver show disabled `Rose`/`Yellow` badges or inconsistent fallback states across separate Head/Band/Side grids; Head/Band/Side options aren't grouped into families, lack price-diff labels (`+$120`), plain-language tooltips, or quick tags (`Most secure`, `Most sparkle`).
   - **Fix:** Build 3-step Focus Flow (`1 Setting`, `2 Diamond`, `3 Review`), slim focus header on `?builder=v2`, 3-section accordion (`Style`, `Metal`, `Side diamonds`), merged metal swatches with live deltas, side-diamond swatches + Lab vs Natural explainer, Reset/Undo history stack, and `?`/`Not sure?` help drawer.

6. **P1-DL2 · Fake Dispatch Urgency Timer & Ctrl/Cmd Wheel Text (`emerald-content.ts:28`, `ProductViewer3D.tsx:613`)**
   - **Evidence:** `dl-baseline.json` confirmed `showsFakeUrgency: true` (`"Order within 4h 20m for dispatch this week"`) and `showsCtrlHint: true` (`"Hold Ctrl/Cmd + wheel to zoom"`).
   - **Fix:** Replace fake timer with genuine business-hours/lead-time `Ships by` calculation and replace Ctrl/Cmd-only hint with accessible click-to-zoom toggle + visible +/- buttons & arrow-key support.

7. **P2-DL1 · SEO JSON-LD, Accessibility Radio Navigation & Analytics Telemetry**
   - **Evidence:** `/design-lab` has `jsonLd: 1` (Organization only, missing Setting `Product`/`Offer` schema & configurator analytics events).
   - **Fix:** Emit `Product` JSON-LD for configured setting, arrow-key radio navigation with text-labeled swatches, `aria-live="polite"` price delta announcements, GST (`3%` India INR) & monthly EMI estimate inside Breakdown drawer, and privacy-respecting telemetry hooks (`trackBuilderEvent`).

---

## Part 2 · Storefront Audit Archive (`audit/production-pass`)

# AUREA Storefront — Full Production Audit (`AUDIT.md`)

**Branch:** `audit/production-pass`  
**Audit Date:** 2026-12-02  
**Stack Detected:** `next@14.2.5` (App Router), `react@18.3.1`, `tailwindcss@3.4.3` (`tailwind.config.ts` + CSS custom properties in `src/app/globals.css`), `three@0.187.0` + `@react-three/fiber@8.18.0` + `@react-three/drei@9.122.0`, `zustand@4.5.2`, `lucide-react@0.378.0`, `typescript@5.4.5`  
**Audit Notes & Environment Constraints:**
- `PROJECT.md` and `.claude/skills/ui-ux-pro-max/` do not exist in this repository; this audit preserves the live AUREA identity (`deep green #0b2e26`, `warm ivory #f7f4ee`, `champagne gold #c9aa6b`, `accessible text gold #73551d`, `Instrument Serif` + `Manrope`).
- Standalone `lighthouse` CLI is not installed locally; baseline quantitative checks were captured via headless Google Chrome CDP across `375px`, `768px`, `1024px`, and `1440px`.

---

## Baseline Metrics Summary (Phase 0 @ `http://localhost:3001`)

| Route | FCP (375px) | FCP (1440px) | CLS | Overflow (All Widths) | Small Touch Targets (<44px) | Canonical / OG / JSON-LD | Console / Network Errors |
|---|---|---|---|---|---|---|---|
| `/` | 224 ms | 180 ms | 0.000 | `false` | 6 (375px) / 20 (768px+) | Missing (`null` / `0`) | `0` |
| `/diamonds` | 200 ms* | 112 ms | 0.000 | `false` | 10 (`RangeSlider` thumbs `16×16`) | Missing (`null` / `0`) | `0` |
| `/product/solitaire-ring` | 92 ms | 144 ms | 0.000 | `false` | 5 (`ProductViewer3D` buttons `36–40px`) | Missing (`null` / `0`) | `0` |
| `/design-lab` | 132 ms | 208 ms | 0.000 | `false` | 5 (`ProductViewer3D` buttons `36–40px`) | Missing (`null` / `0`) | `0` |
| `/checkout` | 156 ms | 96 ms | 0.000 | `false` | 0 | Missing (`null` / `0`) | `0` |

*`/diamonds` 375px `fcpMs` observed in `phase0-baseline/baseline-report.json` lines 570–675 (`fcpMs: 120` at 768px, `124` at 1024px, `112` at 1440px). Note: 60:30:10 section surface ratio measured on `/` at `1440px` is approximately `69% neutral / 31% emerald / ≤10% champagne accent` (`home` ~ `65–72% neutral`, `28–35% emerald`).

### Missing Policy / Trust / SEO Endpoints (404 at Baseline)
All tested trust, legal, and crawl endpoints returned `HTTP 404`:
`/robots.txt`, `/sitemap.xml`, `/faq`, `/privacy`, `/terms`, `/shipping`, `/size-guide`, `/contact`.

---

## Ranked Audit Findings

### P0 — Broken / Blocking Visual & Functional Issues

1. **P0-1 · Shape Carousel Inline-Box Fragmentation & Edge Gradient Artifacts (`/` -> `ShapeDiscovery.tsx`)**
   - **Evidence:** `src/components/home/ShapeDiscovery.tsx:116-148`, visually verified in `home-shape-section-1440.png`. `<Link>` renders as an inline `<a>` without `block` or `flex` display while carrying `p-4 border rounded-card`, causing CSS inline-box splitting that renders stray beige rounded-corner fragments top-left and bottom-left of every tile.
   - **Edge Fade Bug:** `src/components/home/ShapeDiscovery.tsx:201-208` overlays `bg-gradient-to-r from-theme-surface` `<div>` fades above the tiles rather than masking the scroll container via CSS `mask-image`, producing washed grey-to-green gradients directly on the first and last diamond circles.
   - **Spacing Gap:** `gapBelowTilesPx: 101` (`py-section-y` + pattern band gap) leaves dead vertical space above/below the rail.
   - **Fix (Batch 2):** Rebuild `ShapeDiscovery.tsx` as an accessible `flex flex-col` scroll-snap carousel with CSS `mask-image` edge fade on the scroll container, Prev/Next keyboard controls (`≥44px`), visible focus ring, zero inline-fragment artifacts, tight section padding, and real diamond photography inside the emerald circle (keeping `DiamondCutSvg` as `onError` fallback).

2. **P0-2 · Diamond Shape List Mismatch & Dead-End Filter Queries (`/`, `/diamonds`)**
   - **Evidence:** `src/lib/emerald-content.ts:166-177` (`LOOSE_STONE_SHAPES`) defines **10** shapes (`Round, Oval, Emerald, Cushion, Princess, Pear, Radiant, Marquise, Asscher, Heart`), while `src/lib/data.ts:77` (`SHAPES`) defines **12** (`... Kite, Hexagonal`), yet `DIAMONDS` (`src/lib/data.ts:56-75`) has **0** `Kite` or `Hexagonal` stones (`TopFilterBar.tsx` displays `Kite` and `Hexagonal` pills that yield empty results).
   - **Fix (Batch 2):** Export one canonical shared `DIAMOND_SHAPES` single source of truth (`src/lib/shapes.ts`) aligned across carousel, `src/lib/data.ts`, `TopFilterBar.tsx`, and `DesignLab` catalog so every tile links to `/diamonds?shape=<Shape>` and always returns stocked diamonds.

---

### P1 — Visible UX Bugs, Missing Trust Pages, Accessibility & SEO Gaps

3. **P1-1 · Missing Production Storefront Pages & Broken Footer Trust Links (`/faq`, `/size-guide`, `/shipping`, `/privacy`, `/terms`, `/contact`)**
   - **Evidence:** `endpointChecks` in `baseline-report.json:1741-1767` confirmed `404` on `/faq`, `/privacy`, `/terms`, `/shipping`, `/size-guide`, `/contact`. `src/components/layout/Footer.tsx:33-52` & `254-262` routed `Privacy Policy`, `Terms of Use`, `Accessibility`, `Diamond Shape Guide`, `GIA & IGI Grading`, `Insured Shipping & Returns` back to `/#trust-pillars` or `/diamonds`.
   - **Fix (Batch 3):** Build dedicated, token-driven pages for `/faq`, `/size-guide` (with full US 3–13 / mm ring-size chart), `/shipping` (insured delivery, 30-day returns, lifetime warranty & upgrade terms), `/privacy`, `/terms`, and `/contact` (concierge form + SVG WhatsApp / email details), plus GST/Hallmark/business transparency notice in `Footer.tsx`, and re-point footer & nav links cleanly.

4. **P1-2 · Sub-44px Interactive Touch Targets Across Home, Filter Sliders & 3D Viewer**
   - **Evidence:** `baseline-report.json` measured:
     - `PopularStylesSection.tsx:149-165`: Metal finish buttons measure `26×26px` (`p-1.5` around `14px`).
     - `BrandMissionSection.tsx`: Pillar carousel dot buttons measure `28×8px` and `8×8px`.
     - `src/components/ui/RangeSlider.tsx:86-99`: Slider thumbs are `16×16px` (`w-4 h-4`).
     - `src/components/product-viewer-3d/ProductViewer3D.tsx`: Toolbar icon buttons measure `36×36px` (`zoom`, `reset`) and `40×40px` (`screenshot`, `fullscreen`).
   - **Fix (Batch 1):** Expand clickable hit areas cleanly (`min-h-[44px] min-w-[44px]`) using padded transparent/invisible outer buttons around compact visual dots/thumbs/icons.

5. **P1-3 · Missing SEO Metadata, Canonical URLs, Open Graph, JSON-LD, `sitemap.xml` & `robots.txt`**
   - **Evidence:** `baseline-report.json` recorded `canonical: null`, `ogTitle: null`, `jsonLd: 0` on every route, and `404` on `/robots.txt` and `/sitemap.xml`.
   - **Fix (Batch 1/3):** Add `metadataBase`, `openGraph`, `twitter`, `alternates.canonical` in `src/app/layout.tsx` and route metadata; add JSON-LD (`Organization` globally, `Product`/`Offer`/`BreadcrumbList` on `/product/[slug]`); create `src/app/robots.ts` and `src/app/sitemap.ts`.

6. **P1-4 · Emojis in UI Trust Chips (`DiamondModal.tsx`, `TopFilterBar.tsx`) & Raw `<img>` Tags (`no-img-element`)**
   - **Evidence:** `src/components/diamonds/DiamondModal.tsx:43` renders `"📜 Certified", "🔒 Secure Payment", "🚚 Free Shipping", "↩️ 30-Day Returns"` as raw emojis and line `23` uses raw `<img>`. `src/components/diamonds/DiamondCard.tsx:41`, `DiamondGrid.tsx:87,135`, `DesignLab.tsx`, `RingPreview.tsx`, `LoaderOverlay.tsx` also emit `@next/next/no-img-element` warnings during build. `src/lib/data.ts:78` contains `"💧"` emoji in `SHAPE_ICONS`.
   - **Fix (Batch 4):** Replace all raw emojis with `lucide-react` SVG icons (`ShieldCheck`, `Lock`, `Truck`, `RotateCcw`) and convert `<img>` elements to optimized `next/image` with `sizes` and `loading="lazy"`.

7. **P1-5 · Product Page Missing Rich Conversion Details (Price Breakdown, Certificate Verification Card, Delivery Estimate, Sticky Mobile CTA)**
   - **Evidence:** `src/app/(root)/product/[slug]/Product360DemoClient.tsx` shows the 3D viewer and 3 info cards without ring+stone price breakdown, NRI/EMI indicator, expandable GIA/IGI certificate details, estimated insured dispatch date, or sticky mobile CTA.
   - **Fix (Batch 3):** Enrich `Product360DemoClient.tsx` with transparent Setting + Stone price breakdown (in user's selected currency including `INR`), interactive GIA/IGI certificate dossier summary, insured dispatch window, breadcrumb navigation, and mobile sticky CTA bar.

8. **P1-6 · Missing Security Headers (`Content-Security-Policy` & `Strict-Transport-Security`)**
   - **Evidence:** `securityHeaders` in `baseline-report.json:1768-1774` reported `content-security-policy: null`, `strict-transport-security: null`.
   - **Fix (Batch 1):** Add balanced `Content-Security-Policy` and `Strict-Transport-Security` headers in `next.config.mjs` compatible with Next.js inline scripts/styles, `images.unsplash.com`, `data:` SVGs, and WebGL blob/worker contexts.

---

### P2 — Polish, Scroll Motion, Image Governance & Performance

9. **P2-1 · Centralized Image Manifest & Attribution (`IMAGE_CREDITS.md`)**
   - **Evidence:** External Unsplash URLs are duplicated directly across `src/lib/data.ts`, `src/lib/home-data.ts`, `src/lib/emerald-content.ts`, and `RingConfiguratorTeaser.tsx`. `baseline-report.json` flagged lazy offscreen images not yet loaded when checked at `y = 0`, and no `IMAGE_CREDITS.md` or client photo intake guide existed.
   - **Fix (Batch 4):** Extract stock image constants to a typed registry, use local `/images/shapes/shape-<slug>.webp` ready slots with graceful diamond photo fallback, generate `IMAGE_CREDITS.md` with Unsplash attribution, license notes, and exact dimensions/filenames for client photography replacements.

10. **P2-2 · CSS Scroll-Driven Reveal (`animation-timeline: view()`) + Checkout Currency & Breadcrumbs**
    - **Evidence:** Below-fold reveal relies solely on JS `IntersectionObserver` (`useRevealOnScroll.ts`). Subpages lack unified breadcrumbs (`Home / ...`).
    - **Fix (Batch 5):** Add progressive-enhancement `@supports (animation-timeline: view())` `.scroll-reveal-css` class in `src/app/globals.css` with `@media (prefers-reduced-motion: reduce)` fallback; add clean breadcrumbs component across `/diamonds`, `/product/[slug]`, `/design-lab`, `/checkout`, and policy/info pages.

---

## Summary Before Phase 2 Execution
- **P0 fixes:** Rebuild `ShapeDiscovery.tsx` carousel (eliminate inline `<a>` box fragmentation, CSS `mask-image` edge fade, tight spacing, real shape imagery) + unify `DIAMOND_SHAPES` single source of truth across Home, `/diamonds`, Filters, and Design Lab.
- **P1 fixes:** Create `/faq`, `/size-guide`, `/shipping`, `/privacy`, `/terms`, `/contact`, `robots.ts`, `sitemap.ts`; fix all `<44px` hit targets; add canonical/OG/JSON-LD SEO; replace UI emojis with SVGs; enrich `/product/[slug]` & `Footer.tsx`; add CSP/HSTS headers.
- **P2 fixes:** Convert `<img>` -> `next/image`, author `IMAGE_CREDITS.md`, add CSS scroll-driven `animation-timeline: view()` & subpage breadcrumbs.
