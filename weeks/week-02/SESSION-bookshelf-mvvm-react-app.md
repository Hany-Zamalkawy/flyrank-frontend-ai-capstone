# React Session — BookShelf (MVVM App with AI)

- **Reference Session:** [React Frontend Development with AI: From Prompt to Working Feature /w Ishak](https://www.youtube.com/watch?v=pYhYlcmFOwU)
- **Status:** ✅ Completed

## Overview
An original **Book Discovery & Personal Reading List** application mirroring the MVVM architecture (`*Model`, `use*ViewModel`, `*View`) demonstrated in mentor Ishak's MovieApp session, powered by the public Open Library API (with offline fallback catalog) and `localStorage`-backed auth and favorites services.

## Deliverables
- **AI Process & Prompts Log:** [AI_PROCESS.md](../../AI_PROCESS.md)
- **Feature Branch:** [`feat/bookshelf-mvvm`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/bookshelf-mvvm) (merged into `main`)
- **Routes Implemented:**
  - `/books` — Discovery & live search (with deduplication and ≥2-char validation)
  - `/favorites` — Protected reading list (redirects unauthenticated users to `/auth`)
  - `/auth` — Sign In / Create Account with Zod validation

## Source Structure
- Types: [`src/types/`](../../src/types/)
- Services: [`src/services/`](../../src/services/)
- Context: [`src/context/AuthContext.tsx`](../../src/context/AuthContext.tsx)
- Components: [`src/components/Header.tsx`](../../src/components/Header.tsx), [`src/components/BookCard.tsx`](../../src/components/BookCard.tsx)
- MVVM Features: [`src/features/home/`](../../src/features/home/), [`src/features/favorites/`](../../src/features/favorites/), [`src/features/auth/`](../../src/features/auth/)

## Verification
- `npm run typecheck` — passed
- `npm test` — 3 test files / 8 tests passed
- `npm run build` — production build succeeded
