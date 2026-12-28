import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatInterface, formatChatError } from "./ChatInterface";

describe("FE-08 Chat error & edge-case handling", () => {
  it("maps offline, 429, mid-stream, and generic errors to calm recovery copy", () => {
    expect(formatChatError(new Error("Failed to fetch"), false).title).toBe(
      "Connection lost"
    );
    expect(formatChatError(new Error("any"), true).title).toBe("Connection lost");
    expect(formatChatError(new Error("HTTP 429 rate limit"), false).title).toBe(
      "Rate limit reached"
    );
    expect(
      formatChatError(new Error("Stream interrupted mid-response"), false).title
    ).toBe("Stream interrupted mid-response");
    expect(formatChatError(new Error("Boom"), false)).toEqual({
      title: "Response failed",
      description: "Boom",
    });
  });

  it("shows onboarding starter prompts and failure-test chips on first run", () => {
    Element.prototype.scrollTo = vi.fn();
    render(
      <ChatInterface configStatus={{ provider: "demo", model: "bookshelf-demo-stream" }} />
    );

    expect(
      screen.getByRole("button", { name: /recommend two classic ux/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /simulate mid-stream error/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /simulate 429 rate limit/i })
    ).toBeInTheDocument();
  });

  it("shows an inline hint when user submits whitespace-only input", async () => {
    Element.prototype.scrollTo = vi.fn();
    const user = userEvent.setup();
    render(
      <ChatInterface configStatus={{ provider: "demo", model: "bookshelf-demo-stream" }} />
    );

    const textarea = screen.getByLabelText(/message bookshelf ai/i);
    await user.type(textarea, "   ");
    await user.click(screen.getByRole("button", { name: /^send$/i }));

    expect(screen.getByRole("status")).toHaveTextContent(
      /type a question or pick one of the starter prompts/i
    );
  });
});
