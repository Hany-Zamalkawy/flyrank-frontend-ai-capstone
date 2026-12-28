"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [searchInput, setSearchInput] = useState("");

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed.length < 2) {
      router.push("/books");
      return;
    }
    router.push(`/books?q=${encodeURIComponent(trimmed)}`);
  }

  function handleLogout() {
    logout();
    if (pathname === "/favorites") {
      router.push("/auth");
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-slate-900"
          >
            Book<span className="text-indigo-600">Shelf</span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-4 text-sm">
            <Link
              href="/books"
              className={`font-medium transition hover:text-indigo-600 ${
                pathname === "/books" ? "text-indigo-600" : "text-slate-600"
              }`}
            >
              Discover
            </Link>
            <Link
              href="/favorites"
              className={`font-medium transition hover:text-indigo-600 ${
                pathname === "/favorites" ? "text-indigo-600" : "text-slate-600"
              }`}
            >
              Reading List
            </Link>
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3 sm:flex-initial">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search books"
            className="flex items-center gap-2"
          >
            <label htmlFor="header-book-search" className="sr-only">
              Search books
            </label>
            <input
              id="header-book-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search books..."
              className="w-40 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 sm:w-56"
            />
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              Search
            </button>
          </form>

          {user ? (
            <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
              <span className="hidden text-xs font-medium text-slate-600 md:inline">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
