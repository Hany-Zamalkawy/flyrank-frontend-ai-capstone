"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import type { AIConfigStatus } from "@/lib/ai/config";
import { MessageContent } from "./MessageContent";
import {
  ToolResultCard,
  type ToolPartState,
  type ToolPartViewData,
} from "./ToolResultCard";

const STORAGE_KEY = "bookshelf_chat_messages_v2";
const BOTTOM_PIN_THRESHOLD_PX = 64;
const SLOW_RESPONSE_THRESHOLD_MS = 3000;

const STARTER_PROMPTS = [
  "Recommend two classic UX & design books",
  "Build me a 4-week Frontend & AI reading plan",
  "Search software engineering books",
];

const SABOTAGE_PROMPTS = [
  "Simulate a tool error to test recovery",
  "Simulate mid-stream error",
  "Simulate 429 rate limit",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
}

function extractToolPart(part: unknown): ToolPartViewData | null {
  if (!isRecord(part) || typeof part.type !== "string") return null;
  if (!part.type.startsWith("tool-") && part.type !== "dynamic-tool") {
    return null;
  }

  const state = part.state;
  if (
    state !== "input-streaming" &&
    state !== "input-available" &&
    state !== "output-available" &&
    state !== "output-error"
  ) {
    return null;
  }

  const toolName =
    part.type === "dynamic-tool" && typeof part.toolName === "string"
      ? part.toolName
      : part.type.replace(/^tool-/, "");

  const toolCallId =
    typeof part.toolCallId === "string" ? part.toolCallId : `${toolName}-call`;

  return {
    toolCallId,
    toolName,
    state: state as ToolPartState,
    input: part.input,
    output: part.output,
    errorText: typeof part.errorText === "string" ? part.errorText : undefined,
  };
}

function hasVisibleAssistantContent(message: UIMessage): boolean {
  return message.parts.some((part) => {
    if (part.type === "text") return part.text.trim().length > 0;
    return extractToolPart(part) !== null;
  });
}

function loadStoredMessages(): UIMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as UIMessage[]) : [];
  } catch {
    return [];
  }
}

export function formatChatError(error: Error, isOffline: boolean): {
  title: string;
  description: string;
} {
  const message = error.message || "";

  if (isOffline || /failed to fetch|network/i.test(message)) {
    return {
      title: "Connection lost",
      description:
        "You appear to be offline or the network dropped before finishing. Check your connection and retry your last message.",
    };
  }

  if (/429|rate limit|too many requests/i.test(message)) {
    return {
      title: "Rate limit reached",
      description:
        "Too many requests arrived in a short window. Wait a few seconds, then retry your last message.",
    };
  }

  if (/interrupted|mid-response|stream/i.test(message)) {
    return {
      title: "Stream interrupted mid-response",
      description:
        "Any partial reply above was preserved. Retry your last message to generate a fresh response.",
    };
  }

  return {
    title: "Response failed",
    description:
      message || "Something went wrong while generating a reply. Retry your last message to continue.",
  };
}

interface ChatInterfaceProps {
  configStatus: AIConfigStatus;
  initialPrompt?: string;
}

