# Assets needed for ring viewer V2 and On Hand

No licensed hand photography, authored ring models, or studio HDRI was present in the repository when this work began. The preview uses only local procedural geometry and an explicitly labeled vector hand illustration; do not present that illustration as product photography.

## Hand photography and release

- Supply 7 top-down photographs, one each for tone stops 1–7, at least 1200 × 1600 px in AVIF or WebP. Use the same released model, pose, crop, lighting, and camera geometry for every tone. Show the ring finger clearly with no jewelry covering its proximal segment.
- Include a signed model release permitting AUREA to use, transform, and distribute the images in this try-on feature; include the photographer/agency licence and attribution requirements.
- The current vector anchor is normalized to the ring-finger proximal segment. Verify and replace it with `{ x, y, rotation, fingerWidthRatio }` measured in the final photo set. The geometry must align across all seven photos.
- Alternatively, supply one licensed image and approve deterministic canvas tone mapping for the other six stops. Do not use a scraped or hot-linked hand image.

## Authored ring models (optional quality upgrade)

- Commission one seated, watertight GLB head assembly for each supported head style: Standard Prongs, 6 Prongs, Claw Prongs, 6 Claw Prongs, Halo, Hidden Halo, Prongs with Diamonds, Bezel, and Tulip.
- Each assembly must include gallery rail, under-gallery, correctly tapered/gripping prongs or bezel, and a center-stone seat. Use a shared mm origin and the current anchor/stone footprint contract. Supply Draco or Meshopt compression and PBR material slots with no baked metal color, so selected head metals remain live.
- Commission a neutral 1–2k studio HDRI or equivalent prefiltered environment texture with clear softbox reflections. Provide its licence and color-space / exposure metadata.
- Keep mobile assets within the project’s performance budget; provide a low-poly/LOD variant if the authored assemblies exceed it.

## Hand landmark automation (optional)

- No MediaPipe hand-landmarker package or model is installed. If automatic alignment is approved, provide an internally hosted, licensed model/WASM bundle and a package-weight budget. It must load only after “Your hand” is opened; manual drag, pinch, rotation, and reset remain available as fallback.
