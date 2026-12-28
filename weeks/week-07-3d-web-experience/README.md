# Week 7 — FE-AA2: Your First 3D Experience on the Web

- **Phase:** Build+
- **Workload:** 3h
- **Status:** ✅ Completed

## What I Built
An **Interactive 3D Book Configurator** integrated into **BookShelf** at **`/3d`** using raw **Three.js** with zero external `.glb` downloads:
- Procedural hardcover book geometry (front/back covers, spine, cream page block with inner title page, and ribbon bookmark).
- Dynamic `CanvasTexture` cover art updated live as users switch editions (`Clean Code`, `Design Systems`, `AI Engineering`).
- Studio three-point lighting + soft ground shadow catcher + `OrbitControls` (mouse drag, scroll zoom, mobile touch pinch/orbit).
- **Custom Configurator Panel** (edition cover, 5 color swatches, 3 material finishes adjusting `roughness`/`metalness`, animated **Open/Close Book Cover** hinge, `Auto-rotate`, `Wireframe`, `Reset View`, and manual **Static View** toggle).

## Deliverables
- **Live Route (`/3d`):** [`src/app/3d/page.tsx`](../../src/app/3d/page.tsx)
- **Lazy Wrapper + Configurator:** [`src/components/three/BookViewerExperience.tsx`](../../src/components/three/BookViewerExperience.tsx)
- **Three.js Scene:** [`src/components/three/BookScene3D.tsx`](../../src/components/three/BookScene3D.tsx)
- **Typed Presets & Tests:** [`src/components/three/book-config.ts`](../../src/components/three/book-config.ts), [`src/components/three/book-config.test.ts`](../../src/components/three/book-config.test.ts)

## FE-10 Performance & Accessibility Note
- **0 KB external 3D model payload** — procedural geometry + lightweight 512×768 `CanvasTexture` instead of downloading multi-megabyte `.glb` files.
- **Lazy-loaded via `next/dynamic({ ssr: false })`** — `three` is isolated exclusively to the `/3d` chunk and never inflates shared First Load JS (`103 kB`) on `/`, `/chat`, or `/books`.
- **Mobile thermal safety:** DPR capped at `Math.min(window.devicePixelRatio, 2)`, `ResizeObserver` sizing, `touch-action: none` on the canvas, and full geometry/material/texture/renderer `dispose()` on unmount.
- **Accessibility & fallback:** Auto-switches to an accessible static book preview under `prefers-reduced-motion: reduce` or if WebGL fails to initialize; all configurator controls use semantic buttons with `aria-pressed` and explicit labels.

## What I'd Add With More Time
- Optional DRACO-compressed `.glb` drag-and-drop loader so users can inspect custom book sleeves or packaging models.
- Environment preset switcher (Studio / Warm Library / Daylight) using PMREM textures.
- Bookmark ribbon physics sway synced to the cover open/close animation.
