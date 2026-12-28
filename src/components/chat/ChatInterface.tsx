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

const STORAGE_KEY = "bookshelf_chat_messages_v1";
const BOTTOM_PIN_THRESHOLD_PX = 64;

const STARTER_PROMPTS = [
  "Build me a 4-week Frontend & AI reading plan",
  "Recommend two classic UX & design books",
  "Compare Clean Code vs The Pragmatic Programmer",
  "Show a TypeScript code snippet for server-only AI config",
];

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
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

interface ChatInterfaceProps {
  configStatus: AIConfigStatus;
}

export function ChatInterface({ configStatus }: ChatInterfaceProps) {
  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat" }),
    []
  );

  const { messages, sendMessage, stop, status, error, setMessages, clearError } =
    useChat({
      id: "bookshelf-concierge",
      transport,
    });

  const [input, setInput] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [stoppedNotice, setStoppedNotice] = useState(false);
  const [isPinnedToBottom, setIsPinnedToBottom] = useState(true);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isBusy = status === "submitted" || status === "streaming";
  const lastMessage = messages[messages.length - 1];
  const lastAssistantText =
    lastMessage?.role === "assistant" ? getMessageText(lastMessage) : "";
  const showThinkingIndicator =
    status === "submitted" ||
    (status === "streaming" && lastAssistantText.trim().length === 0);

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
  }, [isBusy, isPinnedToBottom, lastAssistantText, messages.length, scrollToBottom]);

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

  async function submitPrompt(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || isBusy) return;

    setStoppedNotice(false);
    clearError();
    setInput("");
    setIsPinnedToBottom(true);

    await sendMessage({ text: trimmed });
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitPrompt(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitPrompt(input);
    }
  }

  function handleStop() {
    stop();
    setStoppedNotice(true);
    // Re-focus input immediately so "Stop, then send again" feels effortless
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }

  function handleClearChat() {
    if (isBusy) stop();
    setMessages([]);
    setStoppedNotice(false);
    clearError();
    setIsPinnedToBottom(true);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    textareaRef.current?.focus();
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-4xl flex-col px-3 py-3 sm:px-6 sm:py-6">
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Header bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h1 className="text-base font-semibold text-slate-900 sm:text-lg">
              BookShelf AI Concierge
            </h1>
            <p className="truncate text-xs text-slate-500">
              {configStatus.provider === "anthropic"
                ? `Live Claude stream (${configStatus.model})`
                : "Demo stream mode (set server-only ANTHROPIC_API_KEY for live Claude)"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                configStatus.provider === "anthropic"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-brand-50 text-brand-700"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  configStatus.provider === "anthropic"
                    ? "bg-emerald-500"
                    : "bg-brand-500"
                }`}
              />
              {configStatus.provider === "anthropic" ? "Claude Live" : "Demo Stream"}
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

        {/* Scrollable message viewport */}
        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
            className="h-full space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
          >
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  FE-06 · Streaming Chat
                </span>
                <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-900">
                  What would you like to read next?
                </h2>
                <p className="mt-2 max-w-md text-sm text-slate-600">
                  Ask for book recommendations, comparisons, or a multi-week reading
                  plan. Try pressing <strong>Stop</strong> mid-stream and sending a
                  follow-up.
                </p>

                <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void submitPrompt(prompt)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message, index) => {
                const isUser = message.role === "user";
                const text = getMessageText(message);
                const isLastMessage = index === messages.length - 1;
                const isMessageStreaming =
                  !isUser && isLastMessage && status === "streaming";

                if (!isUser && text.length === 0 && isMessageStreaming) {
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
                      className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[78%] ${
                        isUser
                          ? "rounded-br-sm bg-brand-600 text-sm text-white"
                          : "rounded-bl-sm border border-slate-200 bg-slate-50 text-slate-900"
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
                        <p className="whitespace-pre-wrap leading-relaxed">{text}</p>
                      ) : (
                        <MessageContent
                          text={text}
                          isStreaming={isMessageStreaming}
                        />
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Smooth thinking indicator -> first-token handoff */}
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
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            {stoppedNotice && !isBusy && (
              <p
                role="status"
                className="text-center text-xs text-slate-500"
              >
                Generation stopped — partial response kept above. Send another message anytime.
              </p>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error.message || "Something went wrong while streaming."}
              </div>
            )}
          </div>

          {/* Floating "Jump to latest" button when user scrolls up */}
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

        {/* Sticky mobile-friendly composer */}
        <form
          onSubmit={handleFormSubmit}
          className="border-t border-slate-200 bg-slate-50/70 p-3 sm:p-4"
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
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isBusy}
              placeholder={
                isBusy
                  ? "Streaming response... press Stop to interrupt"
                  : "Ask about books, UX, or a reading plan..."
              }
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100"
            />

            {isBusy ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={input.trim().length === 0}
                className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
              >
                Send
              </button>
            )}
          </div>
          <p className="mt-1.5 hidden text-[11px] text-slate-500 sm:block">
            Press <kbd className="rounded border border-slate-300 bg-white px-1 font-mono text-[10px]">Enter</kbd> to send ·{" "}
            <kbd className="rounded border border-slate-300 bg-white px-1 font-mono text-[10px]">Shift + Enter</kbd> for a new line.
          </p>
        </form>
      </section>
    </div>
  );
}
