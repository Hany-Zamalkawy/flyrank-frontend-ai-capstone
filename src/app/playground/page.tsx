import { PlaygroundDemo } from "../../../playground/PlaygroundDemo";

export default function PlaygroundPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          FE-05 · Accessible Component Fundamentals
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          W3C APG Accessibility Playground
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Three interactive components built from scratch with zero component libraries
          (<code>ModalDialog</code>, <code>Tabs</code>, and <code>Disclosure</code>) and tested keyboard-only.
          Compare notes against shadcn/ui in <code>playground/NOTES.md</code>.
        </p>
      </header>

      <PlaygroundDemo />
    </main>
  );
}
