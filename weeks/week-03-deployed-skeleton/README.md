# Week 3 — FE-04: Capstone Skeleton, Deployed

- **Phase:** Foundations
- **Workload:** 4h
- **Status:** 🟡 Ready for Vercel connection & Preview URL

## Objectives
1. Scaffold routes, root layout, responsive navigation, and placeholder pages for every screen in the spec (Server Components by default).
2. Configure Tailwind CSS v4 with base design tokens.
3. Set up `.env.example` structure with zero committed secrets.
4. Add a health-check page that renders live fetched data.
5. Connect the repo to Vercel for preview deployments on every push.

## Key Files & Routes
- **Design Tokens:** [`src/app/globals.css`](../../src/app/globals.css) (`@theme`)
- **Env Config:** [`.env.example`](../../.env.example), [`src/lib/env.ts`](../../src/lib/env.ts)
- **Health Check:** [`src/lib/health.ts`](../../src/lib/health.ts), [`src/app/api/health/route.ts`](../../src/app/api/health/route.ts), [`src/app/health/page.tsx`](../../src/app/health/page.tsx)
- **Responsive Navigation:** [`src/components/Header.tsx`](../../src/components/Header.tsx) (mobile menu at `375px`, full bar at `1280px`)
- **Spec Routes:**
  - `/` — Capstone Hub (`Server Component`)
  - `/books` — Discovery Feed (`Client Interactive`)
  - `/books/[id]` — Book Detail Placeholder (`Server Component`)
  - `/favorites` — Protected Reading List (`Client Interactive`)
  - `/auth` — Sign In / Register (`Client Interactive`)
  - `/settings` — Settings Placeholder (`Server Component`)
  - `/health` — Health Check UI (`Server Component`)
  - `/api/health` — Health Check JSON (`Route Handler`)

## Verification
- `npm run typecheck` — passed
- `npm test` — 4 test files / 10 tests passed
- `npm run build` — compiled all 9 routes with zero errors

## Deployment Checklist (Vercel)
- [ ] Import `Hany-Zamalkawy/flyrank-frontend-ai-capstone` at https://vercel.com/new
- [ ] Confirm automatic preview URLs build on push
- [ ] Add live `*.vercel.app` URL to root [`README.md`](../../README.md) and here
