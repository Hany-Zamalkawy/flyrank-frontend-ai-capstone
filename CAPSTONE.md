# Ship It — BookShelf Production AI Capstone

> Final Capstone Portfolio Entry · **FlyRank AI — Frontend AI Engineering Track (Week 8)**

---

## 1. Project Brief

**BookShelf** is a full-stack Next.js 15 & TypeScript reading discovery and AI study-planning web app built for software engineers and self-directed learners who struggle to turn scattered book recommendations into concrete weekly learning plans. Instead of returning a static chat wall of text, BookShelf pairs an Open Library discovery catalog and personal reading list with a **streaming AI Reading Concierge** powered by Zod-typed tools that render live book cards, publication-decade charts, and structured weekly study roadmaps with hour distributions—plus a lazy-loaded Three.js 3D hardcover configurator, hand-built W3C-accessible widgets, and a custom GLSL aurora hero. I chose this problem because it unifies real data fetching, authentication, structured generative UI, error resilience, and creative web craft into one cohesive, verifiable product.

---

## 2. Live Deployed Application & Repository

- **Production URL:** _Deploy `main` on Vercel (`https://vercel.com/new` → `Hany-Zamalkawy/flyrank-frontend-ai-capstone`) and paste your live `https://*.vercel.app` URL here._
- **GitHub Repository:** https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone
- **CI Pipeline:** https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/actions
- **Zero-placeholder guarantee:** Every route in the app (`/`, `/chat`, `/books`, `/books/[id]`, `/favorites`, `/auth`, `/settings`, `/playground`, `/buttons`, `/3d`, `/health`, `/api/chat`, `/api/health`) is implemented and interactive.

---

## 3. Architecture & AI Integration

### Architecture Summary
- **Next.js 15 App Router + React 19 + TypeScript (strict) + Tailwind CSS v4:** Server Components by default (`/`, `/books/[id]`, `/health`), Client Components scoped strictly to interactivity.
- **MVVM Feature Layer (`src/features/`):** `home`, `favorites`, and `auth` split cleanly into `*Model.ts` (pure logic/validation), `use*ViewModel.ts` (state/hooks), and `*View.tsx` (presentational UI), backed by `src/services/` and `AuthContext`.
- **Creative & Design Systems:** Raw WebGL1 GLSL aurora hero on `/` (`3.57 kB` route JS), lazy-loaded procedural Three.js configurator on `/3d` (`3.43 kB` initial JS, 0 KB external `.glb`), compositor-only `StatefulButton` system on `/buttons`, and zero-library W3C APG widgets in `playground/`.

### How Claude / AI Fits Meaningfully
- **Central Server Config (`src/lib/ai/config.ts`):** Holds `AI_MODEL_CONFIG`, `BOOKSHELF_SYSTEM_PROMPT` (concise mobile-scannable formatting, grounded catalog recommendations, no hallucinated ISBNs/URLs), and server-only `ANTHROPIC_API_KEY` access.
- **Typed Tools (`src/lib/ai/tools.ts`):**
  1. `searchBooksCatalog` (`query`, `limit`) → returns live Open Library (or curated fallback) `Book[]` + `decadeBreakdown` rendered as cards and an SVG bar chart.
  2. `buildReadingPlan` (`goal`, `weeks`) → returns a structured weekly study roadmap + `estimatedHours` rendered as a numbered timeline and SVG hours chart.
- **Streaming + Keyless Fallback (`src/app/api/chat/route.ts`, `src/lib/ai/demo-stream.ts`):** Calls Claude via Vercel AI SDK `streamText` + `stepCountIs(3)` when `ANTHROPIC_API_KEY` is configured, and falls back seamlessly to a real `AbortSignal`-aware token-by-token `UIMessageStream` executing the exact same typed tools when running without a key.
- **Book-to-AI Handoff:** Clicking **Ask AI Concierge** on any `/books/[id]` page pre-fills `/chat?prompt=...` with a tailored book summary & study plan request.

### Known Limitations & Future Improvements
- **Local persistence:** Accounts, favorites, profile settings, and chat history currently persist in browser `localStorage` so reviewers can test without database provisioning; a production multi-device rollout would back `src/services/` with Postgres/Supabase + HTTP-only session cookies.
- **In-memory rate limiting:** `src/lib/ai/rate-limit.ts` (`20 req / 60s` per IP) protects a single warm serverless instance; multi-region traffic should swap the store to Upstash Redis / Vercel KV.
- **Expanded 3D assets:** Adding optional DRACO-compressed `.glb` drop-in support and PMREM environment presets to `/3d`.

---

## 4. Testing Evidence

- **Vitest + React Testing Library (`npm test`):** **19 test files, 58 passing tests** querying by accessible role/label (zero `data-testid`s, mocked AI routes with zero real API calls):
  - Chat states (`pending`, `streaming` text + tool parts + `Stop`, `error` + `Retry` via `regenerate()`), AI `aria-live` accessibility, streaming-safe markdown, and 4-state `ToolResultCard`
  - API sabotage suite (`400` malformed JSON, `400` empty messages, `413` oversized payload, `429` rate limit + `Retry-After`, `200` mid-stream error) and `rate-limit.ts` unit suite
  - Validated forms (`SettingsForm.test.tsx` — 6 tests; `AuthView.test.tsx` — 2 tests), `playground/accessible-components.test.tsx` (keyboard focus trap, `Escape`, focus return, roving `tabIndex`), `StatefulButton.test.tsx`, `BookCard.test.tsx`, `health.test.ts`, `book-config.test.ts`, `auroraHero.test.ts`
