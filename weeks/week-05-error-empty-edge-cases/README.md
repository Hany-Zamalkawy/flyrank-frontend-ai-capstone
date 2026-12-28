# Week 5 — FE-08: Error States, Empty States, Edge Cases (Checkpoint 1)

- **Phase:** Build (core)
- **Workload:** 4h
- **Status:** ✅ Completed (ready for Checkpoint 1 screenshots/URL)

## Deliverables
- **Full Failure & Sabotage Matrix:** [`FAILURE_MATRIX.md`](FAILURE_MATRIX.md)
- **Route Error Boundaries:** [`src/app/error.tsx`](../../src/app/error.tsx), [`src/app/chat/error.tsx`](../../src/app/chat/error.tsx), [`src/app/global-error.tsx`](../../src/app/global-error.tsx)
- **Layout-Matched Skeletons:** [`src/app/chat/loading.tsx`](../../src/app/chat/loading.tsx), [`src/app/books/loading.tsx`](../../src/app/books/loading.tsx)
- **Hardened Chat UX & Sabotage Hooks:** [`src/components/chat/ChatInterface.tsx`](../../src/components/chat/ChatInterface.tsx), [`src/app/api/chat/route.ts`](../../src/app/api/chat/route.ts), [`src/lib/ai/demo-stream.ts`](../../src/lib/ai/demo-stream.ts)
- **Automated Sabotage Tests:** [`src/app/api/chat/route.test.ts`](../../src/app/api/chat/route.test.ts), [`src/components/chat/ChatInterface.error.test.tsx`](../../src/components/chat/ChatInterface.error.test.tsx)

## Evaluation Criteria Checklist
- [x] Primary flow (`/chat` + `/books`) works end to end
- [x] Mid-stream failure preserves partial output and shows a calm error with double-click-safe single-message retry (`regenerate()`)
- [x] Empty states guide the user to actionable next steps
- [x] No console errors on happy path
- [x] HTTP `429`, malformed JSON (`400`), offline state, slow response (> 3s), and mobile Safari quirks handled explicitly
