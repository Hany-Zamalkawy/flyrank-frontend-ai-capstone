import { describe, expect, it } from "vitest";
import {
  BOOK_COLORS,
  BOOK_EDITIONS,
  MATERIAL_FINISHES,
  resolveColor,
  resolveEdition,
  resolveFinish,
} from "./book-config";

describe("book-config presets (FE-AA2)", () => {
  it("resolves known editions, colors, and finishes", () => {
    expect(resolveEdition("design-systems").title).toBe("Design Systems");
    expect(resolveColor("emerald").hex).toBe("#065f46");
    expect(resolveFinish("metallic").metalness).toBeGreaterThan(0.5);
  });

  it("falls back safely to the first preset for unknown IDs", () => {
    expect(resolveEdition("missing-id")).toEqual(BOOK_EDITIONS[0]);
    expect(resolveColor("missing-color")).toEqual(BOOK_COLORS[0]);
    expect(resolveFinish("satin")).toEqual(MATERIAL_FINISHES[1]);
  });
});
