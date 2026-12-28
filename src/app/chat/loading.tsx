export default function ChatLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading chat interface"
      className="mx-auto flex h-[calc(100dvh-4rem)] max-w-4xl flex-col px-3 py-3 sm:px-6 sm:py-6"
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="space-y-1.5">
            <div className="h-5 w-44 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-64 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100" />
        </div>

        <div className="flex flex-1 flex-col justify-center gap-4 px-6 py-8">
          <div className="mx-auto h-6 w-48 animate-pulse rounded-full bg-slate-100" />
          <div className="mx-auto h-7 w-72 animate-pulse rounded bg-slate-200" />
          <div className="mx-auto grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-xl border border-slate-100 bg-slate-50"
              />
            ))}
          </div>
        </div>

        <div className="border-t border-slate-200 bg-slate-50/70 p-3 sm:p-4">
          <div className="flex gap-2">
            <div className="h-[44px] flex-1 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-[44px] w-20 animate-pulse rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
