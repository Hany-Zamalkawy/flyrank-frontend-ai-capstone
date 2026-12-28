# FE-05 Notes: Hand-Built Accessible Components vs. shadcn/ui

After building `ModalDialog`, `Tabs`, and `Disclosure` from scratch in `playground/` against the W3C ARIA Authoring Practices Guide (APG), I installed **shadcn/ui** (`dialog`, `tabs`, and `button`) and read the generated source in `src/components/ui/dialog.tsx` and `src/components/ui/tabs.tsx`.

## What shadcn/ui (via `radix-ui`) Handled That My Hand-Built Version Missed

1. **Portal rendering & stacking context isolation (`DialogPortal`):**
   - My `ModalDialog` renders inline inside its parent DOM tree using `fixed inset-0 z-50`. If an ancestor has `overflow: hidden`, `transform`, or a lower `z-index` stacking context, the modal or backdrop can clip or sit behind sibling headers.
   - `src/components/ui/dialog.tsx` wraps `<DialogOverlay />` and `<DialogPrimitive.Content />` inside `<DialogPortal>`, mounting directly on `document.body` so ancestor layout rules can never trap or clip it.

2. **Background inerting & screen-reader isolation:**
   - My `ModalDialog` sets `aria-modal="true"` and locks `document.body.style.overflow = "hidden"`, which stops *visual* scrolling and hints to assistive tech, but it does **not** mark sibling DOM subtrees as `aria-hidden` / `inert` for older screen readers or prevent scrollbar layout shift (width jump when the scrollbar disappears).
   - Radix's `Dialog` primitive handles `aria-hidden` management on outside elements, nested dialog focus stacks, and safe scroll-lock compensation (`react-remove-scroll`).

3. **Vertical vs. horizontal orientation & RTL support in `Tabs`:**
   - My `playground/Tabs.tsx` only handles horizontal `ArrowLeft` / `ArrowRight` navigation and hardcodes a bottom border indicator (`border-b-2`).
   - `src/components/ui/tabs.tsx` supports `orientation="horizontal" | "vertical"` (switching flexbox layout, active indicator placement via `group-data-[orientation=vertical]/tabs:*`, and ArrowUp/ArrowDown handling in Radix), plus `variant="default" | "line"` via `class-variance-authority` (`cva`).

4. **Controlled & uncontrolled API symmetry + composition:**
   - My `Tabs` and `Disclosure` only support uncontrolled state (`defaultActiveId` / `defaultOpen`) with an `onChange` / `onToggle` callback, and `ModalDialog` exposes a fixed header layout.
   - shadcn/ui exposes composable primitives (`DialogTrigger`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`, `DialogClose` with `asChild`) and supports both controlled (`open` / `onOpenChange`, `value` / `onValueChange`) and uncontrolled usage, plus `data-[state=open|closed]` hooks for exit animations.

5. **Focus-return & nested interactive edge cases:**
   - My `ModalDialog` focuses `focusable[0]` and checks `offsetParent !== null` during `Tab` wrapping, which breaks inside `position: fixed` elements or when focus lands on a dynamically mounted control after open. Radix handles `FocusScope`, pointer-outside dismissal, and guarded nested modals robustly.

## Real Integration Issue Caught While Reading Generated Code

Installing `dialog` and `tabs` from the latest shadcn registry generated:
- `import { cn } from "cn"` instead of `import { cn } from "@/lib/utils"` in both `src/components/ui/dialog.tsx` and `src/components/ui/tabs.tsx`.
- A missing dependency on `@/components/ui/button` inside `DialogFooter`.

Reading the generated code caught both issues immediately so `cn` was updated to `@/lib/utils` and the `button` component was added before building.

## Takeaway

Building the three widgets by hand taught *why* roving `tabIndex`, `aria-controls`, focus trapping, and focus restoration exist. Adopting shadcn/ui afterward keeps the code open and reviewable while outsourcing the subtle edge cases (portals, `inert` background handling, scroll-lock compensation, and vertical/RTL keyboard maps) to battle-tested primitives.
