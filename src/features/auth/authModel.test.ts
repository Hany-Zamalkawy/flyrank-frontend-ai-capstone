import { describe, expect, it } from "vitest";
import { validateAuthInput } from "./authModel";

describe("authModel", () => {
  it("normalizes email and accepts valid login credentials", () => {
    const result = validateAuthInput(
      { name: "", email: "  User@Example.COM ", password: "secret" },
      "login"
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("user@example.com");
    }
  });

  it("rejects invalid emails and passwords shorter than 6 characters", () => {
    const result = validateAuthInput(
      { name: "", email: "invalid-email", password: "123" },
      "login"
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors.email).toMatch(/valid email/i);
      expect(result.errors.password).toMatch(/at least 6 characters/i);
    }
  });

  it("rejects a 1-character optional name during registration", () => {
    const result = validateAuthInput(
      { name: "A", email: "user@example.com", password: "secret" },
      "register"
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors.name).toMatch(/at least 2 characters/i);
    }
  });
});
