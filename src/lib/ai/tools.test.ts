import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildDecadeBreakdown,
  executeBuildReadingPlan,
  executeSearchBooksCatalog,
  searchBooksInputSchema,
} from "./tools";

describe("bookShelfTools", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("validates searchBooksInputSchema and rejects 1-char queries", () => {
    expect(searchBooksInputSchema.safeParse({ query: "a" }).success).toBe(false);
    expect(searchBooksInputSchema.safeParse({ query: "react", limit: 3 })).toEqual({
      success: true,
      data: { query: "react", limit: 3 },
    });
  });

  it("returns structured book results and decade breakdown", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("offline"));

    const output = await executeSearchBooksCatalog({ query: "javascript", limit: 3 });
    expect(output.query).toBe("javascript");
    expect(output.source).toBe("fallback-catalog");
    expect(output.books.length).toBeGreaterThan(0);
    expect(output.totalReturned).toBe(output.books.length);
    expect(output.decadeBreakdown.length).toBeGreaterThan(0);
  });

  it("throws a descriptive error when simulated error query is passed", async () => {
    await expect(
      executeSearchBooksCatalog({ query: "simulate-error", limit: 4 })
    ).rejects.toThrow(/timed out/i);
  });

  it("builds a structured reading plan with matching total hours", async () => {
    const plan = await executeBuildReadingPlan({
      goal: "Frontend Architecture",
      weeks: 3,
    });
    expect(plan.totalWeeks).toBe(3);
    expect(plan.items).toHaveLength(3);
    const sum = plan.items.reduce((acc, item) => acc + item.estimatedHours, 0);
    expect(plan.totalHours).toBe(sum);
  });

  it("groups books into decade buckets including Unknown for null years", () => {
    const buckets = buildDecadeBreakdown([
      { id: "1", title: "A", author: "X", year: 2008, subject: "S", coverUrl: null },
      { id: "2", title: "B", author: "Y", year: 2001, subject: "S", coverUrl: null },
      { id: "3", title: "C", author: "Z", year: null, subject: "S", coverUrl: null },
    ]);
    expect(buckets).toEqual([
      { label: "2000s", count: 2 },
      { label: "Unknown", count: 1 },
    ]);
  });
});
