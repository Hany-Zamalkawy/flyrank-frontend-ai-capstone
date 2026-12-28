# Week 6 — FE-AA1: Buttons with a Brain (Motion & State Micro-interactions)

- **Phase:** Build+
- **Workload:** 2h
- **Status:** ✅ Completed

## Deliverables
- **Reusable Motion Button Component:** [`src/components/motion/StatefulButton.tsx`](../../src/components/motion/StatefulButton.tsx)
- **Live Demo Page (`/buttons`):** [`src/app/buttons/page.tsx`](../../src/app/buttons/page.tsx) & [`src/components/motion/ButtonsDemo.tsx`](../../src/components/motion/ButtonsDemo.tsx)
- **Compositor-Only CSS System:** [`src/app/globals.css`](../../src/app/globals.css)
- **Unit Tests:** [`src/components/motion/StatefulButton.test.tsx`](../../src/components/motion/StatefulButton.test.tsx)

## Motion System & Duration/Easing Rationale
- **Press & Hover (`120ms`, `cubic-bezier(0.22, 1, 0.36, 1)`):** Immediate tactile response (`translateY(-1px)` on hover, `scale(0.97)` on active).
- **State Label/Icon Swaps (`200ms`, `transform` + `opacity`):** Stacked CSS grid slots keep button dimensions steady so text transitions smoothly with zero layout thrash.
- **Error Shake (`360ms`):** Runs once on transition into `error`, then holds red state and Retry label.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` collapses movement to `none` / `1ms` while keeping color, icon, and text feedback intact.
- **Shared System (Optional Flex):** Both **Send message** and **Save to list** reuse the exact same `StatefulButton` component and `useButtonLifecycle` state machine.
