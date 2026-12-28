import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  getClientIp,
  resetRateLimitBuckets,
} from "./rate-limit";

describe("rate-limit (FE-11)", () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });

  it("extracts client IP from x-forwarded-for or x-real-ip", () => {
    const forwarded = new Request("http://localhost/api/chat", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    expect(getClientIp(forwarded)).toBe("203.0.113.10");

    const realIp = new Request("http://localhost/api/chat", {
      headers: { "x-real-ip": "198.51.100.7" },
    });
    expect(getClientIp(realIp)).toBe("198.51.100.7");

    expect(getClientIp(new Request("http://localhost/api/chat"))).toBe(
      "anonymous"
    );
  });

  it("blocks requests over the limit and recovers once the window passes", () => {
    const config = { limit: 2, windowMs: 10_000 };

    expect(checkRateLimit("ip-a", config, 1_000)).toMatchObject({
      allowed: true,
      remaining: 1,
    });
    expect(checkRateLimit("ip-a", config, 2_000)).toMatchObject({
      allowed: true,
      remaining: 0,
    });

    const blocked = checkRateLimit("ip-a", config, 3_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    // Separate IP is unaffected
    expect(checkRateLimit("ip-b", config, 3_000).allowed).toBe(true);

    // After the window expires, ip-a is allowed again
    expect(checkRateLimit("ip-a", config, 12_500).allowed).toBe(true);
  });
});
