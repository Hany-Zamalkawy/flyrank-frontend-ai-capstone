import { publicEnv } from "@/lib/env";
import type { Book, OpenLibraryDoc, OpenLibrarySearchResponse } from "@/types/book";

const OPEN_LIBRARY_SEARCH_URL = `${publicEnv.booksApiUrl}/search.json`;
const OPEN_LIBRARY_COVER_URL = "https://covers.openlibrary.org/b/id";

export interface BookDetail extends Book {
  summary: string;
  takeaways: string[];
  source: "open-library" | "curated-catalog";
}

const CURATED_METADATA: Record<
  string,
  { slug: string; summary: string; takeaways: string[] }
> = {
  "/works/OL1168083W": {
    slug: "clean-code",
    summary:
      "A practical field guide to writing readable, maintainable code through clear naming, small focused functions, and disciplined incremental refactoring.",
    takeaways: [
      "Prefer expressive names and small single-purpose helpers over explanatory comments.",
      "Keep error handling separated from happy-path business logic.",
      "Protect refactors with fast, deterministic automated tests.",
    ],
  },
  "/works/OL17860744W": {
    slug: "designing-data-intensive-applications",
    summary:
      "Explores the reliability, scalability, and maintainability trade-offs behind modern storage engines, APIs, caches, and distributed data flows.",
    takeaways: [
      "Understand latency, consistency, and failure modes before picking a data layer.",
      "Design idempotent retries and clear boundaries between client state and server truth.",
      "Treat observability and graceful degradation as first-class architecture concerns.",
    ],
  },
  "/works/OL45883W": {
    slug: "the-pragmatic-programmer",
    summary:
      "Timeless engineering habits covering orthogonality, tracer-bullet delivery, automated verification, and continuous learning.",
    takeaways: [
      "Ship a working end-to-end skeleton early instead of integrating everything at the end.",
      "Automate repetitive checks (typecheck, unit tests, CI) so feedback stays immediate.",
      "Keep modules decoupled so changing one assumption does not ripple everywhere.",
    ],
  },
  "/works/OL27448W": {
    slug: "eloquent-javascript",
    summary:
      "Builds strong intuition for JavaScript's execution model, higher-order functions, asynchronous programming, and DOM architecture.",
    takeaways: [
      "Master closures, immutable updates, and async error propagation.",
      "Model UI behavior as explicit state transitions rather than ad-hoc DOM mutations.",
      "Understand event loops and browser APIs beneath frontend frameworks.",
    ],
  },
  "/works/OL20092652W": {
    slug: "refactoring",
    summary:
      "A structured catalog of safe, behavior-preserving transformations for improving code clarity and modularity without risky rewrites.",
    takeaways: [
      "Refactor in tiny, verified commits backed by role-based tests.",
      "Extract schemas and pure helpers away from UI rendering code.",
      "Clean up code smells immediately when adding new features.",
    ],
  },
  "/works/OL24193582W": {
    slug: "atomic-habits",
    summary:
      "Demonstrates how tiny daily systems compound into durable engineering and learning outcomes.",
    takeaways: [
      "Design your environment (tooling, templates, checklists) to make good habits the default.",
      "Focus on consistent weekly shipping over sporadic marathon sprints.",
      "Measure progress through concrete artifacts rather than vague intentions.",
    ],
  },
  "/works/OL82563W": {
    slug: "dont-make-me-think",
    summary:
      "Essential web usability principles emphasizing scannable layouts, self-evident navigation, and low cognitive load.",
    takeaways: [
      "Users scan pages rather than reading every sentence — use clear hierarchy and affordances.",
      "Design empty states, loading states, and error recovery as helpful onboarding.",
      "Test interfaces on real small screens and with keyboard-only navigation.",
    ],
  },
  "/works/OL16815397W": {
    slug: "you-dont-know-js",
    summary:
      "Deep dive into JavaScript scope, closures, prototypes, types, and asynchronous concurrency.",
    takeaways: [
      "Avoid relying on implicit coercions — pair runtime schemas with strict TypeScript.",
      "Understand lexical scope and closure staleness in React hooks and event listeners.",
      "Clean up timers, subscriptions, and abort signals on component unmount.",
    ],
  },
  "/works/OL19986411W": {
    slug: "deep-work",
    summary:
      "Strategies for focused, distraction-free technical work when solving complex architecture and debugging problems.",
    takeaways: [
      "Batch shallow tasks and protect uninterrupted blocks for hard engineering problems.",
      "Write clear specifications before prompting AI assistants so context stays sharp.",
      "Document decisions concisely while context is still fresh.",
    ],
  },
  "/works/OL17357891W": {
    slug: "the-design-of-everyday-things",
    summary:
      "Foundational interaction design concepts: affordances, signifiers, conceptual models, constraints, and immediate feedback.",
    takeaways: [
      "Every interactive state (idle, loading, success, error) should communicate clearly without guesswork.",
      "Use constraints and sensible defaults to prevent user mistakes before they happen.",
      "Pair visual transitions with accessible screen-reader feedback.",
    ],
  },
};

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

