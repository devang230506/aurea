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
