# BookShelf — FlyRank AI Frontend AI Engineering Capstone

**BookShelf** is a production-ready Next.js 15 & TypeScript AI capstone application combining an **MVVM book discovery & reading list app**, a **streaming AI Reading Concierge with Zod-typed generative UI tools**, **hand-built W3C APG accessible widgets**, a **compositor-only motion button system**, a **lazy-loaded Three.js 3D book configurator**, and a **custom GLSL aurora shader hero**.

- **Production URL:** _Deploy `main` on Vercel and paste your live `https://*.vercel.app` URL here._
- **Repository:** https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone
- **Final Capstone Entry:** [`CAPSTONE.md`](CAPSTONE.md) *(Project Brief, Testing Evidence, Deployment Checklist, Rollback Plan & Reflection)*
- **CI Pipeline:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `typecheck`, `Vitest` (58 tests), `next build`, and `Playwright Chromium E2E` on every push to `main`.

---

## Project Brief

Engineers and self-directed learners often accumulate disconnected book recommendations without a structured path to act on them. **BookShelf** solves this by pairing an Open Library discovery feed and personal reading list with a streaming AI Reading Concierge that executes Zod-validated server tools to render interactive book cards, publication-decade charts, and multi-week study roadmaps—backed by accessible UI fundamentals, sabotage-tested error recovery, automated tests, and production rate limiting.

---

## Getting Started (Clone & Run in < 2 Minutes)

**Prerequisites:** Node.js LTS (`v22+` / verified on `v24.11.0`), npm (`11+`), Git.

```bash
git clone https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone.git
cd flyrank-frontend-ai-capstone
cp .env.example .env.local
npm install && npm run dev
```

Open `http://localhost:3000`. **Zero API keys are required** to run every feature locally: Open Library degrades cleanly to a curated engineering catalog, and `/api/chat` runs a real token-by-token demo stream with full tool lifecycle events when `ANTHROPIC_API_KEY` is not set.

### Available Scripts

```bash
npm run dev         # Start local Next.js dev server
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm test            # Run Vitest + React Testing Library suite (19 files, 58 tests)
npm run test:e2e    # Run Playwright Chromium E2E primary-flow test
npm run build       # Production Next.js build
npm run start       # Serve production build locally
```

---

## Environment Variables

| Variable | Scope | Required | Default | Purpose |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | Client + Server | No | `BookShelf` | Display name used in health report & metadata |
| `NEXT_PUBLIC_APP_ENV` | Client + Server | No | `VERCEL_ENV` / `NODE_ENV` | Environment badge shown on `/health` |
| `NEXT_PUBLIC_BOOKS_API_URL` | Client + Server | No | `https://openlibrary.org` | Public book search endpoint base URL |
| `ANTHROPIC_API_KEY` | **Server only** | No | _unset (demo stream)_ | Enables live Claude streaming via `@ai-sdk/anthropic` |
| `ANTHROPIC_MODEL` | **Server only** | No | `claude-sonnet-4-20250514` | Overrides the Claude model ID without code edits |

> Never prefix secrets with `NEXT_PUBLIC_`. Real keys belong only in `.env.local` (git-ignored) or Vercel Project Settings → Environment Variables.

---

## Architecture Overview

```mermaid
flowchart LR
  subgraph Client["Browser (React 19 + Tailwind v4)"]
    Hero["ShaderHero (WebGL1 GLSL on /)"]
    ChatUI["ChatInterface (useChat + ToolResultCard)"]
    BooksUI["BookShelf MVVM (Discover / Detail / Favorites / Auth / Settings)"]
    A11y["Playground & StatefulButton"]
    ThreeD["BookScene3D (lazy next/dynamic)"]
  end

  subgraph Server["Next.js App Router (Server)"]
    ChatAPI["POST /api/chat (maxDuration=30, rate limit, Zod)"]
    HealthAPI["GET /api/health & /health (RSC)"]
    Tools["bookShelfTools (searchBooksCatalog, buildReadingPlan)"]
    Config["src/lib/ai/config.ts (server-only)"]
  end

  subgraph External["External / Fallback"]
    Claude["Anthropic Claude API"]
    Demo["Keyless Demo UIMessageStream"]
    OpenLib["Open Library API + Curated Fallback"]
  end

  ChatUI --> ChatAPI
  ChatAPI --> Config
  ChatAPI --> Tools
  ChatAPI -->|ANTHROPIC_API_KEY set| Claude
  ChatAPI -->|No key| Demo
  Tools --> OpenLib
  BooksUI --> OpenLib
  HealthAPI --> OpenLib
```

### Live Route Map

