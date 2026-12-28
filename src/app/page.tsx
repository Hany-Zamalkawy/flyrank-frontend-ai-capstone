import Link from "next/link";
import { ShaderHero } from "@/components/hero/ShaderHero";

const SPEC_SCREENS = [
  {
    href: "/chat",
    title: "AI Reading Concierge",
    description:
      "Streaming token-by-token chat with 4-state tools, SVG charts, Stop, and sabotage recovery.",
    mode: "Client Interactive",
  },
  {
    href: "/3d",
    title: "3D Book Configurator",
    description:
      "Lazy-loaded Three.js hardcover viewer with material & cover controls (FE-AA2).",
    mode: "Client Interactive",
  },
  {
    href: "/buttons",
    title: "Buttons with a Brain",
    description:
      "Compositor-only motion & state button system with live simulator (FE-AA1).",
    mode: "Client Interactive",
  },
  {
    href: "/playground",
    title: "Accessibility Playground",
    description:
      "Hand-built Modal, Tabs, and Disclosure vs. shadcn/ui notes (FE-05).",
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
    description:
      "Server-rendered metadata, key engineering takeaways, and AI concierge handoff.",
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
    description:
      "Zod-validated profile and notification preferences with local persistence.",
    mode: "Client Interactive",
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
    <main>
      <ShaderHero />

      <section
        aria-label="Application routes"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              Explore the Capstone
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Capstone Screens
            </h2>
          </div>
          <Link
            href="/health"
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            View live health check &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
