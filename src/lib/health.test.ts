import { afterEach, describe, expect, it, vi } from "vitest";
import { getHealthReport } from "./health";

describe("getHealthReport", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns ok status with fetched upstream metadata when API responds", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({ numFound: 42, docs: [{ title: "Clean Code" }] }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    );

    const report = await getHealthReport();
    expect(report.status).toBe("ok");
    expect(report.upstream.reachable).toBe(true);
    expect(report.upstream.httpStatus).toBe(200);
    expect(report.upstream.sampleTitle).toBe("Clean Code");
    expect(report.upstream.numFound).toBe(42);
    expect(report.routes.some((route) => route.path === "/health")).toBe(true);
  });

  it("degrades gracefully without throwing when upstream fetch fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network down"));

    const report = await getHealthReport();
    expect(report.status).toBe("degraded");
    expect(report.upstream.reachable).toBe(false);
    expect(report.upstream.error).toBe("Network down");
  });
});
