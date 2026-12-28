"use client";

import type { FormEvent } from "react";
import { BookCard } from "@/components/BookCard";
import { useHomeViewModel } from "./useHomeViewModel";

export function HomeView() {
  const {
    query,
    setQuery,
    activeQuery,
    books,
    favoriteIds,
    loading,
    error,
    handleSearch,
    handleReset,
    handleToggleFavorite,
  } = useHomeViewModel();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void handleSearch(query);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            MVVM Discovery Feed
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {activeQuery ? `Results for "${activeQuery}"` : "Discover Books"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search Open Library or browse curated engineering and design titles.
          </p>
        </div>

        <form onSubmit={onSubmit} noValidate className="flex flex-wrap items-center gap-2">
          <label htmlFor="discover-search" className="sr-only">
            Filter books by title, author, or topic
          </label>
          <input
            id="discover-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try: React, TypeScript, Design..."
            className="w-60 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Search
          </button>
          {activeQuery && (
            <button
              type="button"
              onClick={() => void handleReset()}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Reset
            </button>
          )}
        </form>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No books found</h2>
          <p className="mt-1 text-sm text-slate-600">
            Try a different keyword or reset the search to view curated picks.
          </p>
          <button
            type="button"
            onClick={() => void handleReset()}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Browse curated books
          </button>
        </div>
      ) : (
        <section
          aria-label="Books catalog"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isFavorite={favoriteIds.has(book.id)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </section>
      )}
    </main>
  );
}
