"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { href: "/books", label: "Discover" },
  { href: "/chat", label: "AI Chat" },
  { href: "/playground", label: "Playground" },
  { href: "/buttons", label: "Buttons" },
  { href: "/3d", label: "3D View" },
  { href: "/favorites", label: "Reading List" },
  { href: "/settings", label: "Settings" },
  { href: "/health", label: "Health" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [searchInput, setSearchInput] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setMobileMenuOpen(false);
    if (trimmed.length < 2) {
      router.push("/books");
      return;
    }
    router.push(`/books?q=${encodeURIComponent(trimmed)}`);
  }

  function handleLogout() {
    logout();
    setMobileMenuOpen(false);
    if (pathname === "/favorites") {
      router.push("/auth");
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="shrink-0 text-lg font-bold tracking-tight text-slate-900"
          >
            Book<span className="text-brand-600">Shelf</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 text-sm md:flex"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`font-medium transition hover:text-brand-600 ${
                    isActive ? "text-brand-600" : "text-slate-600"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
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
              className="w-48 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 lg:w-56"
            />
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              Search
            </button>
          </form>

          {user ? (
            <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
              <span className="hidden max-w-[120px] truncate text-xs font-medium text-slate-600 lg:inline">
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

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 md:hidden"
        >
          {mobileMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-slate-200 bg-white px-4 pb-4 pt-3 md:hidden"
        >
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Mobile book search"
            className="flex items-center gap-2"
          >
            <label htmlFor="mobile-book-search" className="sr-only">
              Search books
            </label>
            <input
              id="mobile-book-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search books..."
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              Go
            </button>
          </form>

          <nav aria-label="Mobile navigation" className="mt-3 flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-slate-100 pt-3">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-slate-700">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Log out
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
