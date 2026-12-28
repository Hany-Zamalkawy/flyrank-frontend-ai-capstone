# Week 4 — FE-05: Accessible Component Fundamentals

- **Phase:** Foundations
- **Workload:** 5h
- **Status:** ✅ Completed

## Objectives
1. Build three interactive components from scratch in `playground/` with **zero component libraries**: `ModalDialog`, `Tabs`, and `Disclosure`.
2. Implement each against the W3C ARIA Authoring Practices Guide (roles, keyboard interaction, focus management).
3. Install **shadcn/ui** (`dialog`, `tabs`, `button`), read the generated source, and document concrete gaps in `playground/NOTES.md`.

## Deliverables
- **Hand-Built Components:**
  - [`playground/ModalDialog.tsx`](../../playground/ModalDialog.tsx)
  - [`playground/Tabs.tsx`](../../playground/Tabs.tsx)
  - [`playground/Disclosure.tsx`](../../playground/Disclosure.tsx)
  - [`playground/PlaygroundDemo.tsx`](../../playground/PlaygroundDemo.tsx)
- **Keyboard & Focus Tests:** [`playground/accessible-components.test.tsx`](../../playground/accessible-components.test.tsx)
- **Comparison Notes:** [`playground/NOTES.md`](../../playground/NOTES.md)
- **Live Playground Route:** [`src/app/playground/page.tsx`](../../src/app/playground/page.tsx) (`/playground`)
- **shadcn/ui Generated Source:** [`src/components/ui/dialog.tsx`](../../src/components/ui/dialog.tsx), [`src/components/ui/tabs.tsx`](../../src/components/ui/tabs.tsx), [`src/components/ui/button.tsx`](../../src/components/ui/button.tsx)

## Evaluation Criteria Checklist
- [x] All three components operate fully by keyboard (`Tab`, `Shift+Tab`, `Escape`, `ArrowLeft`/`ArrowRight`, `Home`/`End`, `Enter`/`Space`)
- [x] `ModalDialog` traps focus and restores it to the triggering element on close
- [x] `playground/NOTES.md` cites 5 concrete code-level gaps vs. shadcn/ui (plus a real registry import quirk caught during review)
- [x] Zero `any` escapes anywhere in component props
