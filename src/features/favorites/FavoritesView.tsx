"use client";

import Link from "next/link";
import { BookCard } from "@/components/BookCard";
import { useFavoritesViewModel } from "./useFavoritesViewModel";

export function FavoritesView() {
  const { favorites, loading, removeBook } = useFavoritesViewModel();

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            Protected Route
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            My Reading List
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {favorites.length === 1
              ? "1 saved book"
              : `${favorites.length} saved books`}
          </p>
        </div>

        <Link
          href="/books"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Discover more books
        </Link>
      </header>

      {favorites.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            Your reading list is empty
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Save books from the discovery feed to build your personal list.
          </p>
          <Link
            href="/books"
            className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Browse books
          </Link>
        </div>
      ) : (
        <section
          aria-label="Saved reading list"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {favorites.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isFavorite={true}
              actionLabel="Remove"
              onToggleFavorite={removeBook}
            />
          ))}
        </section>
      )}
    </main>
  );
}
