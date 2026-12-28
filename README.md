# BookShelf — FlyRank AI Frontend AI Engineering Capstone

**BookShelf** is a production-ready Next.js 15 & TypeScript capstone application combining an **MVVM book discovery app**, a **streaming AI Reading Concierge with Zod-typed generative UI tools**, **hand-built W3C APG accessible widgets**, a **compositor-only motion button system**, a **lazy-loaded Three.js 3D book configurator**, and a **custom GLSL aurora shader hero**.

- **Production URL:** _Add your live `https://*.vercel.app` URL after promoting in Vercel._
- **Repository:** https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone
- **CI Status:** GitHub Actions (`.github/workflows/ci.yml`) runs `typecheck`, `Vitest` (52 tests), `next build`, and `Playwright Chromium E2E` on every push to `main`.

---

## Screenshots

Capture final screenshots against your live production deployment under `docs/screenshots/`:

| Screen | Route | What It Shows |
| --- | --- | --- |
| Capstone Hub & Shader Hero | `/` | Custom GLSL aurora hero (`u_time`, `u_resolution`, `u_mouse`) + route cards |
| Streaming AI Chat & Tools | `/chat` | Token streaming, `ToolResultCard` 4 states, SVG charts, Stop & Retry |
| 3D Book Configurator | `/3d` | Lazy-loaded Three.js hardcover viewer + material/cover controls |
| Buttons with a Brain | `/buttons` | Shared `StatefulButton` system with 20% failure simulator |
| Accessibility Playground | `/playground` | Hand-built Modal, Tabs, and Disclosure |

---

## Getting Started (Clone & Run)

**Prerequisites:** Node.js LTS (`v22+` / `v24.11.0` verified), npm (`11+`), Git.

```bash
git clone https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone.git
cd flyrank-frontend-ai-capstone
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. **Zero API keys are required** to run the full application locally — Open Library falls back cleanly to a curated catalog, and `/api/chat` falls back to a real token-by-token demo stream with full tool lifecycle events when `ANTHROPIC_API_KEY` is unset.

### Available Scripts

```bash
npm run dev         # Start local Next.js dev server
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm test            # Run Vitest + React Testing Library suite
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

> Never prefix API keys with `NEXT_PUBLIC_`. Real secrets belong exclusively in `.env.local` (git-ignored) or Vercel Project Settings → Environment Variables.

---

## Architecture Overview

```mermaid
flowchart LR
  subgraph Client["Browser (React 19 + Tailwind v4)"]
    Hero["ShaderHero (WebGL1 GLSL on /)"]
    ChatUI["ChatInterface (useChat + ToolResultCard)"]
    BooksUI["BookShelf MVVM (Discover / Favorites / Auth)"]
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

### Route Map

| Route | Mode | Feature |
| --- | --- | --- |
| `/` | Server + WebGL Client Hero | Custom GLSL aurora shader hero & capstone screen hub |
| `/chat` | Dynamic (`useChat`) | Streaming AI Reading Concierge, 4-state tools, Stop/Retry, sabotage tests |
| `/api/chat` | Route Handler (`maxDuration = 30`) | Rate-limited, Zod-validated AI streaming endpoint |
| `/books` | Client MVVM | Open Library discovery & search with offline fallback |
| `/books/[id]` | Server Component | Dynamic detail placeholder for Phase 3 expansion |
| `/favorites` | Protected Client MVVM | Per-user `localStorage` reading list (redirects to `/auth`) |
| `/auth` | Client MVVM | Sign In / Register with Zod validation |
| `/playground` | Client (zero UI libs) | Hand-built W3C APG `ModalDialog`, `Tabs`, and `Disclosure` |
| `/buttons` | Client | `StatefulButton` compositor-only motion system & simulator |
| `/3d` | Static + Lazy WebGL | Procedural Three.js Book Configurator (`3.43 kB` initial route JS) |
| `/settings` | Server Component | Settings screen skeleton (Week 2 validated form on `feat/settings-structured`) |
| `/health` & `/api/health` | Dynamic Server | Live upstream fetch status, latency, and route inventory |

---

## Key Engineering Decisions & Trade-Offs

1. **Production AI route hygiene (`POST /api/chat`):** Protects against trivial credit drain with a per-IP sliding-window rate limiter (`20 req / 60s` returning HTTP `429` + `Retry-After`), `maxDuration = 30`, message count/length caps (`30` messages, `4,000` chars/message, `24,000` combined chars returning HTTP `413`), and standard security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`).
   - *Trade-off:* The rate limiter uses an in-memory `Map` (zero extra infrastructure for a free-tier capstone). For multi-region production traffic, swap `src/lib/ai/rate-limit.ts` to Upstash Redis / Vercel KV.
