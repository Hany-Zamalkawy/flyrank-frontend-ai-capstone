# Week 6 — FE-09: Testing Pass

- **Phase:** Build (polish)
- **Workload:** 5h
- **Status:** ✅ Completed (CI runs automatically on push to `main`)

## Deliverables
- **Vitest + React Testing Library Config:** [`vitest.config.ts`](../../vitest.config.ts), [`vitest.setup.ts`](../../vitest.setup.ts)
- **Chat Lifecycle State Tests (mocked `useChat`, zero real API calls):**
  - [`src/components/chat/ChatInterface.states.test.tsx`](../../src/components/chat/ChatInterface.states.test.tsx) (`submitted`/pending, `streaming` text + tool parts + `Stop`, `error` + `Retry last message`)
  - [`src/components/chat/ChatInterface.error.test.tsx`](../../src/components/chat/ChatInterface.error.test.tsx)
  - [`src/components/chat/MessageContent.test.tsx`](../../src/components/chat/MessageContent.test.tsx)
- **Tool Result Component & Schema Tests:**
  - [`src/components/chat/ToolResultCard.test.tsx`](../../src/components/chat/ToolResultCard.test.tsx)
  - [`src/lib/ai/tools.test.ts`](../../src/lib/ai/tools.test.ts)
- **Validated Form Component Tests:**
  - [`src/features/auth/AuthView.test.tsx`](../../src/features/auth/AuthView.test.tsx)
- **Playwright E2E Primary Flow:**
  - [`playwright.config.ts`](../../playwright.config.ts)
  - [`e2e/primary-flow.spec.ts`](../../e2e/primary-flow.spec.ts)
- **GitHub Actions CI Workflow:**
  - [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (runs `typecheck`, `npm test`, `npm run build`, and Playwright Chromium E2E on every push and PR)

## Evaluation Criteria Checklist
- [x] Over 6 meaningful component tests querying by accessible role/label (zero `data-testid`s)
- [x] Chat tested across pending (`submitted`), `streaming`, and `error` states with mocked AI hook
- [x] Playwright E2E walks the primary flow (`/ -> /chat -> tool result -> mid-stream error -> /playground -> /books`)
- [x] GitHub Actions CI workflow runs typecheck, Vitest, build, and Playwright on push
