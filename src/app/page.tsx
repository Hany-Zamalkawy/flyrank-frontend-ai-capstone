import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
        FlyRank AI · Frontend AI Engineering Capstone
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
        BookShelf — Discover &amp; Save Books
      </h1>
      <p className="mt-4 max-w-2xl text-base text-slate-600">
        An MVVM-structured React &amp; Next.js application inspired by mentor
        Ishak&apos;s AI-assisted React session. Browse curated titles, search
        Open Library live, create a local account, and manage your protected
        reading list.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/books"
          className="inline-flex items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Discover Books
        </Link>
        <Link
          href="/favorites"
          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          My Reading List
        </Link>
        <Link
          href="/auth"
          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Sign In / Register
        </Link>
      </div>
    </main>
  );
}
