# FE-03 Workflow Drill: Vague vs. Structured Prompting

This report compares two independent implementations of the **Profile & Notification Settings** form built from the same base commit (`32a30e4`).

- **Round 1 (`feat/settings-vague`)**: One-sentence prompt — *"build a settings form with validation."*
- **Round 2 (`feat/settings-structured`)**: Structured prompt specifying file boundaries (`src/lib/settings-schema.ts`, `src/components/SettingsForm.tsx`, `src/app/settings/page.tsx`), `zod` validation rules, accessibility attributes, edge cases, and a verification step requiring Vitest tests to pass.

## Diff Summary

`git diff --stat feat/settings-vague..feat/settings-structured`:

```text
src/app/settings/page.tsx            | 121 +++----------------
src/components/SettingsForm.test.tsx | 106 ++++++++++++++++
src/components/SettingsForm.tsx      | 227 +++++++++++++++++++++++++++++++++++
src/lib/settings-schema.ts           |  65 ++++++++++
4 files changed, 416 insertions(+), 103 deletions(-)
```

## Comparison by Criterion

### Correctness & Edge Cases
In Round 1 (`src/app/settings/page.tsx`), validation lived inline inside `handleSubmit`. That produced three concrete bugs caught during review:

1. **`if (!name)` accepted whitespace-only input** (`"   "` passed as a valid display name).
2. **`!/^\S+@\S+$/.test(email)` accepted `"foo@bar"`** with no domain extension.
3. **`!website.startsWith("http")` accepted malformed strings like `"http://"`** instead of parsing with `new URL()`.

Round 2 extracted `settingsSchema` into `src/lib/settings-schema.ts` using `zod`: `.trim().min(2)` rejects whitespace-only names, `.email()` validates full addresses, and `optionalHttpUrlSchema` parses non-empty URLs via `new URL()` allowing only `http:` and `https:` protocols (blocking `javascript:alert(1)`).

### Accessibility
Round 1 rendered bare `<label>` elements with no `htmlFor`/`id` bindings, placed the notification checkbox next to a `<span>` rather than a `<label>`, omitted `noValidate` on `<form>`, and displayed errors as plain `<p>` tags. Round 2 wires every input with `htmlFor`/`id`, adds `aria-invalid`, `aria-describedby`, and `role="alert"` on error messages, announces saves via `role="status" aria-live="polite"`, and keeps `src/app/settings/page.tsx` as a Server Component.

### UX & State Management
Round 1 had no dirty tracking, no `Reset` button, no `isSubmitting` guard against double clicks, and left `"Settings saved!"` visible after subsequent edits. Round 2 tracks `isDirty` against `savedValues`, disables `Save Changes`/`Reset` when clean or submitting, clears status banners on any field edit, and adds a live `{values.bio.length}/160` counter.

### Review Effort & Verification
Round 1 looked faster upfront (one quick file) but required manual auditing and a full rewrite to reach production quality. Round 2 took slightly longer to prompt, yet shipped **6 passing Vitest + React Testing Library tests** (`src/components/SettingsForm.test.tsx`) and passed `npm run typecheck` on the first verification loop—making it noticeably faster end-to-end.

## Key Takeaway
Vague prompts optimize for first-draft speed; structured prompts with explicit constraints, file references, and automated verification optimize for finished, review-ready code.
