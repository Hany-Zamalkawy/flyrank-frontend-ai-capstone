# Week 4 — FE-06: Streaming AI Chat Interface

- **Phase:** Build (core)
- **Workload:** 6h
- **Status:** ✅ Completed

## Overview
Built **BookShelf AI Concierge** (`/chat`), a streaming AI chat interface powered by **Vercel AI SDK v7** (`streamText`, `createUIMessageStream`, `useChat`, `DefaultChatTransport`) and `@ai-sdk/anthropic`.

- **When `ANTHROPIC_API_KEY` is configured server-side:** Streams live tokens from Claude using `streamText` + `toUIMessageStreamResponse()`.
- **When no key is set (e.g., public preview):** Streams a real token-by-token demo response with multi-turn awareness and full `AbortSignal` support so reviewers can test streaming, **Stop**, **Stop → Send again**, and auto-scroll out of the box.

## Key Deliverables
- **Model & Prompt Config (server-only, ready for FE-07):** [`src/lib/ai/config.ts`](../../src/lib/ai/config.ts)
- **Demo Token Stream Generator:** [`src/lib/ai/demo-stream.ts`](../../src/lib/ai/demo-stream.ts)
- **Streaming Route Handler:** [`src/app/api/chat/route.ts`](../../src/app/api/chat/route.ts) (`POST /api/chat`)
- **Chat UI Component:** [`src/components/chat/ChatInterface.tsx`](../../src/components/chat/ChatInterface.tsx)
- **Streaming-Safe Markdown Renderer:** [`src/lib/chat-markdown.ts`](../../src/lib/chat-markdown.ts) & [`src/components/chat/MessageContent.tsx`](../../src/components/chat/MessageContent.tsx)
- **Chat Page Route:** [`src/app/chat/page.tsx`](../../src/app/chat/page.tsx) (`/chat`)
- **Tests:** [`src/lib/chat-markdown.test.ts`](../../src/lib/chat-markdown.test.ts) & [`src/components/chat/MessageContent.test.tsx`](../../src/components/chat/MessageContent.test.tsx)

## Evaluation Criteria Checklist
- [x] Responses visibly stream token by token
- [x] Stop button aborts mid-stream, keeps partial message, re-enables composer, and supports immediate follow-up sends
- [x] Multi-turn conversation state persists across turns and reloads (`localStorage`)
- [x] API key (`ANTHROPIC_API_KEY`) lives server-side only (never prefixed with `NEXT_PUBLIC_`)
- [x] Smart auto-scroll pins only when at bottom and shows a "Jump to latest" button when scrolled up
- [x] Thinking indicator transitions cleanly into the first streamed token (`prefers-reduced-motion` respected)
- [x] Streaming-safe markdown handles unclosed code fences and dangling bold/inline-code tokens mid-stream
- [x] Usable down to `375px` phone width (`100dvh` layout, sticky composer)