export function ChatInterface({
  configStatus,
  initialPrompt = "",
}: ChatInterfaceProps) {
  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat" }),
    []
  );

  const {
    messages,
    sendMessage,
    regenerate,
    stop,
    status,
    error,
    setMessages,
    clearError,
  } = useChat({
    id: "bookshelf-concierge",
    transport,
  });

  const [input, setInput] = useState(initialPrompt);
  const [inputHint, setInputHint] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [stoppedNotice, setStoppedNotice] = useState(false);
  const [isPinnedToBottom, setIsPinnedToBottom] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [isSlowWait, setIsSlowWait] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isBusy = status === "submitted" || status === "streaming";
  const lastMessage = messages[messages.length - 1];
  const lastAssistantHasContent =
    lastMessage?.role === "assistant" && hasVisibleAssistantContent(lastMessage);
  const showThinkingIndicator =
    status === "submitted" ||
    (status === "streaming" && !lastAssistantHasContent);
  const lastAssistantSignature =
    lastMessage?.role === "assistant"
      ? `${getMessageText(lastMessage).length}:${lastMessage.parts.length}`
      : "";

  // Track browser online/offline state for immediate feedback before send
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOffline(!window.navigator.onLine);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Reassure the user if the first token takes longer than 3 seconds
  useEffect(() => {
    if (!showThinkingIndicator) {
      setIsSlowWait(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setIsSlowWait(true);
    }, SLOW_RESPONSE_THRESHOLD_MS);

    return () => window.clearTimeout(timer);
  }, [showThinkingIndicator]);

  // Restore saved conversation once on mount
  useEffect(() => {
    const stored = loadStoredMessages();
    if (stored.length > 0) {
      setMessages(stored);
    }
    setHydrated(true);
  }, [setMessages]);

  // Persist completed or partial messages (survives refresh & Stop)
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [hydrated, messages]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  // Auto-scroll ONLY while pinned to the bottom; never fight the user scrolling up
  useEffect(() => {
    if (!isPinnedToBottom) return;
    scrollToBottom(isBusy ? "auto" : "smooth");
  }, [
    isBusy,
    isPinnedToBottom,
    lastAssistantSignature,
    messages.length,
    scrollToBottom,
  ]);

  function handleScroll() {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setIsPinnedToBottom(distanceFromBottom <= BOTTOM_PIN_THRESHOLD_PX);
  }

  function handleJumpToLatest() {
    setIsPinnedToBottom(true);
    scrollToBottom("smooth");
  }

  const submitPrompt = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) {
        setInputHint("Type a question or pick one of the starter prompts above.");
        return;
      }
      if (isBusy) return;

      setInputHint(null);
      setStoppedNotice(false);
      clearError();
      setInput("");
      setIsPinnedToBottom(true);

      await sendMessage({ text: trimmed });
    },
    [clearError, isBusy, sendMessage]
  );

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitPrompt(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape" && isBusy) {
      event.preventDefault();
      handleStop();
      return;
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitPrompt(input);
    }
  }

  function handleStop() {
    stop();
    setStoppedNotice(true);
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }

  async function handleRetry() {
    if (isBusy || isRetrying) return;
    setIsRetrying(true);
    setStoppedNotice(false);
    clearError();
    setIsPinnedToBottom(true);
    try {
      await regenerate();
    } finally {
      setIsRetrying(false);
    }
  }

  function handleClearChat() {
    if (isBusy) stop();
    setMessages([]);
    setStoppedNotice(false);
    setInputHint(null);
    clearError();
    setIsPinnedToBottom(true);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    textareaRef.current?.focus();
  }

  const friendlyError = error ? formatChatError(error, isOffline) : null;

  return (
    <main className="mx-auto flex h-[calc(100dvh-4rem)] max-w-4xl flex-col px-2.5 py-2.5 sm:px-6 sm:py-6">
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Header bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h1 className="text-base font-semibold text-slate-900 sm:text-lg">
              BookShelf AI Concierge
            </h1>
            <p className="truncate text-xs text-slate-500">
              {configStatus.provider === "anthropic"
                ? `Live Claude stream + tools (${configStatus.model})`
                : "Demo stream + tools (set server-only ANTHROPIC_API_KEY for live Claude)"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                isOffline
                  ? "bg-amber-50 text-amber-800"
                  : configStatus.provider === "anthropic"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-brand-50 text-brand-700"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  isOffline
                    ? "bg-amber-500"
                    : configStatus.provider === "anthropic"
                    ? "bg-emerald-500"
                    : "bg-brand-500"
                }`}
              />
              {isOffline
                ? "Offline"
                : configStatus.provider === "anthropic"
                ? "Claude Live"
                : "Demo Stream"}
            </span>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              >
                New chat
              </button>
            )}
          </div>
        </div>

        {/* Offline warning strip */}
        {isOffline && (
          <div
            role="status"
            className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800"
          >
            You are currently offline. Reconnect to send new messages or retry failed replies.
          </div>
        )}

        {/* Scrollable message viewport (overscroll-contain prevents iOS rubber-band fighting auto-scroll) */}
        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            role="log"
            aria-live="polite"
            aria-atomic="false"
            aria-relevant="additions text"
            aria-label="Chat messages"
            className="h-full space-y-4 overflow-y-auto overscroll-contain px-3.5 py-4 sm:px-6 sm:py-5"
          >
            {messages.length === 0 ? (
              <div className="flex min-h-full flex-col items-center justify-center py-6 text-center">
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  FE-06 · FE-07 · FE-08
                </span>
                <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-900">
                  What would you like to read next?
                </h2>
                <p className="mt-2 max-w-md text-sm text-slate-600">
                  Ask for book searches or weekly reading plans — or click a sabotage prompt below to test failure and recovery states live.
                </p>

                <div className="mt-5 grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-3">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void submitPrompt(prompt)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <div className="mt-4 w-full max-w-lg border-t border-slate-100 pt-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    Test failure states (FE-08)
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {SABOTAGE_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void submitPrompt(prompt)}
                        className="rounded-full border border-red-200 bg-red-50/60 px-3 py-1 text-[11px] font-medium text-red-700 transition hover:border-red-300 hover:bg-red-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((message, index) => {
                const isUser = message.role === "user";
                const isLastMessage = index === messages.length - 1;
                const isMessageStreaming =
                  !isUser && isLastMessage && status === "streaming";

                if (!isUser && !hasVisibleAssistantContent(message) && isMessageStreaming) {
                  return null;
                }

                return (
                  <div
                    key={message.id}
                    className={`chat-message-enter flex ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-4 py-3 sm:max-w-[84%] ${
                        isUser
                          ? "rounded-br-sm bg-brand-600 text-sm text-white"
                          : "w-full rounded-bl-sm border border-slate-200 bg-slate-50 text-slate-900"
                      }`}
                    >
                      <p
                        className={`mb-1 text-[11px] font-semibold uppercase tracking-wide ${
                          isUser ? "text-indigo-100" : "text-slate-500"
                        }`}
                      >
                        {isUser ? "You" : "BookShelf AI"}
                      </p>

                      {isUser ? (
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {getMessageText(message)}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {message.parts.map((part, partIndex) => {
                            if (part.type === "text") {
                              if (part.text.trim().length === 0) return null;
                              return (
                                <MessageContent
                                  key={`${message.id}-text-${partIndex}`}
                                  text={part.text}
                                  isStreaming={isMessageStreaming}
                                />
                              );
                            }

                            const toolPart = extractToolPart(part);
                            if (toolPart) {
                              return (
                                <ToolResultCard
                                  key={toolPart.toolCallId}
                                  part={toolPart}
                                  onRetry={(prompt) => void submitPrompt(prompt)}
                                />
                              );
                            }

                            return null;
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Smooth thinking indicator -> slow wait notice -> first-token handoff */}
            {showThinkingIndicator && (
              <div
                role="status"
                aria-label="Assistant is thinking"
                className="chat-message-enter flex justify-start"
              >
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600">
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="thinking-dot h-1.5 w-1.5 rounded-full bg-brand-500" />
                    <span className="thinking-dot h-1.5 w-1.5 rounded-full bg-brand-500 [animation-delay:150ms]" />
                    <span className="thinking-dot h-1.5 w-1.5 rounded-full bg-brand-500 [animation-delay:300ms]" />
                  </span>
                  <span>
                    {isSlowWait
                      ? "Still working on your response — press Stop anytime."
                      : "Thinking..."}
                  </span>
                </div>
              </div>
            )}

            {stoppedNotice && !isBusy && (
              <p role="status" className="text-center text-xs text-slate-500">
                Generation stopped — partial response kept above. Send another message anytime.
              </p>
            )}

            {/* Calm, designed error recovery card with single-message Retry */}
            {friendlyError && (
              <div
                role="alert"
                className="tool-state-morph rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm"
              >
                <p className="font-semibold text-amber-900">
                  {friendlyError.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  {friendlyError.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleRetry()}
                    disabled={isRetrying || isBusy}
                    className="rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
                  >
                    {isRetrying ? "Retrying..." : "Retry last message"}
                  </button>
                  <button
                    type="button"
                    onClick={clearError}
                    className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-100"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>

          {!isPinnedToBottom && messages.length > 0 && (
            <button
              type="button"
              onClick={handleJumpToLatest}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-600 shadow-md transition hover:bg-brand-50"
            >
              Jump to latest &darr;
            </button>
          )}
        </div>

        {/* Sticky mobile-Safari-safe composer (text-base prevents iOS auto-zoom) */}
        <form
          onSubmit={handleFormSubmit}
          className="border-t border-slate-200 bg-slate-50/70 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4"
        >
          <div className="flex items-end gap-2">
            <label htmlFor="chat-composer" className="sr-only">
              Message BookShelf AI
            </label>
            <textarea
              ref={textareaRef}
              id="chat-composer"
              rows={1}
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                if (inputHint) setInputHint(null);
              }}
              onKeyDown={handleKeyDown}
              disabled={isBusy}
              placeholder={
                isBusy
                  ? "Streaming response... press Stop to interrupt"
                  : "Ask about books, plans, or test a failure state..."
              }
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100 sm:text-sm"
            />

            {isBusy ? (
              <button
                type="button"
                onClick={handleStop}
                aria-label="Stop generating response"
                aria-keyshortcuts="Escape"
                className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
              >
                Send
              </button>
            )}
          </div>

          {inputHint ? (
            <p role="status" className="mt-1.5 text-xs text-amber-700">
              {inputHint}
            </p>
          ) : (
            <p className="mt-1.5 hidden text-[11px] text-slate-500 sm:block">
              Press{" "}
              <kbd className="rounded border border-slate-300 bg-white px-1 font-mono text-[10px]">
                Enter
              </kbd>{" "}
              to send ·{" "}
              <kbd className="rounded border border-slate-300 bg-white px-1 font-mono text-[10px]">
                Shift + Enter
              </kbd>{" "}
              for a new line.
            </p>
          )}
        </form>
      </section>
    </main>
  );
}