export function getBookSlug(book: Book): string {
  const curated = CURATED_METADATA[book.id];
  if (curated) return curated.slug;
  const workMatch = book.id.match(/\/works\/([A-Za-z0-9]+)/);
  if (workMatch?.[1]) return workMatch[1];
  return book.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getBookDetailHref(book: Book): string {
  return `/books/${encodeURIComponent(getBookSlug(book))}`;
}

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

export async function getBookDetailBySlug(rawSlug: string): Promise<BookDetail> {
  const decoded = decodeURIComponent(rawSlug).trim();
  const normalized = decoded.toLowerCase();

  // 1. Match curated catalog by friendly slug or Open Library work ID
  const curatedMatch = FALLBACK_BOOKS.find((book) => {
    const meta = CURATED_METADATA[book.id];
    return (
      meta?.slug === normalized ||
      book.id.toLowerCase().endsWith(`/${normalized}`) ||
      book.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === normalized
    );
  });

  if (curatedMatch) {
    const meta = CURATED_METADATA[curatedMatch.id]!;
    return {
      ...curatedMatch,
      summary: meta.summary,
      takeaways: meta.takeaways,
      source: "curated-catalog",
    };
  }

  // 2. If it looks like an Open Library work key (e.g. OL45804W), fetch live metadata
  if (/^OL[0-9]+W$/i.test(decoded)) {
    try {
      const response = await fetch(
        `${publicEnv.booksApiUrl}/works/${encodeURIComponent(decoded)}.json`,
        { signal: AbortSignal.timeout(3500), next: { revalidate: 3600 } }
      );
      if (response.ok) {
        const work = (await response.json()) as {
          title?: string;
          description?: string | { value?: string };
          subjects?: string[];
          covers?: number[];
          first_publish_date?: string;
        };
        const rawDesc =
          typeof work.description === "string"
            ? work.description
            : work.description?.value;
        const parsedYear = work.first_publish_date
          ? Number.parseInt(work.first_publish_date.slice(0, 4), 10)
          : null;

        return {
          id: `/works/${decoded}`,
          title: work.title || decoded,
          author: "Open Library Catalog",
          year: Number.isFinite(parsedYear) ? parsedYear : null,
          subject: work.subjects?.[0] ?? "General",
          coverUrl: work.covers?.[0]
            ? `${OPEN_LIBRARY_COVER_URL}/${work.covers[0]}-L.jpg`
            : null,
          summary:
            rawDesc?.slice(0, 420) ||
            "Fetched live from the Open Library catalog. Use BookShelf AI Concierge to explore key takeaways or build a study plan around this title.",
          takeaways: [
            "Ask BookShelf AI Concierge for a chapter-by-chapter study roadmap.",
            "Compare this title with related engineering picks in your Reading List.",
            "Inspect custom hardcover finishes in the 3D Book Configurator.",
          ],
          source: "open-library",
        };
      }
    } catch {
      // Fall through to graceful fallback card
    }
  }

  // 3. Graceful fallback for any custom slug
  const readableTitle = decoded
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return {
    id: `/works/${decoded}`,
    title: readableTitle || "Featured Book",
    author: "BookShelf Catalog",
    year: null,
    subject: "Software Engineering",
    coverUrl: null,
    summary:
      "Explore this topic with BookShelf AI Concierge to pull live catalog matches, compare editions, or build a structured weekly reading plan.",
    takeaways: [
      "Search Open Library live from the Discover feed.",
      "Ask the AI Reading Concierge for tailored takeaways and comparisons.",
      "Save favorite titles to your personal Reading List.",
    ],
    source: "curated-catalog",
  };
}