| Route | Render Mode | Feature |
| --- | --- | --- |
| `/` | Server + WebGL Client Hero | Custom GLSL aurora shader hero (`u_time`, `u_resolution`, `u_mouse`) & capstone hub |
| `/chat` | Dynamic (`useChat`) | Streaming AI Reading Concierge, 4-state tools, SVG charts, Stop/Retry, `?prompt=` handoff |
| `/api/chat` | Route Handler (`maxDuration = 30`) | Per-IP rate-limited, Zod-validated AI streaming endpoint |
| `/books` | Client MVVM | Open Library discovery & live search with offline curated fallback |
| `/books/[id]` | Dynamic Server Component | Book details, key engineering takeaways, related picks, and AI Concierge handoff |
| `/favorites` | Protected Client MVVM | Per-user `localStorage` reading list (redirects unauthenticated visitors to `/auth`) |
| `/auth` | Client MVVM | Sign In / Register with Zod validation |
| `/settings` | Client Interactive | Zod-validated profile & notification settings form with `localStorage` persistence |
| `/playground` | Client (zero UI libs) | Hand-built W3C APG `ModalDialog`, `Tabs`, and `Disclosure` + shadcn/ui notes |
| `/buttons` | Client | `StatefulButton` compositor-only motion system (`Send` + `Save`) & outcome simulator |
| `/3d` | Static + Lazy WebGL | Procedural Three.js Book Configurator (`3.43 kB` initial JS, 0 KB `.glb`, static fallback) |
| `/health` & `/api/health` | Dynamic Server | Live upstream fetch status, latency, HTTP status, and route inventory |

---

## AI Tool Contracts (`FE-07`)

Defined in [`src/lib/ai/tools.ts`](src/lib/ai/tools.ts) with Zod schemas (`.describe()` on every field) and rendered across all four states (`input-streaming`, `input-available`, `output-available`, `output-error`) by [`ToolResultCard.tsx`](src/components/chat/ToolResultCard.tsx):

1. **`searchBooksCatalog`**
   - **Input:** `{ query: string (2–100 chars), limit: int (1–6, default 4) }`
   - **Output:** `{ query, source: "open-library" | "fallback-catalog", totalReturned, books: Book[], decadeBreakdown: Array<{ label, count }> }`
   - **Sabotage Trigger:** Queries containing `simulate-error`, `trigger-error`, or `tool error` throw a timeout error rendered via the `output-error` recovery card.
2. **`buildReadingPlan`**
   - **Input:** `{ goal: string (2–120 chars), weeks: int (2–6, default 4) }`
   - **Output:** `{ goal, totalWeeks, totalHours, items: Array<{ week, title, author, focus, estimatedHours }> }`

---

## Key Engineering Decisions, Limitations & Operations

