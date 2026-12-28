# FlyRank AI — Frontend AI Engineering Capstone

Capstone repository for the **FlyRank AI Frontend AI Engineering** track.

## Weekly Assignments

| Week | Code | Assignment | Phase | Deliverables / Links | Status |
| --- | --- | --- | --- | --- | --- |
| **Week 1** | `FE-01` | Environment and AI toolchain | Setup | [README.md](README.md) · [CLAUDE.md](CLAUDE.md) · [LICENSE](LICENSE) · [`.gitignore`](.gitignore) | ✅ Completed |
| **Week 2** | `FE-03` | The AI-assisted workflow drill | Foundations | [WORKFLOW.md](WORKFLOW.md) · [Updated Rules (`CLAUDE.md`)](CLAUDE.md#project-specific-rules-learned-from-fe-03) · [`feat/settings-vague`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-vague) · [`feat/settings-structured`](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-structured) · [Branch Diff](https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/compare/feat/settings-vague...feat/settings-structured) | ✅ Completed |

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Validation:** Zod
- **Testing:** Vitest & React Testing Library
- **AI Toolchain:** Cursor IDE / Claude Code CLI

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS — verified with `v24.11.0`)
- [Git](https://git-scm.com/) (verified with `2.56.1.windows.2`)
- [Claude Code](https://code.claude.com/docs/en/overview) CLI or [Cursor](https://cursor.com/docs)

## Getting Started

```bash
git clone https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone.git
cd flyrank-frontend-ai-capstone
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # TypeScript strict type checking
npm test            # Run Vitest unit & component tests (on feature branches)
npm run build       # Production Next.js build
```

## AI-Assisted Workflow & Conventions

- **`CLAUDE.md`**: Documents the project stack, architecture, coding standards, and concrete review rules learned during the internship.
- **`WORKFLOW.md`**: Compares vague vs. structured AI prompting across correctness, accessibility, edge cases, and review effort.
- **Commits**: All commits follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `style:`).

## Repository Structure

```text
.
├── .gitignore
├── CLAUDE.md
├── LICENSE
├── README.md
├── WORKFLOW.md
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── src/
│   └── app/
│       ├── globals.css
│       ├── layout.tsx
│       └── page.tsx
├── tsconfig.json
├── vitest.config.ts
└── vitest.setup.ts
```

> Feature branch implementations (`src/lib/settings-schema.ts`, `src/components/SettingsForm.tsx`, `src/components/SettingsForm.test.tsx`, `src/app/settings/page.tsx`) live on their respective Week 2 branches (`feat/settings-vague` and `feat/settings-structured`).

## License

This project is licensed under the [MIT License](LICENSE).
