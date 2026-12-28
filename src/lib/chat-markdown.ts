/**
 * Streaming-aware markdown block parser.
 *
 * Avoids naive mid-stream rendering glitches such as:
 * - Unclosed triple-backtick code fences swallowing the rest of the message
 * - Dangling `**` or `` ` `` tokens flickering as raw punctuation
 */

export type InlineSegment =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "code"; value: string };

export type MarkdownBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; language: string; code: string; incomplete: boolean };

/**
 * Splits a single line into safe inline segments while neutralizing
 * incomplete trailing `**` or `` ` `` markers during live streaming.
 */
export function parseInlineSegments(input: string, isStreaming = false): InlineSegment[] {
  const segments: InlineSegment[] = [];
  let cursor = 0;

  while (cursor < input.length) {
    const nextBold = input.indexOf("**", cursor);
    const nextCode = input.indexOf("`", cursor);

    const hasBold = nextBold !== -1;
    const hasCode = nextCode !== -1;

    if (!hasBold && !hasCode) {
      segments.push({ type: "text", value: input.slice(cursor) });
      break;
    }

    const useBold = hasBold && (!hasCode || nextBold < nextCode);
    const start = useBold ? nextBold : nextCode;

    if (start > cursor) {
      segments.push({ type: "text", value: input.slice(cursor, start) });
    }

    if (useBold) {
      const close = input.indexOf("**", start + 2);
      if (close === -1) {
        const rest = input.slice(start + 2);
        if (rest.length > 0) {
          segments.push({
            type: isStreaming ? "bold" : "text",
            value: isStreaming ? rest : `**${rest}`,
          });
        }
        break;
      }
      const value = input.slice(start + 2, close);
      if (value.length > 0) {
        segments.push({ type: "bold", value });
      }
      cursor = close + 2;
    } else {
      const close = input.indexOf("`", start + 1);
      if (close === -1) {
        const rest = input.slice(start + 1);
        if (rest.length > 0) {
          segments.push({
            type: isStreaming ? "code" : "text",
            value: isStreaming ? rest : `\`${rest}`,
          });
        }
        break;
      }
      const value = input.slice(start + 1, close);
      if (value.length > 0) {
        segments.push({ type: "code", value });
      }
      cursor = close + 1;
    }
  }

  return segments;
}

/**
 * Parses markdown text into block nodes safe to render incrementally during streaming.
 */
export function parseMarkdownBlocks(raw: string): MarkdownBlock[] {
  const normalized = raw.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const blocks: MarkdownBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (trimmed.length === 0) {
      i += 1;
      continue;
    }

    // Fenced code block (handles unclosed fences cleanly while streaming)
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      let closed = false;
      i += 1;

      while (i < lines.length) {
        const codeLine = lines[i] ?? "";
        if (codeLine.trim().startsWith("```")) {
          closed = true;
          i += 1;
          break;
        }
        codeLines.push(codeLine);
        i += 1;
      }

      blocks.push({
        type: "code",
        language,
        code: codeLines.join("\n"),
        incomplete: !closed,
      });
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch?.[1]) {
      blocks.push({ type: "heading", text: headingMatch[1] });
      i += 1;
      continue;
    }

    // Bullet list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const itemLine = (lines[i] ?? "").trim();
        const match = itemLine.match(/^[-*]\s+(.+)$/);
        if (!match?.[1]) break;
        items.push(match[1]);
        i += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    // Paragraph (collapse consecutive non-special lines)
    const paragraphLines: string[] = [];
    while (i < lines.length) {
      const pLine = lines[i] ?? "";
      const pTrimmed = pLine.trim();
      if (
        pTrimmed.length === 0 ||
        pTrimmed.startsWith("```") ||
        /^#{1,3}\s+/.test(pTrimmed) ||
        /^[-*]\s+/.test(pTrimmed)
      ) {
        break;
      }
      paragraphLines.push(pTrimmed);
      i += 1;
    }

    if (paragraphLines.length > 0) {
      blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
    }
  }

  return blocks;
}
