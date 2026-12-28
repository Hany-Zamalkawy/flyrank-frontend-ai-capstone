"use client";

import Link from "next/link";
import { useEffect } from "react";

interface ChatErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ChatError({ error, reset }: ChatErrorProps) {
  useEffect(() => {
    console.error("Chat route error boundary caught:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
          Chat Unavailable
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          BookShelf AI ran into an issue
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your prior conversation is saved locally. Retry to reconnect, or browse the book catalog while we recover.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Reload chat
          </button>
          <Link
            href="/books"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Browse /books
          </Link>
        </div>
      </div>
    </main>
  );
}
