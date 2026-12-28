import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import {
  executeBuildReadingPlan,
  executeSearchBooksCatalog,
  isSimulatedToolError,
} from "@/lib/ai/tools";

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

function tokenizeIntoChunks(text: string): string[] {
  return text.match(/\S+\s*|\n+/g) ?? [text];
}

function chooseSearchQuery(latest: string): string {
  if (isSimulatedToolError(latest)) return "simulate-error";
  if (/(ux|ui|design|accessib)/i.test(latest)) return "design";
  if (/(system|data|backend|scale|architecture|refactor)/i.test(latest)) {
    return "software engineering";
  }
  if (/(javascript|js|react|frontend|typescript)/i.test(latest)) {
    return "javascript";
  }
  const cleaned = latest.replace(/^(search|find|recommend|show)\s+(me\s+)?(books?\s+(on|about|for)\s+)?/i, "").trim();
  return cleaned.length >= 2 ? cleaned.slice(0, 60) : "javascript";
}

function chooseWeeks(latest: string): number {
  const match = latest.match(/\b([2-6])\s*-?\s*week/i);
  if (match?.[1]) return Number(match[1]);
  return 4;
}

/**
 * Streams a realistic AI SDK v7 UI message stream including full tool-part
 * lifecycle events (`input-streaming` -> `input-available` -> `output-available`
 * or `output-error`) followed by token-by-token assistant commentary.
 */
export function createDemoChatStreamResponse(
  history: SimpleMessage[],
  abortSignal: AbortSignal
): Response {
  const userMessages = history.filter((m) => m.role === "user");
  const latest = userMessages[userMessages.length - 1]?.text.trim() ?? "";
  const lower = latest.toLowerCase();
  const isCodeOnly = /(code snippet|typescript snippet|config snippet)/i.test(lower);
  const isMidStreamError = /(simulate[- ]?mid[- ]?stream|mid[- ]?stream\s+error)/i.test(lower);
  const useReadingPlan = /(plan|roadmap|schedule|week|study)/i.test(lower);
  const turnCount = userMessages.length;

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      await delay(300, abortSignal);
      if (abortSignal.aborted) return;

      if (isMidStreamError) {
        const textId = `demo-miderr-${Date.now()}`;
        const partial =
          "Starting your recommendation: first, take a look at **Clean Code** and ";
        writer.write({ type: "text-start", id: textId });
        for (const chunk of tokenizeIntoChunks(partial)) {
          if (abortSignal.aborted) return;
          writer.write({ type: "text-delta", id: textId, delta: chunk });
          await delay(35, abortSignal);
        }
        writer.write({ type: "text-end", id: textId });
        writer.write({
          type: "error",
          errorText:
            "Stream interrupted mid-response (simulated connection drop). Your partial text is preserved — click Retry last message to recover.",
        });
        return;
      }

      let commentary = "";

      if (isCodeOnly) {
        commentary =
          "Here is how BookShelf keeps its AI configuration server-only:\n\n```ts\nexport function getAIConfigStatus() {\n  const hasKey = Boolean(process.env.ANTHROPIC_API_KEY?.trim());\n  return {\n    provider: hasKey ? \"anthropic\" : \"demo\",\n    model: hasKey ? process.env.ANTHROPIC_MODEL ?? \"claude-sonnet-4-20250514\" : \"demo\",\n  };\n}\n```\n\nAsk me to search books, build a weekly reading plan, or **simulate a tool error** to test the UI state machine.";
      } else if (useReadingPlan) {
        const toolCallId = `call_plan_${Date.now()}`;
        const inputPayload = {
          goal: latest.slice(0, 100) || "Frontend & AI Engineering",
          weeks: chooseWeeks(latest),
        };
        const rawJson = JSON.stringify(inputPayload);

        writer.write({
          type: "tool-input-start",
          toolCallId,
          toolName: "buildReadingPlan",
        });

        for (let i = 0; i < rawJson.length; i += 14) {
          if (abortSignal.aborted) return;
          writer.write({
            type: "tool-input-delta",
            toolCallId,
            inputTextDelta: rawJson.slice(i, i + 14),
          });
          await delay(35, abortSignal);
        }

        if (abortSignal.aborted) return;
        writer.write({
          type: "tool-input-available",
          toolCallId,
          toolName: "buildReadingPlan",
          input: inputPayload,
        });

        await delay(420, abortSignal);
        if (abortSignal.aborted) return;

        try {
          const output = await executeBuildReadingPlan(inputPayload);
          writer.write({
            type: "tool-output-available",
            toolCallId,
            output,
          });
          commentary = `${
            turnCount > 1 ? `Building on turn ${turnCount}, ` : ""
          }I generated a **${output.totalWeeks}-week plan** totaling **${output.totalHours} study hours** in the chart above. Ask to compare any two titles or adjust the number of weeks.`;
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Reading plan tool failed.";
          writer.write({
            type: "tool-output-error",
            toolCallId,
            errorText: message,
          });
          commentary =
            "The reading plan tool failed as shown in the error card above. Use **Retry** or ask for a valid topic like *Frontend architecture*.";
        }
      } else {
        const toolCallId = `call_search_${Date.now()}`;
        const inputPayload = {
          query: chooseSearchQuery(latest),
          limit: 4,
        };
        const rawJson = JSON.stringify(inputPayload);

        writer.write({
          type: "tool-input-start",
          toolCallId,
          toolName: "searchBooksCatalog",
        });

        for (let i = 0; i < rawJson.length; i += 12) {
          if (abortSignal.aborted) return;
          writer.write({
            type: "tool-input-delta",
            toolCallId,
            inputTextDelta: rawJson.slice(i, i + 12),
          });
          await delay(35, abortSignal);
        }

        if (abortSignal.aborted) return;
        writer.write({
          type: "tool-input-available",
          toolCallId,
          toolName: "searchBooksCatalog",
          input: inputPayload,
        });

        await delay(450, abortSignal);
        if (abortSignal.aborted) return;

        try {
          const output = await executeSearchBooksCatalog(inputPayload);
          writer.write({
            type: "tool-output-available",
            toolCallId,
            output,
          });
          commentary = `${
            turnCount > 1 ? `Following up on our chat (turn ${turnCount}), ` : ""
          }I returned **${output.totalReturned} books** for **"${output.query}"** above (source: \`${output.source}\`). Try asking for a **4-week reading plan** to see the second tool in action!`;
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Book search tool failed.";
          writer.write({
            type: "tool-output-error",
            toolCallId,
            errorText: message,
          });
          commentary =
            "The catalog search failed, so I kept our conversation intact and rendered the designed recovery state above. Click **Retry** or try searching for **UX design** instead.";
        }
      }

      if (abortSignal.aborted) return;

      const textId = `demo-text-${Date.now()}`;
      writer.write({ type: "text-start", id: textId });
      for (const chunk of tokenizeIntoChunks(commentary)) {
        if (abortSignal.aborted) break;
        writer.write({ type: "text-delta", id: textId, delta: chunk });
        await delay(24, abortSignal);
      }
      writer.write({ type: "text-end", id: textId });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
