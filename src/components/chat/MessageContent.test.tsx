import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MessageContent } from "./MessageContent";

describe("MessageContent", () => {
  it("renders an unclosed streaming code block safely with streaming badge", () => {
    render(
      <MessageContent
        text={"Here is a snippet:\n\n```ts\nexport const x = 42;"}
        isStreaming={true}
      />
    );

    expect(screen.getByText("Here is a snippet:")).toBeInTheDocument();
    expect(screen.getByText("export const x = 42;")).toBeInTheDocument();
    expect(screen.getByText("streaming...")).toBeInTheDocument();
  });

  it("renders bold titles and inline code inside bullet lists", () => {
    render(
      <MessageContent text={"- **Clean Code** by Robert C. Martin — check `/books`"} />
    );

    expect(screen.getByText("Clean Code").tagName).toBe("STRONG");
    expect(screen.getByText("/books").tagName).toBe("CODE");
  });
});