- **Production AI Hygiene (`POST /api/chat`):** Per-IP sliding-window rate limiter (`20 req / 60s` → HTTP `429` + `Retry-After`), `maxDuration = 30`, message/char caps (`30` messages, `4,000` chars/msg, `24,000` combined → HTTP `413`), and strict security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`, `poweredByHeader: false`).
- **Safe Failure & Rollback:** `error.tsx` / `chat/error.tsx` / `global-error.tsx` boundaries, layout-matched `loading.tsx` skeletons, mid-stream & 429 recovery cards with single-message `regenerate()`, `/api/health` monitoring, and 1-click Vercel rollback (or `git revert` on `main`).
- **Known Limitations:** Persistence uses browser `localStorage` and rate limiting uses an in-memory `Map` so the capstone runs with zero external credentials; scaling to multi-region multi-device production would swap services to Postgres/Supabase and Upstash Redis.

---

## How AI Tools Built This (Specifics, Not Platitudes)

AI coding assistants accelerated scaffolding across all 8 weeks under strict reviewable rules in [`CLAUDE.md`](CLAUDE.md) (derived from [`WORKFLOW.md`](WORKFLOW.md)). Real mistakes caught and fixed through human review and automated tests:

1. **Weak form validation (`FE-03`):** Vague first-draft output accepted `"   "` names, `"foo@bar"` emails, and `"http://"` URLs — replaced with a shared Zod schema using `.trim()` and `new URL()` protocol allow-listing.
2. **Broken `shadcn/ui` generated imports (`FE-05`):** Registry output emitted `import { cn } from "cn"` instead of `@/lib/utils` and omitted `button` + peer packages — caught immediately on inspection and fixed.
3. **Broken `ModalDialog` focus trap (`FE-05`):** Checking `el.offsetParent !== null` broke inside `position: fixed` modals and jsdom, trapping `Tab` on only the close button — caught by `accessible-components.test.tsx` and fixed with `getComputedStyle`.
4. **Domain naming & Next.js `Suspense` (`Session`):** Renamed `getMoviesOrBooksByQuery` → `getBooksByQuery` and wrapped `useSearchParams()` inside `<Suspense>` so static builds succeed cleanly (see [`AI_PROCESS.md`](AI_PROCESS.md)).
5. **Audit & E2E regressions (`FE-10`, `Capstone`):** Added skip link, `<footer>`, AI `aria-atomic="false"` + `Escape` stop shortcut, WCAG AA contrast fixes (`AUDIT.md`), and caught an E2E hero-heading mismatch after shipping the Week 7 GLSL shader hero.

---

## Complete 8-Week Curriculum Map (`weeks/`)

Every week has a dedicated folder under [`weeks/`](weeks/README.md) mapping each assignment and its deliverables:

| Week | Folder | Code | Assignment | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| **Week 1** | [`weeks/week-01/`](weeks/week-01/README.md) | `FE-01` | [Environment and AI toolchain](weeks/week-01/FE-01-environment-and-ai-toolchain.md) | Setup | ✅ Completed |
| **Week 2** | [`weeks/week-02/`](weeks/week-02/README.md) | `FE-03` | [The AI-assisted workflow drill](weeks/week-02/FE-03-ai-workflow-drill.md) (`WORKFLOW.md` + 2 branches) | Foundations | ✅ Completed |
| **Week 2** | [`weeks/week-02/`](weeks/week-02/README.md) | `Session` | [BookShelf MVVM React App with AI](weeks/week-02/SESSION-bookshelf-mvvm-react-app.md) (`AI_PROCESS.md`) | Applied Build | ✅ Completed |
| **Week 3** | [`weeks/week-03/`](weeks/week-03/README.md) | `FE-04` | [Capstone skeleton, deployed](weeks/week-03/FE-04-capstone-skeleton-deployed.md) (`/health`, tokens, `.env.example`) | Foundations | ✅ Completed |
| **Week 4** | [`weeks/week-04/`](weeks/week-04/README.md) | `FE-05` | [Accessible component fundamentals](weeks/week-04/FE-05-accessible-components.md) (`playground/` + `NOTES.md`) | Foundations | ✅ Completed |
| **Week 4** | [`weeks/week-04/`](weeks/week-04/README.md) | `FE-06` | [Streaming AI chat interface](weeks/week-04/FE-06-streaming-ai-chat.md) (`/chat` + `/api/chat`) | Build (core) | ✅ Completed |
| **Week 5** | [`weeks/week-05/`](weeks/week-05/README.md) | `FE-07` | [Tool results and structured output in UI](weeks/week-05/FE-07-tools-and-structured-ui.md) (4 states + SVG charts) | Build (core) | ✅ Completed |
| **Week 5** | [`weeks/week-05/`](weeks/week-05/README.md) | `FE-08` | [Error states, empty states, edge cases](weeks/week-05/FE-08-error-empty-edge-cases.md) (Checkpoint 1 · [`FAILURE_MATRIX.md`](weeks/week-05/FAILURE_MATRIX.md)) | Build (core) | ✅ Completed |
| **Week 6** | [`weeks/week-06/`](weeks/week-06/README.md) | `FE-09` | [Testing pass](weeks/week-06/FE-09-testing-pass.md) (Vitest, RTL, Playwright E2E, GitHub Actions CI) | Build (polish) | ✅ Completed |
| **Week 6** | [`weeks/week-06/`](weeks/week-06/README.md) | `FE-AA1` | [Buttons with a Brain](weeks/week-06/FE-AA1-buttons-with-a-brain.md) (`/buttons` motion system) | Build+ | ✅ Completed |
| **Week 7** | [`weeks/week-07/`](weeks/week-07/README.md) | `FE-10` | [Accessibility & performance audit](weeks/week-07/FE-10-a11y-and-performance-audit.md) ([`AUDIT.md`](AUDIT.md)) | Build (polish) | ✅ Completed |
| **Week 7** | [`weeks/week-07/`](weeks/week-07/README.md) | `FE-AA2` | [Your First 3D Experience on the Web](weeks/week-07/FE-AA2-first-3d-web-experience.md) (`/3d` Book Configurator) | Build+ | ✅ Completed |
| **Week 7** | [`weeks/week-07/`](weeks/week-07/README.md) | `Shader` | [Custom GLSL Aurora Hero](weeks/week-07/SHADER-glsl-aurora-hero.md) (fullscreen hero on `/`) | Build+ | ✅ Completed |
| **Week 8** | [`weeks/week-08/`](weeks/week-08/README.md) | `FE-11` | [Production deployment & final README](weeks/week-08/FE-11-production-deployment-and-readme.md) (Checkpoint 2) | Submit | ✅ Completed |
| **Week 8** | [`weeks/week-08/`](weeks/week-08/README.md) | `Capstone` | [Ship It — Final Production AI Product](weeks/week-08/CAPSTONE-ship-it-submission.md) ([`CAPSTONE.md`](CAPSTONE.md)) | Capstone | ✅ Completed |

> Separate FE-03 comparison branches ([`feat/settings-vague`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-vague) and [`feat/settings-structured`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-structured)) remain preserved for side-by-side review.

---

## License

Licensed under the [MIT License](LICENSE) © 2026 Moustafa Hany Azab.
