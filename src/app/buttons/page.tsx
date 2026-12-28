import { ButtonsDemo } from "@/components/motion/ButtonsDemo";

export default function ButtonsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          FE-AA1 · Motion &amp; State Micro-interactions
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Buttons with a Brain
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Two reusable buttons built on one compositor-friendly motion system
          (<code>transform</code> + <code>opacity</code> only, zero layout thrash,
          interruptible, keyboard accessible, and <code>prefers-reduced-motion</code> safe).
        </p>
      </header>

      <ButtonsDemo />
    </main>
  );
}
