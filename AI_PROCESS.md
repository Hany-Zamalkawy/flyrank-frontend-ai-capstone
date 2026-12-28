# AI-Assisted Development Log — BookShelf (MVVM React Session)

This document records how AI was used to build **BookShelf**, a book discovery and personal reading list application inspired by mentor Ishak's FlyRank AI React session (*"React Frontend Development with AI: From Prompt to Working Feature"*).

## Application Overview

Like the MovieApp demonstrated in the session, **BookShelf** uses **MVVM architecture** (`*Model`, `use*ViewModel`, `*View`) separated cleanly from a service layer and auth context:

- **Discovery Feed (`/books`)**: Loads curated books in parallel (`Promise.all`) from the public Open Library API (with automatic deduplication by `id` and offline fallback catalog), supports live search with trimming and minimum 2-character validation, and redirects unauthenticated users to `/auth` when saving a book.
- **Protected Reading List (`/favorites`)**: Redirects unauthenticated visitors to `/auth`, displays saved books stored per user ID, supports removal, and renders a clear empty state.
- **Authentication (`/auth`)**: Toggleable Sign In / Create Account form validated with `zod`, normalizing email addresses and enforcing ≥6-character passwords.
- **Persistent Navigation (`Header`)**: Shared across all routes with active links, inline search bar, user display name, and logout handling.

## Prompts Used During Development

1. **Architecture & Types**
   > "Design an MVVM React/Next.js application called BookShelf similar to an OMDb + Firebase movie app, but using the Open Library public search API and localStorage-backed services so it runs with zero API keys. Define strict TypeScript interfaces in `src/types/book.ts` and `src/types/auth.ts`."

2. **Service Layer**
   > "Create `src/services/bookService.ts`, `src/services/favoritesService.ts`, and `src/services/authService.ts`. Handle HTTP errors and offline failures in `bookService.ts` by falling back to a curated catalog. Keep localStorage keys scoped per user ID."

3. **Shared Context & UI Components**
   > "Build `AuthContext` (`src/context/AuthContext.tsx`), a persistent `Header` (`src/components/Header.tsx`) with search and auth controls, and a reusable `BookCard` (`src/components/BookCard.tsx`) with cover image fallback, accessible `aria-label`, and `aria-pressed` state."

4. **MVVM Feature Modules & Routes**
   > "Implement `home`, `favorites`, and `auth` under `src/features/` using `*Model.ts`, `use*ViewModel.ts`, and `*View.tsx`. Use `zod` for auth validation (email normalization, ≥6-char password) and follow the rules in `CLAUDE.md` (`htmlFor`/`id`, `noValidate`, `aria-invalid`, `aria-describedby`, `role="alert"`). Wire routes at `/books`, `/favorites`, and `/auth`."

5. **Verification & Tests**
   > "Write Vitest + React Testing Library tests for `homeModel` (query trimming, 2-char minimum, deduplication), `authModel` (email normalization, password length, optional name), and `BookCard` (cover fallback, accessible toggle button). Run `npm run typecheck` and `npm test`."

## How AI Assisted

- **Scaffolding & boilerplate speed**: Generated typed service contracts, MVVM file splits, and accessible Tailwind UI markup in minutes.
- **Consistent convention adherence**: Followed the project-specific rules established in `CLAUDE.md` during FE-03 (`zod` schemas, ARIA attributes, Server/Client boundaries).
- **Test authoring**: Drafted focused unit and component tests covering edge cases rather than only happy paths.

## Manual Improvements, Corrections & Refactoring

After reviewing the AI-generated output, the following concrete improvements were applied:

1. **Domain naming cleanup (`src/features/home/homeModel.ts` & `useHomeViewModel.ts`)**: Renamed a leftover generic function `getMoviesOrBooksByQuery` to `getBooksByQuery` to keep the codebase strictly aligned with the BookShelf domain.
2. **Next.js App Router `Suspense` boundary (`src/app/books/page.tsx`)**: Wrapped `<HomeView />` in a `<Suspense>` boundary because `useHomeViewModel` consumes `useSearchParams()`, ensuring static/production builds succeed without prerender errors.
3. **Graceful cover image fallback (`src/components/BookCard.tsx`)**: Added `imageFailed` state with `onError` handling so broken Open Library cover URLs degrade cleanly to a styled typographic card instead of a broken image icon.
4. **Accessible form error clearing (`src/features/auth/useAuthViewModel.ts`)**: Cleared both field-level and form-level errors on edit and on Login/Register mode toggle so stale error banners never persist after user corrections.
5. **Offline-safe fallback catalog (`src/services/bookService.ts`)**: Verified that `searchBooks()` falls back to `filterFallbackBooks()` on non-200 responses, network errors, or empty results so reviewers can run every flow without external credentials.
