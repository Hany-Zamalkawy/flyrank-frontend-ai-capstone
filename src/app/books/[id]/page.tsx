import Link from "next/link";

interface BookDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function BookDetailPage({ params }: BookDetailPageProps) {
  const { id } = await params;
  const readableTitle = decodeURIComponent(id)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/books"
        className="inline-flex items-center text-sm font-medium text-brand-600 hover:underline"
      >
        &larr; Back to Discover Books
      </Link>

      <article className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Screen Placeholder · Server Component
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {readableTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Dynamic detail route (<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">/books/[id]</code>) reserved for full book metadata, synopsis, edition list, and AI-generated reading notes in Phase 3.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {["Author & Publication", "Reading Notes", "Related Titles"].map(
            (section) => (
              <div
                key={section}
                className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4"
              >
                <h2 className="text-sm font-semibold text-slate-800">{section}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Scheduled for upcoming Build milestone.
                </p>
              </div>
            )
          )}
        </div>
      </article>
    </main>
  );
}
