# AUREA Design Lab — Modular 3D GLB Asset Kit Specification

## 1. Scene Units, Compression & Performance Budgets
- **Units:** `1 Blender/glTF unit = 10 mm` (or `1 mm` with `0.1` root scale). All exports must share identical origin alignment.
- **Compression:** Draco (`meshopt` optional) + KTX2 (Basis Universal) textures.
- **Local Decoders:** Host decoders at `public/draco/` and `public/basis/` (never external CDNs).
- **Budgets:**
  - Total initial ring payload (1 band + 1 head + 1 gem): **< 3 MB** (target **< 900 KB**).
  - Single GLB part compressed: **< 300 KB**.
  - Poly counts:
    - Gem: **300 – 900 tris** (crisp flat-shaded pavilion/crown facets).
    - Head: **1,500 – 4,500 tris**.
    - Band: **2,500 – 6,000 tris** (pavé stones instanced via `InstancedMesh`, **not** baked into band geometry).

---

## 2. Anchor Nodes & glTF Extras
Every GLB **must** include exact named empty/transform nodes:

- **Gems (`public/models/design-lab/gems/<shape>.glb`)**
  - Root normalized to `1.0 unit` width (`X`), centered on the girdle plane (`Y = 0`).
  - `gem_girdle_center` at `(0, 0, 0)`.
- **Heads (`public/models/design-lab/heads/<head-slug>.glb`)**
  - `head_seat` at `(0, 0, 0)` (snaps onto `band_top`).
  - `gem_anchor` at the seat height where the gem girdle sits.
  - Optional `extras.sideStoneAnchors`: `Array<[x, y, z, nx, ny, nz, scale]>` for Halo / Hidden Halo / Diamond Prongs.
- **Bands (`public/models/design-lab/bands/<band-slug>-<width>mm.glb`)**
  - `band_root` at `(0, 0, 0)` (center of ring circle, finger axis along `Z`).
  - `band_top` at `(0, outerTopY, 0)` (snaps `head_seat`).
  - **Morph Target (`ring_size`)**: Basis = US Size 6 (`16.42 mm` inner diameter); Morph target = US Size 13 (`22.11 mm` inner diameter) scaling radially while keeping `band_top` flat seat invariant.
  - **glTF Extras (`extras.paveCurve`)**: Control points `Array<[x, y, z]>` along the top surface of the shank for `InstancedMesh` pavé placement.

---

## 3. Required Asset Inventory (38 Parts Total)

### A. 10 Gem Shapes (`gems/*.glb`)
`round`, `oval`, `cushion`, `princess`, `emerald`, `pear`, `radiant`, `marquise`, `heart`, `asscher`

### B. 9 Head Styles (`heads/*.glb`)
`standard-prongs`, `6-prongs`, `claw-prongs`, `6-claw-prongs`, `halo`, `hidden-halo`, `prongs-with-diamonds`, `bezel`, `tulip`

### C. 19 Band Styles (`bands/*.glb`)
`solitaire`, `halfway-pave`, `pave-eternity`, `3-way-pave`, `butterfly-wing`, `crossover-pave`, `half-crossover-pave`, `marquise-floral`, `harmony`, `round-cluster`, `split`, `euro-shank`, `full-channel-pave`, `half-channel-pave`, `marquise-round-accent`, `twisted-row-pave`, `floral-radiance`, `twisted`, `twisted-pave`
