import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from "@/services/favoritesService";
import type { Book } from "@/types/book";

export function loadFavorites(userId: string): Book[] {
  return getFavorites(userId);
}

export function saveFavorite(userId: string, book: Book): Book[] {
  return addFavorite(userId, book);
}

export function deleteFavorite(userId: string, bookId: string): Book[] {
  return removeFavorite(userId, bookId);
}
