import { BookViewerExperience } from "@/components/three/BookViewerExperience";

export default function ThreeDPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          FE-AA2 · First 3D Experience on the Web
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Interactive 3D Book Configurator
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Procedural Three.js hardcover book integrated into BookShelf with
          zero external GLB payload, lazy-loaded via <code>next/dynamic</code>,
          touch-friendly orbit controls, and an accessible static fallback.
        </p>
      </header>

      <BookViewerExperience />
    </main>
  );
}
