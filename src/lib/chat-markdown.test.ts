import { describe, expect, it } from "vitest";
import { parseInlineSegments, parseMarkdownBlocks } from "./chat-markdown";

describe("chat-markdown", () => {
  it("keeps unclosed code fences contained while streaming", () => {
    const blocks = parseMarkdownBlocks("Intro text\n\n```ts\nconst a = 1;");
    expect(blocks).toEqual([
      { type: "paragraph", text: "Intro text" },
      { type: "code", language: "ts", code: "const a = 1;", incomplete: true },
    ]);
  });

  it("parses closed code fences, headings, and bullet lists cleanly", () => {
    const blocks = parseMarkdownBlocks(
      "## Plan\n- **Week 1:** Read\n- **Week 2:** Build\n```js\nconsole.log(1);\n```"
    );
    expect(blocks).toEqual([
      { type: "heading", text: "Plan" },
      { type: "list", items: ["**Week 1:** Read", "**Week 2:** Build"] },
      { type: "code", language: "js", code: "console.log(1);", incomplete: false },
    ]);
  });

  it("renders incomplete trailing bold cleanly while streaming", () => {
    expect(parseInlineSegments("Start **Clean Co", true)).toEqual([
      { type: "text", value: "Start " },
      { type: "bold", value: "Clean Co" },
    ]);
  });
});
