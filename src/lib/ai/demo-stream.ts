import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import { FALLBACK_BOOKS } from "@/services/bookService";

interface SimpleMessage {
  role: "user" | "assistant" | "system";
  text: string;
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      resolve();
    }

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function formatBookBullet(title: string, author: string, year: number | null, why: string): string {
  const yearLabel = year ? ` (${year})` : "";
  return `- **${title}** — ${author}${yearLabel}: ${why}`;
}

function buildDemoReply(history: SimpleMessage[]): string {
  const userMessages = history.filter((m) => m.role === "user");
  const latest = userMessages[userMessages.length - 1]?.text.trim() ?? "";
  const lower = latest.toLowerCase();
  const turnCount = userMessages.length;

  const priorUserContext =
    turnCount > 1
      ? `Following up on our conversation (turn ${turnCount}), here is the next step:\n\n`
      : "";

  if (/(plan|roadmap|schedule|week|study)/i.test(lower)) {
    return `${priorUserContext}Here is a **4-week Frontend & AI Engineering reading plan** using titles from the BookShelf catalog:\n\n- **Week 1:** **Eloquent JavaScript** (Marijn Haverbeke) — sharpen core JS mechanics and async control flow.\n- **Week 2:** **You Don't Know JS** (Kyle Simpson) — master scope, closures, and runtime behavior.\n- **Week 3:** **Don't Make Me Think** (Steve Krug) — practical usability and clear interface hierarchy.\n- **Week 4:** **Clean Code** (Robert C. Martin) — naming, refactoring, and readable module boundaries.\n\n**Tip:** Pair each week with one small PR and write a short takeaway note in your Reading List. Want me to adapt this for a lighter daily pace?`;
  }

  if (/(design|ux|ui|accessib)/i.test(lower)) {
    return `${priorUserContext}For stronger UI and UX intuition, start with these two classics:\n\n${formatBookBullet(
      "Don't Make Me Think",
      "Steve Krug",
      2000,
      "fast, concrete rules for scannable layouts and intuitive navigation."
    )}\n${formatBookBullet(
      "The Design of Everyday Things",
      "Don Norman",
      1988,
      "mental models, affordances, and feedback loops that translate straight to UI components."
    )}\n\nAsk me to turn these into a UI review checklist for your capstone screens!`;
  }

  if (/(system|backend|data|scale|architecture|refactor)/i.test(lower)) {
    return `${priorUserContext}To level up on architecture and maintainability, explore:\n\n${formatBookBullet(
      "Refactoring",
      "Martin Fowler",
      1999,
      "safe, step-by-step code improvements backed by automated tests."
    )}\n${formatBookBullet(
      "Designing Data-Intensive Applications",
      "Martin Kleppmann",
      2017,
      "clear mental models for reliability, caching, queues, and API boundaries."
    )}\n\nWant a side-by-side comparison of which one to read first for frontend work?`;
  }

  if (/(compare|difference|vs|better)/i.test(lower)) {
    return `${priorUserContext}Quick comparison of two popular picks in your catalog:\n\n- **Clean Code** — best for everyday function naming, small helpers, and code-review habits.\n- **The Pragmatic Programmer** — broader career habits covering debugging, automation, and incremental delivery.\n\nIf you are actively shipping weekly PRs, start with **The Pragmatic Programmer** for workflow leverage, then dip into **Clean Code** during refactor passes.`;
  }

  if (/(code|snippet|example|markdown)/i.test(lower)) {
    return `${priorUserContext}Here is a small example showing how BookShelf keeps its AI config typed and server-only:\n\n\`\`\`ts\nexport function getAIConfigStatus() {\n  const hasKey = Boolean(process.env.ANTHROPIC_API_KEY?.trim());\n  return {\n    provider: hasKey ? "anthropic" : "demo",\n    model: hasKey ? process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514" : "demo",\n  };\n}\n\`\`\`\n\nNotice how the secret itself never leaves the server route handler. Ask for a reading plan or book comparison anytime!`;
  }

  const matched = FALLBACK_BOOKS.filter(
    (book) =>
      latest.length > 2 &&
      (book.title.toLowerCase().includes(lower) ||
        book.author.toLowerCase().includes(lower) ||
        book.subject.toLowerCase().includes(lower))
  ).slice(0, 3);

  if (matched.length > 0) {
    const list = matched
      .map((book) =>
        formatBookBullet(
          book.title,
          book.author,
          book.year,
          `great pick under **${book.subject}**.`
        )
      )
      .join("\n");
    return `${priorUserContext}I found matching picks in the BookShelf catalog for **"${latest}"**:\n\n${list}\n\nYou can save any of these on the **/books** discovery page, or ask me for a study roadmap around them.`;
  }

  const defaults = FALLBACK_BOOKS.slice(0, 3)
    .map((book) =>
      formatBookBullet(
        book.title,
        book.author,
        book.year,
        `recommended for building strong **${book.subject}** foundations.`
      )
    )
    .join("\n");

  return `${priorUserContext}Great question! Based on "${latest || "your reading goals"}", here are three strong starting picks from BookShelf:\n\n${defaults}\n\nTry asking for a **4-week reading plan**, a **UX book list**, or a **code example** to keep testing multi-turn streaming and stop/resume behavior.`;
}

function tokenizeIntoChunks(text: string): string[] {
  return text.match(/\S+\s*|\n+/g) ?? [text];
}

/**
 * Streams a realistic token-by-token UI message stream when `ANTHROPIC_API_KEY`
 * is not configured on the server. Respects `abortSignal` so Stop works cleanly.
 */
export function createDemoChatStreamResponse(
  history: SimpleMessage[],
  abortSignal: AbortSignal
): Response {
  const fullText = buildDemoReply(history);
  const chunks = tokenizeIntoChunks(fullText);
  const textId = `demo-text-${Date.now()}`;

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      // Brief thinking pause so the thinking-to-first-token handoff is visible
      await delay(450, abortSignal);
      if (abortSignal.aborted) return;

      writer.write({ type: "text-start", id: textId });

      for (const chunk of chunks) {
        if (abortSignal.aborted) {
          break;
        }
        writer.write({ type: "text-delta", id: textId, delta: chunk });
        await delay(28, abortSignal);
      }

      writer.write({ type: "text-end", id: textId });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
