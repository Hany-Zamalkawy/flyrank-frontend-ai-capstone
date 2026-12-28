"use client";

import Link from "next/link";
import { useState } from "react";
import { getBookDetailHref } from "@/services/bookService";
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
  const detailHref = getBookDetailHref(book);

  const buttonText =
    actionLabel ?? (isFavorite ? "Remove from list" : "Save to list");

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link
        href={detailHref}
        aria-label={`View details for ${book.title}`}
        className="relative flex h-48 items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-50 to-slate-100"
      >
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
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900">
            <Link href={detailHref} className="hover:text-brand-600 hover:underline">
              {book.title}
            </Link>
          </h3>
          {book.year && (
            <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {book.year}
            </span>
          )}
        </div>

        <p className="mt-1 text-sm text-slate-600">{book.author}</p>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <button
            type="button"
            onClick={() => onToggleFavorite(book)}
            aria-pressed={isFavorite}
            aria-label={`${buttonText}: ${book.title}`}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isFavorite
                ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {buttonText}
          </button>
          <Link
            href={detailHref}
            className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
