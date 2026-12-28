# Week 5 — FE-07: Tool Results and Structured Output in the UI

- **Phase:** Build (core)
- **Workload:** 5h
- **Status:** ✅ Completed

## Overview
Extended **BookShelf AI Concierge** (`/chat`) with two server-side Zod-typed AI tools (`searchBooksCatalog` and `buildReadingPlan`) and a distinct 4-state generative UI renderer (`ToolResultCard.tsx`).

## Deliverables
- **Tool Definitions (Zod schemas + executors):** [`src/lib/ai/tools.ts`](../../src/lib/ai/tools.ts)
- **Streaming Route Handler (registers tools + `stepCountIs(3)`):** [`src/app/api/chat/route.ts`](../../src/app/api/chat/route.ts)
- **Keyless Demo Tool Streamer:** [`src/lib/ai/demo-stream.ts`](../../src/lib/ai/demo-stream.ts)
- **4-State Tool UI Component (+ SVG Charts):** [`src/components/chat/ToolResultCard.tsx`](../../src/components/chat/ToolResultCard.tsx)
- **Tests:** [`src/lib/ai/tools.test.ts`](../../src/lib/ai/tools.test.ts) & [`src/components/chat/ToolResultCard.test.tsx`](../../src/components/chat/ToolResultCard.test.tsx)

## Four Distinct Tool Part States
1. **`input-streaming`**: Muted dashed skeleton answering *"What tool is being prepared?"*
2. **`input-available`**: Active indigo strip showing exact validated parameter chips
3. **`output-available`**: Real domain UI components — book cards + SVG decade bar chart (`searchBooksCatalog`), or weekly roadmap + SVG hours chart (`buildReadingPlan`)
4. **`output-error`**: Designed red recovery card with explanation, **`Retry with safe query`** button, and `/books` fallback link (trigger anytime with `"Simulate a tool error to test recovery"`)

## Tool Contracts
See the **AI Tool Contracts (`FE-07`)** section in the root [`README.md`](../../README.md#ai-tool-contracts-fe-07).
