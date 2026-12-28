import { publicEnv } from "@/lib/env";
import type { Book, OpenLibraryDoc, OpenLibrarySearchResponse } from "@/types/book";

const OPEN_LIBRARY_SEARCH_URL = `${publicEnv.booksApiUrl}/search.json`;
const OPEN_LIBRARY_COVER_URL = "https://covers.openlibrary.org/b/id";

export const FALLBACK_BOOKS: Book[] = [
  {
    id: "/works/OL1168083W",
    title: "Clean Code",
    author: "Robert C. Martin",
    year: 2008,
    subject: "Software Engineering",
    coverUrl: null,
  },
  {
    id: "/works/OL17860744W",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    year: 2017,
    subject: "Systems Design",
    coverUrl: null,
  },
  {
    id: "/works/OL45883W",
    title: "The Pragmatic Programmer",
    author: "David Thomas & Andrew Hunt",
    year: 1999,
    subject: "Software Craft",
    coverUrl: null,
  },
  {
    id: "/works/OL27448W",
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    year: 2011,
    subject: "JavaScript",
    coverUrl: null,
  },
  {
    id: "/works/OL20092652W",
    title: "Refactoring",
    author: "Martin Fowler",
    year: 1999,
    subject: "Architecture",
    coverUrl: null,
  },
  {
    id: "/works/OL24193582W",
    title: "Atomic Habits",
    author: "James Clear",
    year: 2018,
    subject: "Productivity",
    coverUrl: null,
  },
  {
    id: "/works/OL82563W",
    title: "Don't Make Me Think",
    author: "Steve Krug",
    year: 2000,
    subject: "UX Design",
    coverUrl: null,
  },
  {
    id: "/works/OL16815397W",
    title: "You Don't Know JS",
    author: "Kyle Simpson",
    year: 2015,
    subject: "JavaScript",
    coverUrl: null,
  },
  {
    id: "/works/OL19986411W",
    title: "Deep Work",
    author: "Cal Newport",
    year: 2016,
    subject: "Focus",
    coverUrl: null,
  },
  {
    id: "/works/OL17357891W",
    title: "The Design of Everyday Things",
    author: "Don Norman",
    year: 1988,
    subject: "Design",
    coverUrl: null,
  },
];

function mapDocToBook(doc: OpenLibraryDoc): Book | null {
  if (!doc.key || !doc.title) {
    return null;
  }

  return {
    id: doc.key,
    title: doc.title,
    author: doc.author_name?.[0] ?? "Unknown Author",
    year: doc.first_publish_year ?? null,
    subject: doc.subject?.[0] ?? "General",
    coverUrl: doc.cover_i ? `${OPEN_LIBRARY_COVER_URL}/${doc.cover_i}-M.jpg` : null,
  };
}

export function filterFallbackBooks(query: string): Book[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return FALLBACK_BOOKS;

  return FALLBACK_BOOKS.filter(
    (book) =>
      book.title.toLowerCase().includes(normalized) ||
      book.author.toLowerCase().includes(normalized) ||
      book.subject.toLowerCase().includes(normalized)
  );
}

export async function searchBooks(query: string, limit = 12): Promise<Book[]> {
  const trimmed = query.trim();
  const params = new URLSearchParams({
    q: trimmed,
    limit: String(limit),
    fields: "key,title,author_name,first_publish_year,subject,cover_i",
  });

  try {
    const response = await fetch(`${OPEN_LIBRARY_SEARCH_URL}?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Open Library responded with ${response.status}`);
    }

    const data = (await response.json()) as OpenLibrarySearchResponse;
    const mapped = (data.docs ?? [])
      .map(mapDocToBook)
      .filter((book): book is Book => book !== null);

    return mapped.length > 0 ? mapped : filterFallbackBooks(trimmed);
  } catch {
    return filterFallbackBooks(trimmed);
  }
}
