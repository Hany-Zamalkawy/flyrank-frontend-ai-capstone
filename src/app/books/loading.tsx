export default function BooksLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading books"
      className="mx-auto max-w-6xl px-6 py-10"
    >
      <div className="mb-8 space-y-2">
        <div className="h-3 w-36 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </main>
  );
}
