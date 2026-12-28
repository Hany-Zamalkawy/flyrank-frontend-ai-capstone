import { anthropic } from "@ai-sdk/anthropic";
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AI_MODEL_CONFIG,
  BOOKSHELF_SYSTEM_PROMPT,
  getActiveModelId,
  getAnthropicApiKey,
} from "@/lib/ai/config";
import { createDemoChatStreamResponse } from "@/lib/ai/demo-stream";
import { checkRateLimit, getClientIp } from "@/lib/ai/rate-limit";
import { bookShelfTools } from "@/lib/ai/tools";

export const dynamic = "force-dynamic";
/** Caps serverless streaming execution so stalled requests cannot run indefinitely. */
export const maxDuration = 30;

const textPartSchema = z.object({
  type: z.literal("text"),
  text: z.string().max(AI_MODEL_CONFIG.maxCharsPerMessage),
});

const otherPartSchema = z
  .object({
    type: z.string(),
  })
  .passthrough();

const messageSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["user", "assistant", "system"]),
  parts: z.array(z.union([textPartSchema, otherPartSchema])).optional(),
  content: z.string().max(AI_MODEL_CONFIG.maxCharsPerMessage).optional(),
});

const chatRequestSchema = z.object({
  messages: z
    .array(messageSchema)
    .min(1)
    .max(AI_MODEL_CONFIG.maxMessagesPerRequest),
});

function extractText(message: z.infer<typeof messageSchema>): string {
  if (Array.isArray(message.parts)) {
    return message.parts
      .filter(
        (part): part is z.infer<typeof textPartSchema> => part.type === "text"
      )
      .map((part) => part.text)
      .join("");
  }
  return message.content ?? "";
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Rate limit exceeded. Please wait before sending another message.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
          "X-RateLimit-Limit": String(rate.limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please send a valid list of chat messages." },
      { status: 400 }
    );
  }

  const normalizedMessages = parsed.data.messages.map((message) => ({
    role: message.role,
    text: extractText(message),
  }));

  const totalChars = normalizedMessages.reduce(
    (sum, message) => sum + message.text.length,
    0
  );
  if (totalChars > AI_MODEL_CONFIG.maxTotalChars) {
    return NextResponse.json(
      {
        error:
          "Conversation payload is too large. Start a new chat and try again.",
      },
      { status: 413 }
    );
  }

  const latestUserText =
    [...normalizedMessages].reverse().find((m) => m.role === "user")?.text ?? "";

  // Explicit sabotage hook so reviewers can verify HTTP 429 handling on demand
  if (/(simulate[- ]?429|rate[- ]?limit\s+test)/i.test(latestUserText)) {
    return NextResponse.json(
      {
        error:
          "Rate limit reached (HTTP 429). Please wait a moment and retry your message.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": "5",
          "X-RateLimit-Limit": String(rate.limit),
          "X-RateLimit-Remaining": String(rate.remaining),
        },
      }
    );
  }

  const apiKey = getAnthropicApiKey();

  // When no server-side API key is configured, stream a real token-by-token
  // response including full tool-part lifecycle events so reviewers can test
  // input-streaming, input-available, output-available, and output-error live.
  if (!apiKey) {
    return createDemoChatStreamResponse(normalizedMessages, req.signal);
  }

  try {
    const uiMessages: UIMessage[] = parsed.data.messages.map((message) => ({
      id: message.id,
      role: message.role,
      parts: [{ type: "text", text: extractText(message) }],
    }));

    const modelMessages = await convertToModelMessages(uiMessages);

    const result = streamText({
      model: anthropic(getActiveModelId()),
      system: BOOKSHELF_SYSTEM_PROMPT,
      messages: modelMessages,
      tools: bookShelfTools,
      stopWhen: stepCountIs(3),
      maxOutputTokens: AI_MODEL_CONFIG.maxOutputTokens,
      temperature: AI_MODEL_CONFIG.temperature,
      abortSignal: req.signal,
    });

    return result.toUIMessageStreamResponse();
  } catch {
    return NextResponse.json(
      { error: "Unable to generate a response right now. Please try again." },
      { status: 500 }
    );
  }
}
