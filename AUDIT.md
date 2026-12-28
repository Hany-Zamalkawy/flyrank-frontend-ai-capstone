# FE-10 Accessibility & Performance Audit (`AUDIT.md`)

This report documents the code-level accessibility (WCAG 2.1 AA / W3C APG), AI-specific screen-reader, and performance audit performed across **BookShelf** (`/`, `/chat`, `/books`, `/playground`, `/buttons`, `/health`), plus the template for recording live **Lighthouse (mobile)** and **WAVE** scores once deployed to Vercel.

## Summary of Fixes Applied

| # | Area | Finding Before Audit | Fix Applied | File(s) |
| --- | --- | --- | --- | --- |
| 1 | **Navigation / Keyboard** | No skip link to bypass the sticky header on every page. | Added a focus-visible **"Skip to main content"** link targeting `#main-content`. | `src/app/layout.tsx` |
| 2 | **Landmarks** | Root layout lacked a `<footer>` landmark; `/chat` wrapped its content in a `<div>` instead of `<main>`. | Added semantic `<footer>` with labeled secondary nav and changed `/chat`'s root wrapper to `<main>`. | `src/app/layout.tsx`, `src/components/chat/ChatInterface.tsx` |
| 3 | **AI Streaming A11y** | `role="log"` had `aria-live="polite"` without `aria-atomic="false"` or `aria-relevant="additions text"`, risking full-log re-reads on token updates. | Added `aria-atomic="false"` and `aria-relevant="additions text"` so screen readers announce only newly streamed text politely. | `src/components/chat/ChatInterface.tsx` |
| 4 | **Stop Control (Keyboard)** | Stop button had no `Escape` keyboard shortcut or descriptive `aria-label`. | Added `aria-label="Stop generating response"`, `aria-keyshortcuts="Escape"`, and `Escape` handler to halt active streams via keyboard. | `src/components/chat/ChatInterface.tsx` |
| 5 | **Color Contrast (WCAG AA)** | Microcopy labels used `text-slate-400` on white (`~2.9:1`, below AA `4.5:1`). | Upgraded readable muted labels (`Test failure states`, error digest reference) to `text-slate-600` (`~7.0:1`). | `src/components/chat/ChatInterface.tsx`, `src/app/error.tsx` |
| 6 | **Image Sizing / CLS** | Cover `<img>` inside `BookCard` lacked explicit dimensions and lazy loading hints. | Added `width={180}`, `height={192}`, `loading="lazy"`, and `decoding="async"` alongside the `onError` fallback card. | `src/components/BookCard.tsx` |
| 7 | **Performance / Security** | Default `X-Powered-By: Next.js` header exposed; no explicit `viewport` / `themeColor` metadata. | Set `poweredByHeader: false` and added typed `Viewport` export (`width: device-width`, `themeColor: "#4f46e5"`). | `next.config.ts`, `src/app/layout.tsx` |

## Keyboard-Only Walkthrough Checklist
- [x] `Tab` from top reveals **Skip to main content** link; `Enter` jumps directly to `#main-content`.
- [x] All header navigation links, search input, mobile menu toggle, and footer links are reachable via `Tab` with visible `:focus-visible` rings.
- [x] `/chat`: starter prompts, composer textarea, `Enter` to send, `Shift+Enter` for newline, `Stop` button (and `Escape` to abort mid-stream), and `Retry last message` work keyboard-only.
- [x] `/playground`: `ModalDialog` traps `Tab`/`Shift+Tab`, closes on `Escape`, and restores focus; `Tabs` supports `ArrowLeft`/`ArrowRight`/`Home`/`End` skipping disabled tabs; `Disclosure` toggles on `Enter`/`Space`.
- [x] `/buttons`: both `StatefulButton` instances activate via keyboard, expose `aria-busy` & `aria-live="polite"`, and respect `prefers-reduced-motion`.

## Lighthouse (Mobile) & WAVE Recording Table

Run against your live Vercel preview URL after deploying (`FE-04`):

```bash
npx lighthouse https://YOUR-PREVIEW-URL.vercel.app --preset=perf --form-factor=mobile --view
npx lighthouse https://YOUR-PREVIEW-URL.vercel.app/chat --form-factor=mobile --view
```

| Page | Metric | Before (Baseline) | After Fixes | Target |
| --- | --- | --- | --- | --- |
| `/` | Lighthouse Performance (Mobile) | _Record on live preview_ | _Record after re-run_ | 90+ (80 min) |
| `/` | Lighthouse Accessibility | _Record on live preview_ | _Record after re-run_ | 90+ |
| `/chat` | Lighthouse Performance (Mobile) | _Record on live preview_ | _Record after re-run_ | 90+ (80 min) |
| `/chat` | Lighthouse Accessibility | _Record on live preview_ | _Record after re-run_ | 90+ |
| Key pages | WAVE Errors | _Record from WAVE extension_ | _Target: 0 errors_ | 0 errors |

> **Bundle Snapshot (from `next build`):** Shared First Load JS is `103 kB`; static routes (`/`, `/settings`, `/health`, `/books/[id]`) are `173 B` route-level JS, `/buttons` is `4.83 kB`, `/playground` is `3.75 kB`, `/books` is `4.46 kB`, and `/chat` (streaming AI SDK + tools + charts) is `31.9 kB`.

## Screenshots
Attach your before/after Lighthouse mobile and WAVE screenshots inside `weeks/week-07-a11y-perf-audit/screenshots/` when submitting.
