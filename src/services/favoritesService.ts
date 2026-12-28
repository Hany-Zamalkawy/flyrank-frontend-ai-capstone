import type { Book } from "@/types/book";

const FAVORITES_KEY_PREFIX = "bookshelf_favorites_v1_";

function getStorageKey(userId: string): string {
  return `${FAVORITES_KEY_PREFIX}${userId}`;
}

export function getFavorites(userId: string): Book[] {
  if (typeof window === "undefined" || !userId) return [];

  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Book[]) : [];
  } catch {
    return [];
  }
}

function saveFavorites(userId: string, books: Book[]): void {
  if (typeof window === "undefined" || !userId) return;
  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(books));
}

export function addFavorite(userId: string, book: Book): Book[] {
  const current = getFavorites(userId);
  if (current.some((item) => item.id === book.id)) {
    return current;
  }
  const updated = [book, ...current];
  saveFavorites(userId, updated);
  return updated;
}

export function removeFavorite(userId: string, bookId: string): Book[] {
  const current = getFavorites(userId);
  const updated = current.filter((item) => item.id !== bookId);
  saveFavorites(userId, updated);
  return updated;
}
