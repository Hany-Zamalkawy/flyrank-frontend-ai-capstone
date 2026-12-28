"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from "@/services/favoritesService";
import type { Book } from "@/types/book";
import {
  getBooksByQuery,
  loadCuratedBooks,
  validateSearchQuery,
} from "./homeModel";

export function useHomeViewModel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const urlQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(urlQuery);
  const [activeQuery, setActiveQuery] = useState(urlQuery);
  const [books, setBooks] = useState<Book[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setFavoriteIds(new Set());
      return;
    }
    const saved = getFavorites(user.id);
    setFavoriteIds(new Set(saved.map((item) => item.id)));
  }, [user]);

  const fetchBooks = useCallback(async (rawQuery: string) => {
    const validation = validateSearchQuery(rawQuery);
    if (!validation.valid) {
      setError(validation.error ?? "Invalid search query.");
      return;
    }

    setError(null);
    setLoading(true);
    setActiveQuery(validation.query);

    try {
      const results = validation.query
        ? await getBooksByQuery(validation.query)
        : await loadCuratedBooks();
      setBooks(results);
    } catch {
      setError("Could not load books right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setQuery(urlQuery);
    void fetchBooks(urlQuery);
  }, [urlQuery, fetchBooks]);

  const handleSearch = useCallback(
    async (rawQuery: string) => {
      setQuery(rawQuery);
      await fetchBooks(rawQuery);
    },
    [fetchBooks]
  );

  const handleReset = useCallback(async () => {
    setQuery("");
    setError(null);
    router.push("/books");
    await fetchBooks("");
  }, [fetchBooks, router]);

  const handleToggleFavorite = useCallback(
    (book: Book) => {
      if (!user) {
        router.push("/auth");
        return;
      }

      const isSaved = favoriteIds.has(book.id);
      const updated = isSaved
        ? removeFavorite(user.id, book.id)
        : addFavorite(user.id, book);
      setFavoriteIds(new Set(updated.map((item) => item.id)));
    },
    [favoriteIds, router, user]
  );

  return {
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
  };
}
