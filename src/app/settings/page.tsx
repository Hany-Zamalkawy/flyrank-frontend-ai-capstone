import Link from "next/link";

const SETTINGS_SECTIONS = [
  {
    title: "Profile Preferences",
    description: "Display name, email address, website URL, and short bio with Zod validation.",
  },
  {
    title: "Notification Settings",
    description: "Control reading list updates, weekly digest preferences, and alerts.",
  },
  {
    title: "Account & Privacy",
    description: "Manage local session state and clear saved browser data.",
  },
];

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Screen Placeholder · Server Component
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Routed placeholder for the capstone settings screen. The validated interactive
          form from Week 2 (`FE-03`) is available on the{" "}
          <a
            href="https://github.com/Hany-Zamalkawy/flyrank-frontend-ai-capstone/tree/feat/settings-structured"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand-600 hover:underline"
          >
            feat/settings-structured
          </a>{" "}
          branch and will be integrated into the full build.
        </p>
      </header>

      <section
        aria-label="Planned settings sections"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {SETTINGS_SECTIONS.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.description}</p>
          </div>
        ))}
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/books"
          className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Go to Discover
        </Link>
        <Link
          href="/health"
          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          View Health Check
        </Link>
      </div>
    </main>
  );
}
