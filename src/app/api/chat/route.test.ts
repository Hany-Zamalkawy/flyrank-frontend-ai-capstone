import { beforeEach, describe, expect, it } from "vitest";
import { resetRateLimitBuckets } from "@/lib/ai/rate-limit";
import { POST } from "./route";

describe("POST /api/chat sabotage tests", () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });
  it("returns 400 on malformed JSON payload", async () => {
    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      body: "{bad-json",
      headers: { "content-type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toMatch(/invalid json/i);
  });

  it("returns 400 when messages array is empty", async () => {
    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages: [] }),
      headers: { "content-type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 429 with Retry-After header for simulated rate limit", async () => {
    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      body: JSON.stringify({
        messages: [
          {
            id: "u1",
            role: "user",
            parts: [{ type: "text", text: "Simulate 429 rate limit" }],
          },
        ],
      }),
      headers: { "content-type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("5");
    const body = (await res.json()) as { error: string };
    expect(body.error).toMatch(/rate limit/i);
  });

  it("streams a 200 mid-stream error event without crashing the handler", async () => {
    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      body: JSON.stringify({
        messages: [
          {
            id: "u1",
            role: "user",
            parts: [{ type: "text", text: "Simulate mid-stream error" }],
          },
        ],
      }),
      headers: { "content-type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const streamBody = await res.text();
    expect(streamBody).toContain("Stream interrupted mid-response");
  });

  it("returns 413 when combined conversation exceeds maxTotalChars", async () => {
    const bigText = "x".repeat(4000);
    const messages = Array.from({ length: 7 }, (_, index) => ({
      id: `m-${index}`,
      role: "user" as const,
      parts: [{ type: "text" as const, text: bigText }],
    }));

    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages }),
      headers: { "content-type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(413);
  });
});
