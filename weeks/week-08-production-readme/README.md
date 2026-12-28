# Week 8 — FE-11: Production Deployment & README (Checkpoint 2)

- **Phase:** Submit (Build polish)
- **Workload:** 3h
- **Status:** ✅ Production hardening & final README completed (ready for Vercel Production URL)

## Production Hygiene Implemented
- **Server-side Rate Limiting:** [`src/lib/ai/rate-limit.ts`](../../src/lib/ai/rate-limit.ts) — sliding-window per-IP limiter (`20 req / 60s`), returning HTTP `429` with `Retry-After`, `X-RateLimit-Limit`, and `X-RateLimit-Remaining`. Tested in [`src/lib/ai/rate-limit.test.ts`](../../src/lib/ai/rate-limit.test.ts).
- **Streaming Timeout Guard:** `export const maxDuration = 30;` on [`src/app/api/chat/route.ts`](../../src/app/api/chat/route.ts).
- **Payload Caps:** Max `30` messages, `4,000` chars per message, and `24,000` combined chars (returns HTTP `413` before hitting the model).
- **Security Headers:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Frame-Options: DENY` in [`next.config.ts`](../../next.config.ts) (`poweredByHeader: false`).
- **Final Recruiter-Ready README:** Root [`README.md`](../../README.md) with Mermaid architecture diagram, env var table, clone/run guide, tool contracts, engineering trade-offs, and specific AI-usage retrospective.

## Cross-Browser & Production Promotion Checklist
- [ ] Promote latest `main` deployment in Vercel to **Production**
- [ ] Confirm env vars in Vercel (`NEXT_PUBLIC_APP_ENV=production`, optional `ANTHROPIC_API_KEY`)
- [ ] Smoke-test full flow on **Chrome**, **Firefox**, **Safari**, and **Mobile Safari (375px)**
  - `/` shader hero renders smoothly (static fallback under reduced motion)
  - `/chat` streams tokens, renders tool cards + charts, Stop/Retry works, and rate-limit sabotage returns calm 429 card
  - `/3d` orbits smoothly with touch/mouse and Static View toggles cleanly
  - `/books`, `/favorites`, `/auth`, `/playground`, `/buttons`, `/health` load with zero console errors
- [ ] Paste live Production URL into root [`README.md`](../../README.md) and submit Checkpoint 2
