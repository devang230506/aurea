# AUREA Storefront Production Audit Changelog (`CHANGELOG.md`)

**Branch:** `audit/production-pass`

## Batches & Commits

### 1. Baseline & Audit (`chore: baseline snapshot prior to audit/production-pass`, `docs: add Phase 1 full production audit report`)
- Captured Phase 0 screenshots (`375px`, `768px`, `1024px`, `1440px`) and Chrome CDP metrics across `/`, `/diamonds`, `/product/solitaire-ring`, `/design-lab`, `/checkout`, and Cart drawer.
- Identified root causes and documented ranked P0/P1/P2 findings in [`AUDIT.md`](file:///Users/user/Desktop/code/aurea/AUDIT.md).

### 2. SEO, Security & 44px Touch Targets (`fix(seo,security,a11y): add canonical/OG/JSON-LD/sitemap/CSP and expand touch targets to 44px`)
- Added `metadataBase`, canonical URLs, Open Graph, Twitter cards, and `Organization` JSON-LD in [`src/app/layout.tsx`](file:///Users/user/Desktop/code/aurea/src/app/layout.tsx).
- Added [`src/app/robots.ts`](file:///Users/user/Desktop/code/aurea/src/app/robots.ts) and [`src/app/sitemap.ts`](file:///Users/user/Desktop/code/aurea/src/app/sitemap.ts).
- Added `Strict-Transport-Security` and `Content-Security-Policy` headers in [`next.config.mjs`](file:///Users/user/Desktop/code/aurea/next.config.mjs).
- Expanded interactive hit targets (`>= 44×44px`) in [`RangeSlider.tsx`](file:///Users/user/Desktop/code/aurea/src/components/ui/RangeSlider.tsx), [`PopularStylesSection.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/PopularStylesSection.tsx), [`BrandMissionSection.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/BrandMissionSection.tsx), and [`ProductViewer3D.tsx`](file:///Users/user/Desktop/code/aurea/src/components/product-viewer-3d/ProductViewer3D.tsx).

### 3. P0 Shape Carousel Rebuild & Unified Shape Source (`fix(home,diamonds): rebuild shape carousel without CSS fragmentation and unify canonical shape list`)
- Created [`src/lib/shapes.ts`](file:///Users/user/Desktop/code/aurea/src/lib/shapes.ts) (`DIAMOND_SHAPES`) as the single source of truth shared across [`src/lib/emerald-content.ts`](file:///Users/user/Desktop/code/aurea/src/lib/emerald-content.ts), [`src/lib/data.ts`](file:///Users/user/Desktop/code/aurea/src/lib/data.ts), [`TopFilterBar.tsx`](file:///Users/user/Desktop/code/aurea/src/components/diamonds/TopFilterBar.tsx), and `ShapeDiscovery.tsx`, removing empty-inventory `Kite` and `Hexagonal` filter items.
- Rebuilt [`ShapeDiscovery.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/ShapeDiscovery.tsx) with block `flex-col` `<Link>` cards (fixing inline-box corner fragment artifacts), CSS `mask-image` fade on the scroll container (`shape-scroll-mask` in `globals.css`), diamond photography inside circular emerald crops with SVG fallback on error, keyboard arrow + Prev/Next controls, and tight vertical spacing.

### 4. Missing Store Pages, Product Dossier & Breadcrumbs (`feat(pages,pdp): add missing trust/info pages, breadcrumbs, PDP price/cert dossier, and footer compliance links`)
- Created [`Breadcrumbs.tsx`](file:///Users/user/Desktop/code/aurea/src/components/ui/Breadcrumbs.tsx) and wired it into `/diamonds`, `/product/[slug]`, `/design-lab`, `/checkout`, and all new info pages.
- Created `/faq`, `/size-guide` (US 4–12 / India / mm ring-size chart), `/shipping`, `/contact` (validated concierge form + WhatsApp desk), `/privacy`, and `/terms`.
- Upgraded [`src/app/(root)/product/[slug]/page.tsx`](file:///Users/user/Desktop/code/aurea/src/app/(root)/product/[slug]/page.tsx) & [`Product360DemoClient.tsx`](file:///Users/user/Desktop/code/aurea/src/app/(root)/product/[slug]/Product360DemoClient.tsx) with dynamic SEO metadata, `Product` + `Offer` + `BreadcrumbList` JSON-LD, setting + stone price breakdown in user-selected currency (including `INR` / EMI indicator), expandable GIA/IGI report dossier, insured shipping estimate, trust badges, and mobile sticky CTA.
- Updated [`Footer.tsx`](file:///Users/user/Desktop/code/aurea/src/components/layout/Footer.tsx) links and BIS Hallmark / certification footer compliance notice.

### 5. Imagery, SVGs & Motion (`fix(images,ui): replace raw img and emojis with next/image and SVGs and document IMAGE_CREDITS.md`, `perf(motion): add CSS scroll-driven view timeline reveal and finalize CHANGELOG.md`)
- Replaced remaining active raw `<img>` elements with `next/image` (`DiamondCard.tsx`, `DiamondGrid.tsx`, `DiamondModal.tsx`, `LoaderOverlay.tsx`), removed blur badge on `DiamondCard.tsx`, and replaced raw emojis with `lucide-react` SVGs.
- Documented image licenses and client photo intake paths in [`IMAGE_CREDITS.md`](file:///Users/user/Desktop/code/aurea/IMAGE_CREDITS.md).
- Added `@supports (animation-timeline: view())` `.scroll-reveal-css` progressive enhancement in [`globals.css`](file:///Users/user/Desktop/code/aurea/src/app/globals.css) and [`Reveal.tsx`](file:///Users/user/Desktop/code/aurea/src/components/motion/Reveal.tsx).

---

## Ring Builder v2 Upgrade (`feat/builder-v2`, behind `?builder=v2`)

### 6. Baseline Audit & Single Source of Truth (`docs(audit)`, `feat(builder-v2)`)
- Documented Phase 0 Ring Design Lab baseline findings (`P0-DL1`..`P2-DL1`, viewports `375/768/1024/1440px`) in [`AUDIT.md`](file:///Users/user/Desktop/code/aurea/AUDIT.md).
- Created [`src/lib/design-lab/builder-v2.ts`](file:///Users/user/Desktop/code/aurea/src/lib/design-lab/builder-v2.ts) with valid-only `UNIFIED_METAL_OPTIONS` (preventing invalid Platinum/Silver finish combinations), grouped `HEAD_FAMILIES` & `HEAD_OPTIONS`, `SIDE_COLOR_SWATCHES`, URL query encode/decode (`?builder=v2&head=...&metal=...&side=...`), pure pre/post-diamond pricing (`Setting from` + INR 3% GST + EMI + honest `Ships by`), `computeOptionDeltaUsd`, and `trackBuilderEvent`.
- Added unit tests in [`tests/builder-v2.test.mjs`](file:///Users/user/Desktop/code/aurea/tests/builder-v2.test.mjs).

### 7. Studio 3D Lighting, PBR Materials & Prompt Hygiene (`fix(design-lab,3d)`)
- Added warm-white studio softbox dome inside [`ProductViewer3DScene.tsx`](file:///Users/user/Desktop/code/aurea/src/components/product-viewer-3d/ProductViewer3DScene.tsx) and fixed Step 2/3 camera framing presets.
- Upgraded diamond faceting, prong sphere tips, halo radial struts, and fixed `torusGeometry` XY->XZ halo scale matrix in [`ModularParts3D.tsx`](file:///Users/user/Desktop/code/aurea/src/components/design-lab/ModularParts3D.tsx).
- Replaced fake urgency timer copy in [`emerald-content.ts`](file:///Users/user/Desktop/code/aurea/src/lib/emerald-content.ts) and updated interaction hints in [`ProductViewer3D.tsx`](file:///Users/user/Desktop/code/aurea/src/components/product-viewer-3d/ProductViewer3D.tsx).

### 8. Guided Builder v2 Workspace & Focus Header (`feat(builder-v2)`)
- Added slim Focus Studio mode to [`Header.tsx`](file:///Users/user/Desktop/code/aurea/src/components/layout/Header.tsx) on `/design-lab?builder=v2`.
- Upgraded [`SelectionBreakdownDrawer.tsx`](file:///Users/user/Desktop/code/aurea/src/components/design-lab/SelectionBreakdownDrawer.tsx) with currency formatting, INR 3% GST, EMI, and per-row `Edit` jump links.
- Built [`BuilderV2HelpDrawer.tsx`](file:///Users/user/Desktop/code/aurea/src/components/design-lab/BuilderV2HelpDrawer.tsx) and [`DesignLabV2Workspace.tsx`](file:///Users/user/Desktop/code/aurea/src/components/design-lab/DesignLabV2Workspace.tsx) behind `?builder=v2` in [`src/app/(root)/design-lab/page.tsx`](file:///Users/user/Desktop/code/aurea/src/app/(root)/design-lab/page.tsx) (legacy builder preserved untouched).

---

## Homepage Sections & Permanent Image Resolution (`fix/homepage-sections-images`)

## Requested UI and routing work (2026-12-03)

### Task 1 — Category and style cards
- Added a shared typed `CardTile` with one documented shape per variant, consistent sizing, solid label panels, accessible states, fluid type, and local image delivery.
- Mapped each card to a unique image record. Existing suitable subject photography was unavailable, so cards use the local neutral AUREA studio placeholder; `MISSING_IMAGES.md` lists each required 1200×1500 replacement.
- Decision: retained the existing brand colors and font families; the card shape distinction is intentional by component type (category arch, style rounded rectangle).

### Task 2 — Reviews and press
- Moved social proof into typed data and gated production output on verified records with source URLs. Existing review and press copy is marked as sample content in `CONTENT_TO_VERIFY.md`; the unsubstantiated savings claim is explicitly flagged.
- Added readable review styling, accessible ratings, reduced-motion-aware press scrolling, and one AUREA brand config for the logo and footer.
- Decision: display no press quotes/logos until their source URL is supplied.

### Task 3 — Navbar grouping
- Replaced separate engagement and wedding top-level links with the ordered seven-item nav and a generic Rings mega-menu. Added mobile accordion behavior, keyboard controls, focus handling, backdrop, and hover intent.
- Decision: existing `/design-lab` and `/diamonds` routes remain the targets while old routes stay available.

### Task 4 — Missing routes
- Added a branded noindex 404, product slug allow-list fallback, and a crawler that writes the 57-route status report to `ROUTES.md`.
- Decision: existing product data supports real product pages; unavailable category/content destinations continue to use existing routes instead of fabricated pages.

### Task 5 — Safeguards and verification
- Added responsive Playwright assertions and snapshots, unknown-param checks, and a fixture compiler so existing unit tests run from a clean checkout.
- Verified production build, unit tests (20/20), Playwright (4/4), route crawl (57 internal routes, all 200), lint, TypeScript, image QA, and `git diff --check`.
- Decision: left five pre-existing raw `<img>` lint warnings in the design lab untouched because they are outside this scope.

### 9. Phase 0 Diagnosis (`a12fd8f` · `docs(audit): document Phase 0 homepage empty sections and image resolution root causes`)
- Documented Chrome CDP baseline across `375/768/1024/1440px` + JS-disabled view and exact root causes in [`AUDIT.md`](file:///Users/user/Desktop/code/aurea/AUDIT.md):
  - `CategoryPhotoGrid` (`01`) and `GiftingSection` (`05`) trapped at `opacity: 0` due to `Reveal` `diamond-mask` `0×0` clip-path blocking Chromium `IntersectionObserver`, plus blocking `BrandedLoader` overlay without JS.
  - Missing `/public/images/shapes/shape-*.webp` files causing `ShapeDiscovery` fallback SVGs + offline `/_next/image` 500s; `Emerald` cut using a green gemstone photo; `D009` Radiant mapped to `Emerald`; `POPULAR_STYLES` cycling mismatched category photos.

### 10. Phase 1 Sections, Registry & Continuous Numbering (`1dcf208` · `fix(sections): add typed section registry, continuous numbering, ErrorBoundary, and visible-by-default reveals`)
- Created [`src/lib/homepage-sections.ts`](file:///Users/user/Desktop/code/aurea/src/lib/homepage-sections.ts) (`HOMEPAGE_SECTION_REGISTRY`, `resolveHomepageSections`, `CURATED_SILHOUETTES_FALLBACK`, `MILESTONE_OCCASIONS_FALLBACK`) and [`HomepageSectionBoundary.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/HomepageSectionBoundary.tsx) with loading skeletons and fallback exclusion rules.
- Removed blocking SSR `BrandedLoader` curtain, removed initial `opacity-0` / `0×0` clip-path trapping in [`Reveal.tsx`](file:///Users/user/Desktop/code/aurea/src/components/motion/Reveal.tsx) & [`globals.css`](file:///Users/user/Desktop/code/aurea/src/app/globals.css) (making CSS view-timeline motion optional and disabled for `prefers-reduced-motion`).
- Wired `?category=`, `?occasion=`, and `?priceMax=` filters in [`DiamondsClient.tsx`](file:///Users/user/Desktop/code/aurea/src/app/(root)/diamonds/DiamondsClient.tsx) and aligned all category & milestone CTAs to return real inventory.

### 11. Phase 2 Unified Shapes, Local WebP Cut Plates & `getImage(item)` (`bc331f4` · `fix(images): unify shape registry, local WebP shape assets, getImage(item), and /dev/image-check`)
- Added [`scripts/generate-shape-webp.mjs`](file:///Users/user/Desktop/code/aurea/scripts/generate-shape-webp.mjs) and generated all 10 `400×400` local studio WebP cut plates (`/public/images/shapes/shape-*.webp`) + `/public/images/placeholders/aurea-studio-placeholder.webp`.
- Built [`src/lib/images.ts`](file:///Users/user/Desktop/code/aurea/src/lib/images.ts) (`getImage`, `canPublishAdminProduct`, `normalizeSupplierProduct`, `isEligibleForHomepage`) and updated [`src/lib/shapes.ts`](file:///Users/user/Desktop/code/aurea/src/lib/shapes.ts), [`src/lib/data.ts`](file:///Users/user/Desktop/code/aurea/src/lib/data.ts), [`src/lib/home-data.ts`](file:///Users/user/Desktop/code/aurea/src/lib/home-data.ts), [`ShapeDiscovery.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/ShapeDiscovery.tsx), [`CategoryPhotoGrid.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/CategoryPhotoGrid.tsx), [`GiftingSection.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/GiftingSection.tsx), [`PopularStylesSection.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/PopularStylesSection.tsx), and [`DiamondCard.tsx`](file:///Users/user/Desktop/code/aurea/src/components/diamonds/DiamondCard.tsx).
- Added dev-only audit page [`src/app/dev/image-check/page.tsx`](file:///Users/user/Desktop/code/aurea/src/app/dev/image-check/page.tsx) and unit tests in [`tests/images-and-sections.test.mjs`](file:///Users/user/Desktop/code/aurea/tests/images-and-sections.test.mjs).

### 12. Phase 3 Minor Homepage Defects (`00d0c9e` · `fix(homepage): enforce below-fold lazy loading, 44px touch targets, keyboard hero spin, showroom CTAs, and mobile scroll padding`)
- Enforced `loading="lazy"` below the fold, 44px `OfferBanner` copy button, accessible keyboard `Enter`/`Space` hero spin in [`HeroDiamond3D.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/HeroDiamond3D.tsx), real showroom consultation CTAs (`/contact`), and non-clipping mobile shape rail padding.

### 13. Phase 4 Safeguards (`63987ab` · `chore(safeguards): add build-time image/shape gate, Playwright E2E suite, snapshots config, and CI workflow`)
- Upgraded [`scripts/qa-images.mjs`](file:///Users/user/Desktop/code/aurea/scripts/qa-images.mjs) as a pre-build gate inside `npm run build`.
- Added [`playwright.config.ts`](file:///Users/user/Desktop/code/aurea/playwright.config.ts), [`tests/e2e/homepage.spec.ts`](file:///Users/user/Desktop/code/aurea/tests/e2e/homepage.spec.ts), [`lighthouserc.json`](file:///Users/user/Desktop/code/aurea/lighthouserc.json), and [`.github/workflows/ci.yml`](file:///Users/user/Desktop/code/aurea/.github/workflows/ci.yml).

### 14. Phase 5 Hydration Alignment, Verification & Asset Attribution (`fix(verify): align inline Reveal span hydration, eagerly decode shape carousel tiles, commit snapshots, and update IMAGE_CREDITS.md & CHANGELOG.md`)
- Rendered inline `<span>` in [`Reveal.tsx`](file:///Users/user/Desktop/code/aurea/src/components/motion/Reveal.tsx) for `word-blur`/`char-stagger` (fixing React `#418`/`#422` `<p><div>` hydration warning), enabled eager decoding for horizontal [`ShapeDiscovery.tsx`](file:///Users/user/Desktop/code/aurea/src/components/home/ShapeDiscovery.tsx) tiles, committed `375/768/1440px` Playwright homepage snapshots, and finalized [`IMAGE_CREDITS.md`](file:///Users/user/Desktop/code/aurea/IMAGE_CREDITS.md).

## Ring Viewer Experiments

### Step A — V2 ring viewer (`feat(viewer): add opt-in physically based ring viewer and snapshots`)
- Added `?viewer=v2` / `NEXT_PUBLIC_RING_VIEWER_V2=true` gating. The default viewer continues through the existing renderer/material path. The initial flag is captured in the ring builder before its existing URL synchronization runs.
- Added an approximate typed carat/mm table for all supported shapes, a D-profile comfort-fit band generated from mm dimensions, cut-specific faceting, short configuration tweens, selected-metal PBR treatment for the head and separately selected band, ACES/sRGB output, and a token-based contrast stage.
- Added a transparent, fixed-view snapshot API backed by a bounded offscreen RGBA render target and state restoration.
- Added fixed-camera visual baselines for 9 head styles × 5 metal grades plus Emerald, Oval, Pear, and Cushion centers. No authored GLBs or licensed HDRI were available; procedural models and a generated softbox environment remain the fallback pending commissioning.
- Verification: production build, type check, lint (only existing design-lab `<img>` warnings), unit tests (23/23), and visual baseline generation (50/50 cases).
- Known limit: the current band width selector permits 2–5 mm; this step preserves those existing options and their rules, even though the target dimensions call for 1.8–2.5 mm. Photoreal quality, mobile FPS, transfer size, and 20-change memory profiling still require device/asset validation.

### Step B — On Hand try-on (`feat(tryon): add opt-in local canvas hand preview`)
- Added `?tryon=1` / `NEXT_PUBLIC_RING_TRYON=true` gating and a lazy `3D | On hand` tab adapter. The viewer's public props and existing methods remain available; the additive `getSnapshot` method returns a transparent PNG from the same scene when either experiment is enabled.
- Added local-only camera/upload processing, EXIF-aware decode and 1600px downscaling, manual drag/pinch/rotation placement, ring-size/brightness controls, tone slider, fullscreen, save/share, privacy copy, and no-image-data custom analytics events.
- Added `ASSETS_NEEDED.md` with the released photo set, anchor, GLB assemblies, HDRI, and optional landmark-model requirements. The current model-hand view is a clearly labeled vector illustration because licensed photography is not present.
- Decision: keep try-on entirely client-side with no image logging or storage; do not add a MediaPipe dependency or invent a hand photograph. Automatic detection stays out until a licensed, internally hosted model is available.
- Verification: `npx tsc --noEmit`, `npm run test:unit` (23/23), `npm run lint`, `npm run build`, and `git diff --check` passed. The targeted Playwright test is included but could not run here: configured Chrome aborts during launch, and bundled Chromium is not installed. The earlier V2 visual baseline suite generated 50 cases; it was not rerun after the try-on wrapper changes.
- Known limits: actual hand photo compositing, auto-landmarks, cross-browser camera permissions, mobile performance, LCP/CLS, and save/share behavior on physical devices need validation with supplied assets and target devices.

### Viewer and try-on interaction fixes (`fix(viewer): prevent stuck fullscreen and correct on-hand placement`)
- Root cause from the supplied preview: fullscreen state was changed inside a React state updater while calling the browser fullscreen API. If the request was denied, CSS fixed positioning remained active and made the viewer look like a full-page unstyled panel. Fullscreen now changes only after the browser API resolves; rejection restores the inline layout.
- Corrected pointer-to-canvas coordinate mapping and drag deltas, moved drag analytics to gesture completion, and added keyboard movement/scale/rotation controls. The ring snapshot now requests the top view; the selection marker is UI-only and is not burned into saved images.
- Made try-on canvas redraws discard stale asynchronous image work and stabilized the snapshot callback so config/view rerenders do not repeatedly restart the snapshot retry loop.
- Replaced the arbitrary Tailwind gradient string with an explicit viewer-scoped stylesheet using existing theme tokens.
- Added unit coverage for coordinate mapping, drag/pinch transforms, and top-view requests, plus an E2E regression for denied fullscreen. Verification: type check, unit tests (26/26), lint, build, and diff check passed. Browser E2E remains unavailable in this environment because Chromium launch permissions are unavailable.
