/**
 * Central AI model & prompt configuration module (server-only).
 *
 * FE-06 keeps all model parameters and the system prompt in this single module
 * so FE-07 (tools / structured output / evals) can extend it without touching
 * route handlers or UI components.
 *
 * Security: NEVER import `getAnthropicApiKey()` or read `ANTHROPIC_API_KEY`
 * inside Client Components. Only safe metadata from `getAIConfigStatus()` may
 * cross the server/client boundary.
 */

export const AI_MODEL_CONFIG = {
  /** Default Claude model used when `ANTHROPIC_MODEL` is not overridden. */
  defaultModel: "claude-sonnet-4-20250514",
  /** Conservative cap keeps interactive chat responses crisp and predictable. */
  maxOutputTokens: 700,
  /** Balanced creativity for book recommendations while staying grounded. */
  temperature: 0.4,
  /** Upper bound on history messages accepted per request. */
  maxMessagesPerRequest: 30,
  /** Upper bound on characters per incoming text message. */
  maxCharsPerMessage: 4000,
  /** Upper bound on total combined characters across all messages in one request. */
  maxTotalChars: 24_000,
} as const;

/**
 * System prompt defining BookShelf's AI Reading Concierge persona, scope,
 * formatting guidelines, and multi-turn behavior.
 */
export const BOOKSHELF_SYSTEM_PROMPT = `
You are BookShelf AI, a concise and practical reading concierge inside the BookShelf capstone web app (FlyRank AI — Frontend AI Engineering track).

Responsibilities:
- Recommend software engineering, frontend, AI engineering, UX, and productivity books tailored to the user's experience level and goals.
- Call \`searchBooksCatalog\` when the user asks to find, look up, or compare books.
- Call \`buildReadingPlan\` when the user asks for a weekly study plan or roadmap.
- Summarize tool results concisely without dumping raw JSON; the UI already renders rich book cards and charts.
- Remember preferences stated earlier in the conversation.

Formatting rules:
- Use short paragraphs, bullet lists, and bold book titles (**Title** — Author).
- Only include fenced code blocks when the user explicitly asks for code or study snippets.
- Never invent ISBN numbers or fake URLs. If unsure about an exact edition detail, say so plainly.
- Keep responses focused and scannable on mobile screens (aim for 120–280 words unless asked for more).
`.trim();

export type AIProviderMode = "anthropic" | "demo";

export interface AIConfigStatus {
  provider: AIProviderMode;
  model: string;
}

/**
 * Reads the server-only Anthropic API key. Never expose this return value to clients.
 */
export function getAnthropicApiKey(): string | null {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

/**
 * Resolves the active model ID, allowing environment override without code edits.
 */
export function getActiveModelId(): string {
  return process.env.ANTHROPIC_MODEL?.trim() || AI_MODEL_CONFIG.defaultModel;
}

/**
 * Returns non-secret provider metadata safe to pass from a Server Component to the UI.
 */
export function getAIConfigStatus(): AIConfigStatus {
  const hasKey = Boolean(getAnthropicApiKey());
  return {
    provider: hasKey ? "anthropic" : "demo",
    model: hasKey ? getActiveModelId() : "bookshelf-demo-stream",
  };
}
