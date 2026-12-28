# FlyRank AI — Frontend AI Engineering Capstone

Capstone repository for the **FlyRank AI Frontend AI Engineering** track.

## Weekly Assignments

All weekly tasks are organized under [`weeks/`](weeks/README.md) while keeping the Next.js app at the repository root for zero-config Vercel deployments.

| Week | Folder | Code | Assignment | Phase | Deliverables / Links | Status |
| --- | --- | --- | --- | --- | --- | --- |
| **Week 1** | [`week-01-setup/`](weeks/week-01-setup/README.md) | `FE-01` | Environment and AI toolchain | Setup | [README.md](README.md) · [CLAUDE.md](CLAUDE.md) · [LICENSE](LICENSE) · [`.gitignore`](.gitignore) | ✅ Completed |
| **Week 2** | [`week-02-workflow-drill/`](weeks/week-02-workflow-drill/README.md) | `FE-03` | The AI-assisted workflow drill | Foundations | [WORKFLOW.md](WORKFLOW.md) · [Updated Rules (`CLAUDE.md`)](CLAUDE.md#project-specific-rules-learned-from-fe-03) · [`feat/settings-vague`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-vague) · [`feat/settings-structured`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-structured) · [Branch Diff](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/compare/feat/settings-vague...feat/settings-structured) | ✅ Completed |
| **React Session** | [`react-session-bookshelf/`](weeks/react-session-bookshelf/README.md) | `Session` | BookShelf — MVVM React App with AI (inspired by mentor Ishak's MovieApp) | Applied Build | [AI_PROCESS.md](AI_PROCESS.md) · [`feat/bookshelf-mvvm`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/bookshelf-mvvm) · Routes: `/books`, `/favorites`, `/auth` | ✅ Completed |
| **Week 3** | [`week-03-deployed-skeleton/`](weeks/week-03-deployed-skeleton/README.md) | `FE-04` | Capstone skeleton, deployed | Foundations | Routes: `/`, `/books`, `/books/[id]`, `/favorites`, `/auth`, `/settings`, `/health`, `/api/health` · [`.env.example`](.env.example) · Design tokens in [`src/app/globals.css`](src/app/globals.css) | 🟡 Ready for Vercel connect |
| **Week 4** | [`week-04-streaming-chat/`](weeks/week-04-streaming-chat/README.md) | `FE-06` | Streaming AI chat interface | Build (core) | [`/chat`](src/app/chat/page.tsx) · [`POST /api/chat`](src/app/api/chat/route.ts) · [`src/lib/ai/config.ts`](src/lib/ai/config.ts) · [`ChatInterface.tsx`](src/components/chat/ChatInterface.tsx) | ✅ Completed |
| **Week 4** | [`week-04-accessible-components/`](weeks/week-04-accessible-components/README.md) | `FE-05` | Accessible component fundamentals | Foundations | [`playground/`](playground/) · [`playground/NOTES.md`](playground/NOTES.md) · [`/playground`](src/app/playground/page.tsx) | ✅ Completed |
| **Week 5** | [`week-05-tools-structured-ui/`](weeks/week-05-tools-structured-ui/README.md) | `FE-07` | Tool results and structured output in UI | Build (core) | [`src/lib/ai/tools.ts`](src/lib/ai/tools.ts) · [`ToolResultCard.tsx`](src/components/chat/ToolResultCard.tsx) · Live at [`/chat`](src/app/chat/page.tsx) | ✅ Completed |
| **Week 5** | [`week-05-error-empty-edge-cases/`](weeks/week-05-error-empty-edge-cases/README.md) | `FE-08` | Error states, empty states, edge cases (Checkpoint 1) | Build (core) | [`FAILURE_MATRIX.md`](weeks/week-05-error-empty-edge-cases/FAILURE_MATRIX.md) · [`error.tsx`](src/app/error.tsx) · [`loading.tsx`](src/app/chat/loading.tsx) · Sabotage tests | ✅ Completed |
| **Week 6** | [`week-06-testing-pass/`](weeks/week-06-testing-pass/README.md) | `FE-09` | Testing pass | Build (polish) | [`ci.yml`](.github/workflows/ci.yml) · [`e2e/primary-flow.spec.ts`](e2e/primary-flow.spec.ts) · [`ChatInterface.states.test.tsx`](src/components/chat/ChatInterface.states.test.tsx) · [`AuthView.test.tsx`](src/features/auth/AuthView.test.tsx) | ✅ Completed |
| **Week 6** | [`week-06-buttons-with-a-brain/`](weeks/week-06-buttons-with-a-brain/README.md) | `FE-AA1` | Buttons with a Brain (Motion & State) | Build+ | [`/buttons`](src/app/buttons/page.tsx) · [`StatefulButton.tsx`](src/components/motion/StatefulButton.tsx) · [`ButtonsDemo.tsx`](src/components/motion/ButtonsDemo.tsx) | ✅ Completed |
| **Week 7** | [`week-07-a11y-perf-audit/`](weeks/week-07-a11y-perf-audit/README.md) | `FE-10` | Accessibility & performance audit | Build (polish) | [`AUDIT.md`](AUDIT.md) · Skip link · AI `aria-live` · WCAG AA fixes | ✅ Fixes & `AUDIT.md` ready |
| **Week 7** | [`week-07-3d-web-experience/`](weeks/week-07-3d-web-experience/README.md) | `FE-AA2` | Interactive 3D Book Configurator | Build+ | [`/3d`](src/app/3d/page.tsx) · [`BookScene3D.tsx`](src/components/three/BookScene3D.tsx) · [`BookViewerExperience.tsx`](src/components/three/BookViewerExperience.tsx) | ✅ Completed |
| **Week 7** | [`week-07-shader-hero/`](weeks/week-07-shader-hero/README.md) | `Shader` | Custom GLSL Aurora Hero | Build+ | [`/`](src/app/page.tsx) · [`auroraHero.glsl.ts`](src/shaders/auroraHero.glsl.ts) · [`ShaderHero.tsx`](src/components/hero/ShaderHero.tsx) | ✅ Completed |

## Deployment (Vercel)

- **Repository:** https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone
- **Environment variables:** Copy `.env.example` to `.env.local` locally or configure the same keys in **Vercel → Project Settings → Environment Variables**. No secrets are committed to the repo.
- **Health check endpoints:** `/health` (Server Component UI) and `/api/health` (JSON status handler).
- **Preview URL:** Add your live `*.vercel.app` URL here after importing the repo into Vercel.

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components by default)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + `@theme` design tokens
- **Architecture:** MVVM (`*Model`, `use*ViewModel`, `*View`) + Service Layer + React Context
- **AI SDK:** Vercel AI SDK (`ai`, `@ai-sdk/react`, `@ai-sdk/anthropic`) with server-only `ANTHROPIC_API_KEY` and demo streaming fallback
- **Validation:** Zod
- **Testing:** Vitest & React Testing Library
- **AI Toolchain:** Cursor IDE / Claude Code CLI

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS — verified with `v24.11.0`)
- [Git](https://git-scm.com/) (verified with `2.56.1.windows.2`)
- [Claude Code](https://code.claude.com/docs/en/overview) CLI or [Cursor](https://cursor.com/docs)

## Getting Started

```bash
git clone https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone.git
cd flyrank-frontend-ai-capstone
cp .env.example .env.local
npm install
npm run dev
```

Visit:
- `http://localhost:3000` — Capstone hub (all routed screens)
- `http://localhost:3000/chat` — Streaming AI Reading Concierge (`FE-06`)
- `http://localhost:3000/books` — BookShelf discovery & live search
- `http://localhost:3000/books/clean-code` — Book detail placeholder (`Server Component`)
- `http://localhost:3000/favorites` — Protected reading list
- `http://localhost:3000/auth` — Sign in / Create account (local demo auth)
- `http://localhost:3000/settings` — Settings screen skeleton (`Server Component`)
- `http://localhost:3000/health` — Live server-fetched health check UI
- `http://localhost:3000/api/health` — Health check JSON endpoint

### Verification Commands

```bash
npm run typecheck   # TypeScript strict type checking
npm test            # Run Vitest unit & component tests
npm run test:e2e    # Run Playwright E2E primary flow test
npm run build       # Production Next.js build
```

## AI Tool Contracts (`FE-07`)

Defined in [`src/lib/ai/tools.ts`](src/lib/ai/tools.ts) with Zod schemas (`.describe()` on every field) and rendered through all four states (`input-streaming`, `input-available`, `output-available`, `output-error`) by [`ToolResultCard.tsx`](src/components/chat/ToolResultCard.tsx).

### 1. `searchBooksCatalog`
- **Input Schema (Zod):**
  - `query`: `string` (trimmed, `min: 2`, `max: 100`) — Topic, title, or author to search.
  - `limit`: `number` (int, `min: 1`, `max: 6`, default `4`) — Maximum books returned.
- **Return Shape (`SearchBooksOutput`):**
  ```ts
  {
    query: string;
    source: "open-library" | "fallback-catalog";
    totalReturned: number;
    books: Book[];
    decadeBreakdown: Array<{ label: string; count: number }>;
  }
  ```
- **Error Trigger (for review):** Queries containing `simulate-error`, `trigger-error`, or `tool error` throw a descriptive timeout error rendered via the `output-error` recovery card.

### 2. `buildReadingPlan`
- **Input Schema (Zod):**
  - `goal`: `string` (trimmed, `min: 2`, `max: 120`) — Learning goal or topic.
  - `weeks`: `number` (int, `min: 2`, `max: 6`, default `4`) — Number of weekly milestones.
- **Return Shape (`BuildReadingPlanOutput`):**
  ```ts
  {
    goal: string;
    totalWeeks: number;
    totalHours: number;
    items: Array<{
      week: number;
      title: string;
      author: string;
      focus: string;
      estimatedHours: number;
    }>;
  }
  ```

## AI-Assisted Workflow & Conventions

- **`CLAUDE.md`**: Documents the project stack, architecture, coding standards, and concrete review rules learned during the internship.
- **`WORKFLOW.md`**: Compares vague vs. structured AI prompting across correctness, accessibility, edge cases, and review effort (FE-03).
- **`AI_PROCESS.md`**: Records the prompts used, AI assistance, and manual refactoring performed while building BookShelf.
- **Commits**: All commits follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `style:`).

## Repository Structure

```text
.
├── .env.example
├── .gitignore
├── AI_PROCESS.md
├── AUDIT.md
├── CLAUDE.md
├── LICENSE
├── README.md
├── WORKFLOW.md
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── src/
│   ├── app/
│   │   ├── api/health/route.ts
│   │   ├── auth/page.tsx
│   │   ├── books/
│   │   │   ├── [id]/page.tsx
│   │   │   └── page.tsx
│   │   ├── favorites/page.tsx
│   │   ├── globals.css
│   │   ├── health/page.tsx
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── page.tsx
│   │   └── settings/page.tsx
│   ├── components/
│   │   ├── BookCard.test.tsx
│   │   ├── BookCard.tsx
│   │   └── Header.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── features/
│   │   ├── auth/          # authModel, useAuthViewModel, AuthView, authModel.test
│   │   ├── favorites/     # favoritesModel, useFavoritesViewModel, FavoritesView
│   │   └── home/          # homeModel, useHomeViewModel, HomeView, homeModel.test
│   ├── lib/
│   │   ├── env.ts
│   │   ├── health.test.ts
│   │   └── health.ts
│   ├── services/
│   │   ├── authService.ts
│   │   ├── bookService.ts
│   │   └── favoritesService.ts
│   └── types/
│       ├── auth.ts
│       └── book.ts
├── tsconfig.json
├── vitest.config.ts
├── vitest.setup.ts
└── weeks/
    ├── README.md
    ├── react-session-bookshelf/
    ├── week-01-setup/
    ├── week-02-workflow-drill/
    ├── week-03-deployed-skeleton/
    ├── week-04-accessible-components/
    ├── week-04-streaming-chat/
    ├── week-05-error-empty-edge-cases/
    ├── week-05-tools-structured-ui/
    ├── week-06-buttons-with-a-brain/
    ├── week-06-testing-pass/
    ├── week-07-3d-web-experience/
    ├── week-07-a11y-perf-audit/
    └── week-07-shader-hero/
```

> The FE-03 settings form comparison branches (`feat/settings-vague` and `feat/settings-structured`) remain separate for direct review.

## License

This project is licensed under the [MIT License](LICENSE).
