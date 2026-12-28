import Link from "next/link";

const SPEC_SCREENS = [
  {
    href: "/chat",
    title: "AI Reading Concierge",
    description: "Streaming token-by-token chat with Stop, auto-scroll, and persistence.",
    mode: "Client Interactive",
  },
  {
    href: "/playground",
    title: "Accessibility Playground",
    description: "Hand-built Modal, Tabs, and Disclosure vs. shadcn/ui notes (FE-05).",
    mode: "Client Interactive",
  },
  {
    href: "/buttons",
    title: "Buttons with a Brain",
    description: "Compositor-only motion & state button system with live simulator (FE-AA1).",
    mode: "Client Interactive",
  },
  {
    href: "/3d",
    title: "3D Book Configurator",
    description: "Lazy-loaded Three.js hardcover viewer with material & cover controls (FE-AA2).",
    mode: "Client Interactive",
  },
  {
    href: "/books",
    title: "Discover Books",
    description: "Browse curated titles and search Open Library live.",
    mode: "Client Interactive",
  },
  {
    href: "/books/clean-code",
    title: "Book Detail",
    description: "Dynamic detail route placeholder for full metadata & notes.",
    mode: "Server Component",
  },
  {
    href: "/favorites",
    title: "My Reading List",
    description: "Protected route storing saved books per authenticated user.",
    mode: "Client Interactive",
  },
  {
    href: "/auth",
    title: "Sign In / Register",
    description: "Local demo authentication with Zod schema validation.",
    mode: "Client Interactive",
  },
  {
    href: "/settings",
    title: "Settings",
    description: "Skeleton placeholder for profile, notifications, and privacy.",
    mode: "Server Component",
  },
  {
    href: "/health",
    title: "System Health",
    description: "Live server-fetched API status, latency, and route inventory.",
    mode: "Server Component",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <section className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
          FlyRank AI · Frontend AI Engineering Capstone
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          BookShelf — Discover &amp; Save Books
        </h1>
        <p className="mt-4 text-sm text-slate-600 sm:text-base">
          Deployed Next.js App Router skeleton using Server Components by default,
          base Tailwind design tokens, typed environment configuration, and a live
          health-check page.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/chat"
            className="inline-flex items-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Open AI Chat
          </Link>
          <Link
            href="/books"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Discover Books
          </Link>
          <Link
            href="/health"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Check Health
          </Link>
        </div>
      </section>

      <section aria-label="Application routes" className="mt-12">
        <h2 className="text-lg font-semibold text-slate-900">
          Capstone Screens
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SPEC_SCREENS.map((screen) => (
            <Link
              key={screen.href}
              href={screen.href}
              className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-500 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand-600">
                  {screen.title}
                </h3>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {screen.mode === "Server Component" ? "Server" : "Client"}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{screen.description}</p>
              <span className="mt-auto pt-4 font-mono text-xs text-brand-600">
                {screen.href} &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
