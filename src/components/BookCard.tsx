"use client";

import { useState } from "react";
import type { Book } from "@/types/book";

interface BookCardProps {
  book: Book;
  isFavorite: boolean;
  onToggleFavorite: (book: Book) => void;
  actionLabel?: string;
}

export function BookCard({
  book,
  isFavorite,
  onToggleFavorite,
  actionLabel,
}: BookCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showCover = Boolean(book.coverUrl) && !imageFailed;

  const buttonText =
    actionLabel ?? (isFavorite ? "Remove from list" : "Save to list");

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative flex h-48 items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-50 to-slate-100">
        {showCover ? (
          <img
            src={book.coverUrl ?? undefined}
            alt={`Cover of ${book.title}`}
            width={180}
            height={192}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center px-4 text-center">
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              {book.subject}
            </span>
            <p className="mt-2 line-clamp-2 text-sm font-semibold text-slate-700">
              {book.title}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900">
            {book.title}
          </h3>
          {book.year && (
            <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {book.year}
            </span>
          )}
        </div>

        <p className="mt-1 text-sm text-slate-600">{book.author}</p>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => onToggleFavorite(book)}
            aria-pressed={isFavorite}
            aria-label={`${buttonText}: ${book.title}`}
            className={`w-full rounded-lg px-3 py-2 text-sm font-medium transition ${
              isFavorite
                ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {buttonText}
          </button>
        </div>
      </div>
    </article>
  );
}