2. **Keyless demo streaming fallback:** Keeping a shared tool executor (`executeSearchBooksCatalog`, `executeBuildReadingPlan`) behind both live Claude (`streamText`) and the demo `createUIMessageStream` means reviewers can test token streaming, Stop/Resume, all four tool states, and error recovery immediately without provisioning paid keys.
3. **Raw WebGL1 for `/` hero & lazy procedural Three.js for `/3d`:** Keeping Three.js off the landing route keeps `/` at `3.57 kB` route JS (`110 kB` First Load JS). Using procedural geometry + `CanvasTexture` on `/3d` removes multi-megabyte `.glb` downloads while capping DPR (`1.5` hero / `2.0` 3D) and honoring `prefers-reduced-motion`.
4. **MVVM + Server/Client split:** Inspired by mentor Ishak's React session, separating `*Model`, `use*ViewModel`, and `*View` keeps validation and business rules directly unit-testable in Node/jsdom without mounting full pages.

---

## AI Tool Contracts (`FE-07`)

Defined in [`src/lib/ai/tools.ts`](src/lib/ai/tools.ts) with Zod schemas (`.describe()` on every field) and rendered across all four states (`input-streaming`, `input-available`, `output-available`, `output-error`) by [`ToolResultCard.tsx`](src/components/chat/ToolResultCard.tsx).

### 1. `searchBooksCatalog`
- **Input Schema:** `query: string (trimmed, 2–100 chars)`, `limit: int (1–6, default 4)`
- **Output Shape (`SearchBooksOutput`):**
  ```ts
  { query: string; source: "open-library" | "fallback-catalog"; totalReturned: number; books: Book[]; decadeBreakdown: Array<{ label: string; count: number }> }
  ```
- **Error Trigger:** Queries containing `simulate-error`, `trigger-error`, or `tool error` throw a descriptive timeout error rendered via the `output-error` recovery card.

### 2. `buildReadingPlan`
- **Input Schema:** `goal: string (trimmed, 2–120 chars)`, `weeks: int (2–6, default 4)`
- **Output Shape (`BuildReadingPlanOutput`):**
  ```ts
  { goal: string; totalWeeks: number; totalHours: number; items: Array<{ week: number; title: string; author: string; focus: string; estimatedHours: number }> }
  ```

---

## How AI Tools Built This (Specifics, Not Platitudes)

AI coding assistants (Cursor & Antigravity/Claude workflow) accelerated scaffolding across every week, guided by explicit rules in [`CLAUDE.md`](CLAUDE.md) (established after the Week 2 vague-vs-structured drill in [`WORKFLOW.md`](WORKFLOW.md)). Concrete places where **human review and automated tests caught AI mistakes**:

1. **Weak form validation (`FE-03`):** First-draft vague prompt output used `if (!name)` (passed `"   "`), `/^\S+@\S+$/` (passed `"foo@bar"`), and `website.startsWith("http")` (passed `"http://"`). Refactored into a shared Zod schema with `.trim()` and `new URL()` protocol allow-listing.
2. **Broken shadcn/ui registry imports (`FE-05`):** Running `npx shadcn@latest add dialog tabs` emitted `import { cn } from "cn"` instead of `@/lib/utils` and omitted `@/components/ui/button` and utility peer packages. Fixed imports and verified via `tsc --noEmit`.
3. **Broken `ModalDialog` Tab trap (`FE-05`):** The initial focus-trap visibility filter used `el.offsetParent !== null`, which returns `null` inside `position: fixed` overlays and jsdom — trapping focus solely on the close button. Caught by `playground/accessible-components.test.tsx` and replaced with `getComputedStyle` visibility checks.
4. **Domain naming & Next.js `Suspense` boundary (React Session):** Renamed leftover generic `getMoviesOrBooksByQuery` to `getBooksByQuery` and wrapped `HomeView` in `<Suspense>` so `useSearchParams()` prerenders cleanly. See [`AI_PROCESS.md`](AI_PROCESS.md).
5. **AI-specific accessibility & contrast (`FE-10`):** Added missing skip link, `<footer>` landmark, `aria-atomic="false"` + `aria-relevant="additions text"` on the streaming log, `Escape` shortcut for Stop, and upgraded `text-slate-400` labels to `text-slate-600` for WCAG AA contrast. See [`AUDIT.md`](AUDIT.md).

