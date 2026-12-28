# CLAUDE.md

This file provides guidance to AI coding assistants (Claude Code) working in this repository.

## Project Overview

- **Project:** FlyRank AI — Frontend AI Engineering Capstone
- **Repository:** `flyrank-frontend-ai-capstone`
- **Track:** Frontend AI Engineering (FlyRank AI Internship)
- **Current Phase:** Setup (`FE-01`: Environment and AI toolchain)

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode enabled)
- **Styling:** Tailwind CSS (utility-first, responsive, accessible)
- **Runtime:** Node.js LTS (`v24.11.0`)
- **Package Manager:** `npm`
- **AI Toolchain:** Claude Code CLI

## Coding Conventions

### TypeScript
- Use strict typing; avoid `any` (prefer `unknown` and type narrowing).
- Define clear `interface` or `type` definitions for component props and API payloads.
- Export named components and helpers; reserve default exports for Next.js route files (`page.tsx`, `layout.tsx`, etc.).

### React & Next.js
- Prefer **Server Components** by default; add `'use client'` only when interactivity, browser APIs, or React state/effects are required.
- Keep components small, focused, and reusable.
- Colocate route-specific components near their routes; place shared UI components in `src/components/`.
- Follow semantic HTML and accessibility best practices (ARIA attributes, keyboard navigation, color contrast, proper heading hierarchy).

### Styling
- Use Tailwind CSS utility classes directly in JSX.
- Build mobile-first responsive layouts.
- Keep design tokens consistent via CSS variables / Tailwind theme configuration.

### Code Quality & Formatting
- Keep functions short, pure where possible, and self-documenting.
- Handle loading, empty, and error states explicitly in UI components.
- Never commit secrets, API keys, or `.env*.local` files.

## Project Structure (Planned)

```text
src/
  app/            # Next.js App Router pages, layouts, and route handlers
  components/     # Shared, reusable UI components
  lib/            # Utilities, helpers, and API clients
  types/          # Shared TypeScript interfaces and types
public/           # Static assets
```

## Git & Commit Conventions

This repository follows **Conventional Commits 1.0.0**:

```text
<type>[optional scope]: <short imperative description>
```

Allowed types:
- `feat`: new user-facing feature
- `fix`: bug fix
- `docs`: documentation changes
- `style`: formatting/whitespace changes (no logic changes)
- `refactor`: code restructuring without changing behavior
- `test`: adding or updating tests
- `chore`: tooling, config, dependencies, or maintenance

Rules:
- Use present-tense imperative mood (e.g., `add`, `update`, `fix`, not `added`).
- Keep commit messages concise, focused, and atomic (one logical change per commit).

## Workflow Guidelines for AI Assistants

1. Read relevant files and understand existing patterns before making edits.
2. Keep changes minimal and strictly scoped to the current task.
3. Explain architectural trade-offs briefly when introducing new dependencies or patterns.
4. Run available checks (`lint`, `typecheck`, `build`, `test`) after code changes once project scaffolding is added.
5. Update `README.md` or this file whenever stack, scripts, or project conventions change.

## Project-Specific Rules (Learned from FE-03)

These rules are mandatory and review-checked on every PR:

1. **Schema-based form validation only**: Validate form inputs with a shared `zod` schema in `src/lib/*-schema.ts` using `.trim()` on text fields and `new URL()` protocol allow-listing (`http:`/`https:`) for URLs. Never use ad-hoc inline regexes (e.g., `/^\S+@\S+$/`) or raw truthiness checks (`if (!value)`) inside submit handlers.
2. **Accessible form contract**: Every form control must pair `<label htmlFor="...">` with a matching `id`, set `noValidate` on `<form>`, mark invalid fields with `aria-invalid` + `aria-describedby`, render errors with `role="alert"`, and announce save confirmations with `role="status" aria-live="polite"`.
3. **Dirty, submit, and reset state**: Interactive forms must track `isDirty` and `isSubmitting`, disable submit/reset controls appropriately to prevent double submissions, clear prior success banners on the next field edit, and provide a `Reset` button that restores the last saved values and clears errors.
4. **Server/Client split + tests**: Keep `src/app/**/page.tsx` as a Server Component that delegates interactive forms to `src/components/`, and ship Vitest + React Testing Library tests (`*.test.tsx`) covering whitespace rejection, invalid email/URL cases, successful submit, and reset behavior.

