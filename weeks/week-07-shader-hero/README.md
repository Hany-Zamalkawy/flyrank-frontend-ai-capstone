# Week 7 — Custom Fragment Shader Hero (BookShelf Landing Hero)

- **Status:** ✅ Completed (integrated directly as the fullscreen hero on `/`)

## Deliverables
- **GLSL Shader Source (fully commented):** [`src/shaders/auroraHero.glsl.ts`](../../src/shaders/auroraHero.glsl.ts)
- **WebGL Hero Component:** [`src/components/hero/ShaderHero.tsx`](../../src/components/hero/ShaderHero.tsx)
- **Homepage Integration (`/`):** [`src/app/page.tsx`](../../src/app/page.tsx)
- **Unit Test:** [`src/shaders/auroraHero.test.ts`](../../src/shaders/auroraHero.test.ts)

## How Each Section of the Fragment Shader Works
1. **Normalized UV + Aspect Correction:** Converts `gl_FragCoord.xy / u_resolution.xy` into centered coordinates scaled by viewport aspect ratio so waves stay balanced on `375px` phones and wide desktops.
2. **Mouse Warping (`u_mouse`):** Computes exponential falloff around the smoothly lerped pointer position so aurora ribbons lean gently toward the cursor/touch without snapping.
3. **Domain-Warped Flow Field (`u_time`):** Layers `sin`/`cos` ribbons modulated by smooth value noise so motion feels organic and unhurried.
4. **Palette Mapping:** Blends deep midnight navy (`#0a0e25`) with indigo (`#4a3cd9`), cyan-teal (`#11859e`), and plum (`#6b2785`) accents — keeping white hero typography well above WCAG AA/AAA contrast.
5. **Readability Scrim & Vignette:** Softly darkens the left edge behind the headline and corners for crisp legibility.
6. **Film Grain Pass:** Adds tiny pseudo-random noise (`±0.016`) to eliminate 8-bit gradient banding.

## Reduced-Motion & Performance Fallback (One-Liner)
Uses raw WebGL1 (zero Three.js overhead on `/`) with `devicePixelRatio` capped at `1.5`, automatically pauses the `requestAnimationFrame` loop on hidden tabs (`visibilitychange`), and falls back to an identical-palette static CSS gradient whenever `prefers-reduced-motion: reduce` is enabled or WebGL is unavailable.
