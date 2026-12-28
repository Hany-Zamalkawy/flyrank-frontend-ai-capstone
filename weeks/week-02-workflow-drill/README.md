# Week 2 — FE-03: The AI-Assisted Workflow Drill

- **Phase:** Foundations
- **Workload:** 4h
- **Status:** ✅ Completed

## Objectives
Build the **Profile & Notification Settings** form twice from the same base commit (`32a30e4`):
1. **Round 1 (`feat/settings-vague`)**: One vague sentence prompt, accepted as-is.
2. **Round 2 (`feat/settings-structured`)**: Precise prompt with file boundaries, Zod constraints, accessibility requirements, edge cases, and Vitest verification loop.
3. Diff both branches and write a 300–500 word comparison report (`WORKFLOW.md`).
4. Update `CLAUDE.md` with at least three concrete, testable project rules.

## Branches & Deliverables
- **Comparison Report:** [WORKFLOW.md](../../WORKFLOW.md) (391 words)
- **Updated Rules:** [CLAUDE.md](../../CLAUDE.md#project-specific-rules-learned-from-fe-03) (4 reviewable rules)
- **Round 1 Branch (Vague):** [`feat/settings-vague`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-vague) (`e28a53e`)
- **Round 2 Branch (Structured):** [`feat/settings-structured`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-structured) (`35af2a5`)
- **Side-by-Side Diff:** [Compare Branches on GitHub](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/compare/feat/settings-vague...feat/settings-structured)

## Diff Summary
```text
src/app/settings/page.tsx            | 121 +++----------------
src/components/SettingsForm.test.tsx | 106 ++++++++++++++++
src/components/SettingsForm.tsx      | 227 +++++++++++++++++++++++++++++++++++
src/lib/settings-schema.ts           |  65 ++++++++++
4 files changed, 416 insertions(+), 103 deletions(-)
```

## Key Mistakes Caught in Round 1
- `if (!name)` accepted whitespace-only strings (`"   "`).
- Weak email regex `/^\S+@\S+$/` accepted `"foo@bar"`.
- `website.startsWith("http")` accepted `"http://"` instead of validating with `new URL()`.
- Missing `htmlFor`/`id` bindings, `noValidate`, `aria-invalid`, `aria-describedby`, and `role="alert"`.
