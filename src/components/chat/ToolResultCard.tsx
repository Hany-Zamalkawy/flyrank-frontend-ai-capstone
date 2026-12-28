"use client";

import Link from "next/link";
import type {
  BuildReadingPlanOutput,
  DecadeBucket,
  ReadingPlanStep,
  SearchBooksOutput,
} from "@/lib/ai/tools";

export type ToolPartState =
  | "input-streaming"
  | "input-available"
  | "output-available"
  | "output-error";

export interface ToolPartViewData {
  toolCallId: string;
  toolName: string;
  state: ToolPartState;
  input?: unknown;
  output?: unknown;
  errorText?: string;
}

interface ToolResultCardProps {
  part: ToolPartViewData;
  onRetry?: (suggestedPrompt: string) => void;
}

const TOOL_LABELS: Record<string, string> = {
  searchBooksCatalog: "Catalog Search",
  buildReadingPlan: "Reading Plan Builder",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSearchBooksOutput(value: unknown): value is SearchBooksOutput {
  return (
    isRecord(value) &&
    typeof value.query === "string" &&
    Array.isArray(value.books) &&
    Array.isArray(value.decadeBreakdown)
  );
}

function isReadingPlanOutput(value: unknown): value is BuildReadingPlanOutput {
  return (
    isRecord(value) &&
    typeof value.goal === "string" &&
    typeof value.totalWeeks === "number" &&
    Array.isArray(value.items)
  );
}

function formatInputChips(input: unknown): Array<{ key: string; value: string }> {
  if (!isRecord(input)) return [];
  return Object.entries(input)
    .filter(([, val]) => val !== undefined && val !== null)
    .map(([key, val]) => ({
      key,
      value: typeof val === "string" ? val : String(val),
    }));
}

function DecadeBarChart({ data }: { data: DecadeBucket[] }) {
  if (data.length === 0) return null;
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const barWidth = 52;
  const gap = 14;
  const chartHeight = 76;
  const totalWidth = Math.max(data.length * (barWidth + gap), 160);

  return (
    <figure className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <figcaption className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Publication Decade Breakdown
      </figcaption>
      <svg
        viewBox={`0 0 ${totalWidth} ${chartHeight + 24}`}
        role="img"
        aria-label="Bar chart showing number of returned books per decade"
        className="h-24 w-full max-w-sm overflow-visible"
      >
        {data.map((bucket, index) => {
          const barHeight = Math.max(10, Math.round((bucket.count / maxCount) * chartHeight));
          const x = index * (barWidth + gap);
          const y = chartHeight - barHeight;

          return (
            <g key={bucket.label}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={6}
                className="fill-brand-500"
              />
              <text
                x={x + barWidth / 2}
                y={Math.max(10, y - 4)}
                textAnchor="middle"
                className="fill-slate-700 text-[10px] font-semibold"
              >
                {bucket.count}
              </text>
              <text
                x={x + barWidth / 2}
                y={chartHeight + 16}
                textAnchor="middle"
                className="fill-slate-500 text-[10px]"
              >
                {bucket.label}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

function WeeklyHoursChart({ items }: { items: ReadingPlanStep[] }) {
  if (items.length === 0) return null;
  const maxHours = Math.max(...items.map((item) => item.estimatedHours), 1);
  const barWidth = 44;
  const gap = 12;
  const chartHeight = 68;
  const totalWidth = Math.max(items.length * (barWidth + gap), 180);

  return (
    <figure className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <figcaption className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Estimated Weekly Study Hours
      </figcaption>
      <svg
        viewBox={`0 0 ${totalWidth} ${chartHeight + 24}`}
        role="img"
        aria-label="Bar chart showing estimated reading hours per week"
        className="h-24 w-full max-w-sm overflow-visible"
      >
        {items.map((item, index) => {
          const barHeight = Math.max(
            10,
            Math.round((item.estimatedHours / maxHours) * chartHeight)
          );
          const x = index * (barWidth + gap);
          const y = chartHeight - barHeight;

          return (
            <g key={item.week}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={6}
                className="fill-emerald-500"
              />
              <text
                x={x + barWidth / 2}
                y={Math.max(10, y - 4)}
                textAnchor="middle"
                className="fill-slate-700 text-[10px] font-semibold"
              >
                {item.estimatedHours}h
              </text>
              <text
                x={x + barWidth / 2}
                y={chartHeight + 16}
                textAnchor="middle"
                className="fill-slate-500 text-[10px]"
              >
                W{item.week}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/**
 * Distinct 4-state renderer for typed AI SDK tool parts:
 * 1. `input-streaming` -> muted dashed preparation skeleton
 * 2. `input-available` -> active indigo execution banner with validated params
 * 3. `output-available` -> rich domain UI component (book cards / timeline + SVG chart)
 * 4. `output-error` -> designed recovery error card with retry action
 */
export function ToolResultCard({ part, onRetry }: ToolResultCardProps) {
  const friendlyName = TOOL_LABELS[part.toolName] ?? part.toolName;

  // State 1: input-streaming — "What tool is the AI preparing?"
  if (part.state === "input-streaming") {
    return (
      <div
        role="status"
        aria-label={`Preparing ${friendlyName}`}
        className="tool-state-morph my-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600"
      >
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="thinking-dot h-2 w-2 rounded-full bg-slate-400"
          />
          <span className="font-medium">Preparing {friendlyName}...</span>
        </div>
        <div className="mt-2 h-2 w-2/3 animate-pulse rounded bg-slate-200" />
      </div>
    );
  }

  // State 2: input-available — "With what validated input is it running?"
  if (part.state === "input-available") {
    const chips = formatInputChips(part.input);
    return (
      <div
        role="status"
        aria-label={`Running ${friendlyName}`}
        className="tool-state-morph my-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-3 text-xs"
      >
        <div className="flex items-center gap-2 text-brand-700">
          <span
            aria-hidden="true"
            className="h-2 w-2 animate-ping rounded-full bg-brand-500"
          />
          <span className="font-semibold">Running {friendlyName}</span>
        </div>
        {chips.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <span
                key={chip.key}
                className="rounded-md border border-brand-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700"
              >
                {chip.key}: <strong>{chip.value}</strong>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // State 4: output-error — "What went wrong and how do I recover?"
  if (part.state === "output-error") {
    const fallbackPrompt =
      part.toolName === "buildReadingPlan"
        ? "Build me a 4-week Frontend reading plan"
        : "Recommend UX design books";

    return (
      <div
        role="alert"
        className="tool-state-morph my-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm"
      >
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-700"
          >
            !
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-red-900">
              {friendlyName} could not complete
            </p>
            <p className="mt-1 text-xs leading-relaxed text-red-700">
              {part.errorText || "An unexpected tool error occurred. Please retry."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(fallbackPrompt)}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                >
                  Retry with safe query
                </button>
              )}
              <Link
                href="/books"
                className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
              >
                Browse /books
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // State 3: output-available — Render real structured UI components
  if (part.toolName === "searchBooksCatalog" && isSearchBooksOutput(part.output)) {
    const data = part.output;
    return (
      <div className="tool-state-morph my-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
              {friendlyName} Results
            </p>
            <h3 className="text-sm font-semibold text-slate-900">
              {data.totalReturned} books for &ldquo;{data.query}&rdquo;
            </h3>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              data.source === "open-library"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {data.source === "open-library" ? "Open Library Live" : "Curated Catalog"}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {data.books.map((book) => (
            <div
              key={book.id}
              className="flex flex-col rounded-lg border border-slate-200 bg-slate-50/70 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold leading-snug text-slate-900">
                  {book.title}
                </p>
                {book.year && (
                  <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200">
                    {book.year}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600">{book.author}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
                  {book.subject}
                </span>
                <Link
                  href={`/books?q=${encodeURIComponent(book.title)}`}
                  className="shrink-0 text-[11px] font-medium text-brand-600 hover:underline"
                >
                  View &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>

        <DecadeBarChart data={data.decadeBreakdown} />
      </div>
    );
  }

  if (part.toolName === "buildReadingPlan" && isReadingPlanOutput(part.output)) {
    const plan = part.output;
    return (
      <div className="tool-state-morph my-2 rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
              Structured Reading Plan
            </p>
            <h3 className="text-sm font-semibold text-slate-900">
              {plan.totalWeeks}-week roadmap · {plan.totalHours} total hours
            </h3>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
            {plan.items.length} milestones
          </span>
        </div>

        <ol className="mt-3 space-y-2">
          {plan.items.map((item) => (
            <li
              key={item.week}
              className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                {item.week}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <span className="text-[11px] font-medium text-slate-500">
                    ~{item.estimatedHours}h
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  {item.author} · {item.focus}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <WeeklyHoursChart items={plan.items} />
      </div>
    );
  }

  return (
    <div className="tool-state-morph my-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
      <strong>{friendlyName}</strong> completed.
    </div>
  );
}
