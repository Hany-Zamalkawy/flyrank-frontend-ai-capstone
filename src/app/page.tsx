import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-indigo-600">
        FlyRank AI · Frontend AI Engineering
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        Capstone Workspace
      </h1>
      <p className="mt-4 text-slate-600">
        Explore the FE-03 AI-assisted workflow drill comparing a vague prompt
        branch against a structured, test-verified branch.
      </p>
      <div className="mt-8">
        <Link
          href="/settings"
          className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Open Settings Form
        </Link>
      </div>
    </main>
  );
}
