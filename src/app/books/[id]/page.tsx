import Link from "next/link";
import {
  FALLBACK_BOOKS,
  getBookDetailBySlug,
  getBookDetailHref,
} from "@/services/bookService";

interface BookDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function BookDetailPage({ params }: BookDetailPageProps) {
  const { id } = await params;
  const book = await getBookDetailBySlug(id);
  const relatedBooks = FALLBACK_BOOKS.filter((item) => item.id !== book.id).slice(
    0,
    3
  );
  const aiPrompt = `Summarize key takeaways from "${book.title}" by ${book.author} and suggest a 2-week study plan.`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/books"
        className="inline-flex items-center text-sm font-medium text-brand-600 hover:underline"
      >
        &larr; Back to Discover Books
      </Link>

      <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-[200px_1fr] sm:p-8">
          {/* Book cover or crisp typographic card */}
          <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-brand-600 via-indigo-700 to-slate-900 p-5 text-white shadow-sm sm:h-72">
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt={`Cover of ${book.title}`}
                width={200}
                height={288}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col justify-between text-left">
                <span className="inline-block w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-indigo-100">
                  {book.subject}
                </span>
                <div>
                  <p className="text-lg font-bold leading-snug">{book.title}</p>
                  <p className="mt-1 text-xs text-indigo-100">{book.author}</p>
                </div>
                <span className="text-[11px] font-medium text-indigo-200">
                  {book.year ?? "BookShelf Edition"}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                {book.subject}
              </span>
              {book.year && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  Published {book.year}
                </span>
              )}
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                {book.source === "open-library"
                  ? "Open Library Live"
                  : "Curated Catalog"}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {book.title}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              by {book.author}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {book.summary}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/chat?prompt=${encodeURIComponent(aiPrompt)}`}
                className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Ask AI Concierge
              </Link>
              <Link
                href="/3d"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Inspect in 3D
              </Link>
              <Link
                href="/favorites"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Reading List
              </Link>
            </div>
          </div>
        </div>

        <section
          aria-label="Key takeaways"
          className="border-t border-slate-200 bg-slate-50/70 px-6 py-5 sm:px-8"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
            Key Engineering Takeaways
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
            {book.takeaways.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      </article>

      <section aria-label="Related titles" className="mt-8">
        <h2 className="text-base font-semibold text-slate-900">
          More Curated Picks
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {relatedBooks.map((item) => (
            <Link
              key={item.id}
              href={getBookDetailHref(item)}
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-500 hover:shadow-md"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                {item.subject}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-brand-600">
                {item.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">{item.author}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
