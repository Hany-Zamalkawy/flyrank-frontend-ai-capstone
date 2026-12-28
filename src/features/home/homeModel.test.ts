import { describe, expect, it } from "vitest";
import type { Book } from "@/types/book";
import { deduplicateBooks, validateSearchQuery } from "./homeModel";

describe("homeModel", () => {
  it("accepts an empty query to load curated books", () => {
    expect(validateSearchQuery("   ")).toEqual({ valid: true, query: "" });
  });

  it("rejects single-character queries after trimming", () => {
    const result = validateSearchQuery(" a ");
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/at least 2 characters/i);
  });

  it("deduplicates books by id while preserving first occurrence", () => {
    const bookA: Book = {
      id: "/works/OL1W",
      title: "Clean Code",
      author: "Robert C. Martin",
      year: 2008,
      subject: "Software",
      coverUrl: null,
    };
    const bookB: Book = {
      id: "/works/OL2W",
      title: "Refactoring",
      author: "Martin Fowler",
      year: 1999,
      subject: "Architecture",
      coverUrl: null,
    };

    expect(deduplicateBooks([bookA, bookB, bookA])).toEqual([bookA, bookB]);
  });
});