- **Playwright E2E (`e2e/primary-flow.spec.ts`):** Walks `/` (GLSL hero) → `/chat` (streaming 4-week reading plan + SVG chart, asserts `0` console errors) → mid-stream error recovery + Retry button → `/books`, `/books/clean-code`, `/settings`, `/playground`, `/buttons`, `/3d`.
- **GitHub Actions CI (`.github/workflows/ci.yml`):** Runs `npm run typecheck`, `npm test`, `npm run build`, and Playwright Chromium E2E on every push and pull request to `main`.

---

## 5. Performance & Accessibility Audit

Full details live in [`AUDIT.md`](AUDIT.md). Concrete improvements shipped from the audit:
- Added focus-visible **Skip to main content** link (`#main-content`), semantic `<footer>`, and `<main>` wrapper on `/chat`.
- Upgraded AI streaming screen-reader announcements (`aria-live="polite" aria-atomic="false" aria-relevant="additions text"`) and added keyboard **`Escape`** stop shortcut (`aria-keyshortcuts="Escape"`).
- Fixed WCAG AA contrast on muted microcopy (`text-slate-400` → `text-slate-600`).
- Added explicit `width`/`height`, `loading="lazy"`, and `decoding="async"` on cover images; capped WebGL DPR (`1.5` hero / `2.0` 3D); paused shaders on hidden tabs; kept shared First Load JS at `103 kB` (`/` `3.57 kB`, `/3d` `3.43 kB`).

---

## 6. Deployment, Operations & Failure Safety

### Deployment Checklist (Signed Off)
- [x] `npm run typecheck`, `npm test` (58/58), and `npm run build` (all 14 routes) pass cleanly
- [x] Zero secrets committed; `.env.example` documents all public & server-only vars
- [x] `POST /api/chat` protected by per-IP rate limiting (`20 req / 60s`), `maxDuration = 30`, Zod caps, and `24,000`-char total payload limit (`413`)
- [x] Security headers configured (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `poweredByHeader: false`)
- [x] Git history clean under Conventional Commits 1.0.0 across all 8 weeks
- [ ] Connect `main` on Vercel, promote to Production, verify live `/health` & `/api/health`, and record final mobile Lighthouse & WAVE screenshots in `AUDIT.md`

### Safe Failure Modes
- **Mid-stream failure / 429 / Offline:** Partial response preserved, calm recovery card rendered, single-message `Retry` button (`regenerate()`, double-click guarded), plus offline detection strip.
- **Tool execution error:** `ToolResultCard` renders a designed `output-error` card with `Retry with safe query` and `/books` fallback without crashing the chat.
- **Route crashes:** Caught by `src/app/error.tsx`, `src/app/chat/error.tsx`, and `src/app/global-error.tsx` with non-destructive `reset()` recovery.
- **External API downtime:** Open Library failures degrade transparently to the curated local catalog; `/health` reports `degraded` status and latency cleanly.

### Monitoring & Rollback Plan
- **Health Monitoring:** Poll `/api/health` (returns HTTP `200` when healthy, `503` when upstream Open Library is unreachable) or inspect `/health` visually.
- **Rollback Plan:** Because every commit on `main` is atomic and CI-gated, rolling back takes under 30 seconds via **Vercel → Deployments → Promote Previous Deployment to Production**, or locally via `git revert <bad-sha> && git push origin main`.

---

## 7. Honest Reflection

**What was hardest — and why:**
Managing real asynchronous UI state transitions cleanly across streaming chat, tool lifecycles, and keyboard accessibility was much harder than writing static layouts. Treating Stop, Retry, auto-scroll pin/release, and partial markdown rendering as explicit state machines—rather than sprinkling booleans onto JSX—took deliberate design. On the tooling side, integrating third-party code (such as `shadcn/ui` generated components and AI SDK v7 chunk types) required inspecting actual `node_modules` declarations and generated files instead of trusting memory.

**What I would do differently next time:**
I would set up the Playwright E2E spec and GitHub Actions CI earlier (around Week 4 instead of Week 6) so every visual/heading refactor immediately verifies end-to-end flows automatically—for example, changing the homepage hero headline in Week 7 broke an earlier E2E heading assertion until my final audit caught it. I would also design the settings and book detail screens with real persistence from the first iteration so fewer routes start out as temporary skeletons.

**One thing I learned that surprised me:**
Writing automated keyboard-only tests caught a subtle bug I would never have noticed by clicking with a mouse: in my hand-built `ModalDialog`, filtering focusable elements by `el.offsetParent !== null` broke inside `position: fixed` overlays (and jsdom), silently trapping `Tab` solely on the close button. Replacing it with `getComputedStyle` fixed a real accessibility defect. Seeing how fast an AI workflow becomes once strict `CLAUDE.md` rules and runnable tests exist permanently changed how I approach frontend engineering.
