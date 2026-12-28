import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChatInterface } from "./ChatInterface";

describe("ChatInterface AI-specific accessibility (FE-10)", () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
    window.localStorage.clear();
  });

  it("announces streamed updates politely without re-reading the entire log", () => {
    render(
      <ChatInterface configStatus={{ provider: "demo", model: "bookshelf-demo-stream" }} />
    );

    const log = screen.getByRole("log", { name: /chat messages/i });
    expect(log).toHaveAttribute("aria-live", "polite");
    expect(log).toHaveAttribute("aria-atomic", "false");
    expect(log).toHaveAttribute("aria-relevant", "additions text");
  });

  it("uses a semantic main landmark on the chat screen", () => {
    render(
      <ChatInterface configStatus={{ provider: "demo", model: "bookshelf-demo-stream" }} />
    );

    expect(screen.getByRole("main")).toBeInTheDocument();
  });
});
