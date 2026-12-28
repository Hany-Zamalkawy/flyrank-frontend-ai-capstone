"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Book } from "@/types/book";
import { deleteFavorite, loadFavorites } from "./favoritesModel";

export function useFavoritesViewModel() {
  const router = useRouter();
  const { user, authLoading } = useAuth();
  const [favorites, setFavorites] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/auth");
      return;
    }

    setFavorites(loadFavorites(user.id));
    setLoading(false);
  }, [authLoading, router, user]);

  const removeBook = useCallback(
    (book: Book) => {
      if (!user) return;
      const updated = deleteFavorite(user.id, book.id);
      setFavorites(updated);
    },
    [user]
  );

  return {
    user,
    favorites,
    loading: authLoading || loading,
    removeBook,
  };
}
