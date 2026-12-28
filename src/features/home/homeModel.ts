import { FALLBACK_BOOKS, searchBooks } from "@/services/bookService";
import type { Book } from "@/types/book";

const SEED_QUERIES = ["javascript", "software engineering", "design"];

export function validateSearchQuery(rawQuery: string): {
  valid: boolean;
  query: string;
  error?: string;
} {
  const query = rawQuery.trim();
  if (query.length === 0) {
    return { valid: true, query: "" };
  }
  if (query.length < 2) {
    return {
      valid: false,
      query,
      error: "Enter at least 2 characters to search.",
    };
  }
  return { valid: true, query };
}

export function deduplicateBooks(books: Book[]): Book[] {
  const seen = new Set<string>();
  const unique: Book[] = [];

  for (const book of books) {
    if (!seen.has(book.id)) {
      seen.add(book.id);
      unique.push(book);
    }
  }
  return unique;
}

export async function getBooksByQuery(query: string): Promise<Book[]> {
  const results = await searchBooks(query, 12);
  return deduplicateBooks(results);
}

export async function loadCuratedBooks(): Promise<Book[]> {
  try {
    const groups = await Promise.all(
      SEED_QUERIES.map((seed) => searchBooks(seed, 4))
    );
    const merged = deduplicateBooks(groups.flat());
    return merged.length > 0 ? merged.slice(0, 12) : FALLBACK_BOOKS;
  } catch {
    return FALLBACK_BOOKS;
  }
}
