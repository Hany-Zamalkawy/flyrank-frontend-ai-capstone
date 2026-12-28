import { tool } from "ai";
import { z } from "zod";
import { FALLBACK_BOOKS, searchBooks } from "@/services/bookService";
import type { Book } from "@/types/book";

/**
 * Typed tool contracts for BookShelf AI (FE-07).
 *
 * Schemas are intentionally compact with `.describe()` annotations so the model
 * stays grounded and UI components have predictable optional-field fallbacks.
 */

export const searchBooksInputSchema = z.object({
  query: z
    .string()
    .trim()
    .min(2, "Query must be at least 2 characters.")
    .max(100, "Query must be 100 characters or fewer.")
    .describe("Topic, title, or author to search for in the BookShelf catalog."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(6)
    .default(4)
    .describe("Maximum number of books to return (1 to 6)."),
});

export type SearchBooksInput = z.infer<typeof searchBooksInputSchema>;

export interface DecadeBucket {
  label: string;
  count: number;
}

export interface SearchBooksOutput {
  query: string;
  source: "open-library" | "fallback-catalog";
  totalReturned: number;
  books: Book[];
  decadeBreakdown: DecadeBucket[];
}

export const buildReadingPlanInputSchema = z.object({
  goal: z
    .string()
    .trim()
    .min(2, "Learning goal must be at least 2 characters.")
    .max(120, "Learning goal must be 120 characters or fewer.")
    .describe("Frontend or engineering topic the learner wants to study."),
  weeks: z
    .number()
    .int()
    .min(2)
    .max(6)
    .default(4)
    .describe("Number of weeks for the structured reading plan (2 to 6)."),
});

export type BuildReadingPlanInput = z.infer<typeof buildReadingPlanInputSchema>;

export interface ReadingPlanStep {
  week: number;
  title: string;
  author: string;
  focus: string;
  estimatedHours: number;
}

export interface BuildReadingPlanOutput {
  goal: string;
  totalWeeks: number;
  totalHours: number;
  items: ReadingPlanStep[];
}

export function buildDecadeBreakdown(books: Book[]): DecadeBucket[] {
  const counts = new Map<string, number>();

  for (const book of books) {
    const label = book.year
      ? `${Math.floor(book.year / 10) * 10}s`
      : "Unknown";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, count]) => ({ label, count }));
}

export function isSimulatedToolError(query: string): boolean {
  return /(simulate[- ]?error|trigger[- ]?error|__fail__|tool error)/i.test(query);
}

/**
 * Pure server-side executor reused by both the AI SDK tool definition and
 * the keyless demo stream so both paths share one typed contract.
 */
export async function executeSearchBooksCatalog(
  rawInput: SearchBooksInput
): Promise<SearchBooksOutput> {
  const input = searchBooksInputSchema.parse(rawInput);

  if (isSimulatedToolError(input.query)) {
    throw new Error(
      "Open Library catalog timed out (simulated tool failure). Retry the query or browse /books directly."
    );
  }

  const results = await searchBooks(input.query, input.limit);
  const sliced = results.slice(0, input.limit);
  const isFallback = sliced.every((book) =>
    FALLBACK_BOOKS.some((fallback) => fallback.id === book.id)
  );

  return {
    query: input.query,
    source: isFallback ? "fallback-catalog" : "open-library",
    totalReturned: sliced.length,
    books: sliced,
    decadeBreakdown: buildDecadeBreakdown(sliced),
  };
}

/**
 * Builds a structured weekly reading plan grounded in the BookShelf catalog.
 */
export async function executeBuildReadingPlan(
  rawInput: BuildReadingPlanInput
): Promise<BuildReadingPlanOutput> {
  const input = buildReadingPlanInputSchema.parse(rawInput);

  if (isSimulatedToolError(input.goal)) {
    throw new Error(
      "Could not generate reading plan (simulated failure). Please retry with a valid learning topic."
    );
  }

  const pool = FALLBACK_BOOKS.slice(0, input.weeks);
  const focusHints = [
    "Core concepts & mental models",
    "Practical patterns & naming",
    "UI clarity & usability review",
    "Architecture & safe refactoring",
    "Systems reliability & trade-offs",
    "Deep focus & capstone polish",
  ];

  const items: ReadingPlanStep[] = pool.map((book, index) => ({
    week: index + 1,
    title: book.title,
    author: book.author,
    focus: focusHints[index] ?? book.subject,
    estimatedHours: 3 + (index % 2),
  }));

  return {
    goal: input.goal,
    totalWeeks: items.length,
    totalHours: items.reduce((sum, item) => sum + item.estimatedHours, 0),
    items,
  };
}

export const bookShelfTools = {
  searchBooksCatalog: tool({
    description:
      "Search the BookShelf catalog (Open Library API with curated fallback) and return structured book results with a publication-decade breakdown.",
    inputSchema: searchBooksInputSchema,
    execute: executeSearchBooksCatalog,
  }),
  buildReadingPlan: tool({
    description:
      "Create a structured multi-week reading plan grounded in the BookShelf catalog, including estimated weekly study hours.",
    inputSchema: buildReadingPlanInputSchema,
    execute: executeBuildReadingPlan,
  }),
};