---

## Weekly Assignments Tracker

All weekly deliverables are indexed under [`weeks/`](weeks/README.md):

| Week | Folder | Code | Assignment | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| **Week 1** | [`week-01-setup/`](weeks/week-01-setup/README.md) | `FE-01` | Environment and AI toolchain | Setup | ✅ Completed |
| **Week 2** | [`week-02-workflow-drill/`](weeks/week-02-workflow-drill/README.md) | `FE-03` | The AI-assisted workflow drill | Foundations | ✅ Completed |
| **Session** | [`react-session-bookshelf/`](weeks/react-session-bookshelf/README.md) | `Session` | BookShelf — MVVM React App with AI | Applied Build | ✅ Completed |
| **Week 3** | [`week-03-deployed-skeleton/`](weeks/week-03-deployed-skeleton/README.md) | `FE-04` | Capstone skeleton, deployed | Foundations | 🟡 Ready for Vercel URL |
| **Week 4** | [`week-04-streaming-chat/`](weeks/week-04-streaming-chat/README.md) | `FE-06` | Streaming AI chat interface | Build (core) | ✅ Completed |
| **Week 4** | [`week-04-accessible-components/`](weeks/week-04-accessible-components/README.md) | `FE-05` | Accessible component fundamentals | Foundations | ✅ Completed |
| **Week 5** | [`week-05-tools-structured-ui/`](weeks/week-05-tools-structured-ui/README.md) | `FE-07` | Tool results and structured output in UI | Build (core) | ✅ Completed |
| **Week 5** | [`week-05-error-empty-edge-cases/`](weeks/week-05-error-empty-edge-cases/README.md) | `FE-08` | Error states, empty states, edge cases (Checkpoint 1) | Build (core) | ✅ Completed |
| **Week 6** | [`week-06-testing-pass/`](weeks/week-06-testing-pass/README.md) | `FE-09` | Testing pass (Vitest, RTL, Playwright, CI) | Build (polish) | ✅ Completed |
| **Week 6** | [`week-06-buttons-with-a-brain/`](weeks/week-06-buttons-with-a-brain/README.md) | `FE-AA1` | Buttons with a Brain (Motion & State) | Build+ | ✅ Completed |
| **Week 7** | [`week-07-a11y-perf-audit/`](weeks/week-07-a11y-perf-audit/README.md) | `FE-10` | Accessibility & performance audit | Build (polish) | ✅ Fixes & `AUDIT.md` ready |
| **Week 7** | [`week-07-3d-web-experience/`](weeks/week-07-3d-web-experience/README.md) | `FE-AA2` | Interactive 3D Book Configurator | Build+ | ✅ Completed |
| **Week 7** | [`week-07-shader-hero/`](weeks/week-07-shader-hero/README.md) | `Shader` | Custom GLSL Aurora Hero on `/` | Build+ | ✅ Completed |
| **Week 8** | [`week-08-production-readme/`](weeks/week-08-production-readme/README.md) | `FE-11` | Production deployment & final README (Checkpoint 2) | Submit | ✅ Code & README ready |

> Separate comparison branches from `FE-03` ([`feat/settings-vague`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-vague) and [`feat/settings-structured`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-structured)) remain preserved for review.

---

## License

Licensed under the [MIT License](LICENSE) © 2026 Moustafa Hany Azab.
