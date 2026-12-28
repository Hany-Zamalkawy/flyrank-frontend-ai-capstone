import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UIMessage } from "ai";

const mockSendMessage = vi.fn();
const mockRegenerate = vi.fn();
const mockStop = vi.fn();
const mockSetMessages = vi.fn();
const mockClearError = vi.fn();

let mockChatState: {
  messages: UIMessage[];
  status: "ready" | "submitted" | "streaming" | "error";
  error: Error | undefined;
} = {
  messages: [],
  status: "ready",
  error: undefined,
};

vi.mock("@ai-sdk/react", () => ({
  useChat: () => ({
    ...mockChatState,
    sendMessage: mockSendMessage,
    regenerate: mockRegenerate,
    stop: mockStop,
    setMessages: mockSetMessages,
    clearError: mockClearError,
  }),
}));

import { ChatInterface } from "./ChatInterface";

describe("ChatInterface lifecycle states (mocked AI route)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollTo = vi.fn();
    window.localStorage.clear();
    mockChatState = { messages: [], status: "ready", error: undefined };
  });

  it("renders thinking indicator, Stop button, and disabled composer while pending", () => {
    mockChatState = {
      status: "submitted",
      error: undefined,
      messages: [
        {
          id: "u1",
          role: "user",
          parts: [{ type: "text", text: "Recommend design books" }],
        },
      ],
    };

    render(
      <ChatInterface configStatus={{ provider: "demo", model: "bookshelf-demo-stream" }} />
    );

    expect(screen.getByRole("status", { name: /assistant is thinking/i })).toHaveTextContent(
      /thinking/i
    );
    expect(screen.getByLabelText(/message bookshelf ai/i)).toBeDisabled();
    expect(screen.getByRole("button", { name: /^stop generating response$/i })).toBeEnabled();
  });

  it("renders streamed text and typed tool parts and calls stop() on Stop click", async () => {
    const user = userEvent.setup();
    mockChatState = {
      status: "streaming",
      error: undefined,
      messages: [
        {
          id: "u1",
          role: "user",
          parts: [{ type: "text", text: "Find UX books" }],
        },
        {
          id: "a1",
          role: "assistant",
          parts: [
            {
              type: "tool-searchBooksCatalog",
              toolCallId: "call-1",
              state: "output-available",
              input: { query: "design", limit: 2 },
              output: {
                query: "design",
                source: "fallback-catalog",
                totalReturned: 1,
                books: [
                  {
                    id: "/works/1",
                    title: "Don't Make Me Think",
                    author: "Steve Krug",
                    year: 2000,
                    subject: "UX Design",
                    coverUrl: null,
                  },
                ],
                decadeBreakdown: [{ label: "2000s", count: 1 }],
              },
            } as unknown as UIMessage["parts"][number],
            {
              type: "text",
              text: "Here is a great **starting pick** for usability.",
            },
          ],
        },
      ],
    };

    render(
      <ChatInterface configStatus={{ provider: "demo", model: "bookshelf-demo-stream" }} />
    );

    expect(screen.getByText("Don't Make Me Think")).toBeInTheDocument();
    expect(screen.getByText("starting pick").tagName).toBe("STRONG");
    expect(
      screen.getByRole("img", { name: /books per decade/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^stop generating response$/i }));
    expect(mockStop).toHaveBeenCalledTimes(1);
  });

  it("renders calm error card and retries only the failed message via regenerate()", async () => {
    const user = userEvent.setup();
    mockChatState = {
      status: "error",
      error: new Error("Stream interrupted mid-response"),
      messages: [
        {
          id: "u1",
          role: "user",
          parts: [{ type: "text", text: "Explain React Server Components" }],
        },
      ],
    };

    render(
      <ChatInterface configStatus={{ provider: "demo", model: "bookshelf-demo-stream" }} />
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      /stream interrupted mid-response/i
    );

    await user.click(screen.getByRole("button", { name: /retry last message/i }));
    expect(mockClearError).toHaveBeenCalledTimes(1);
    expect(mockRegenerate).toHaveBeenCalledTimes(1);
  });
});
