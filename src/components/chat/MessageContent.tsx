import {
  parseInlineSegments,
  parseMarkdownBlocks,
} from "@/lib/chat-markdown";

interface MessageContentProps {
  text: string;
  isStreaming?: boolean;
}

function InlineText({
  text,
  isStreaming,
}: {
  text: string;
  isStreaming: boolean;
}) {
  const segments = parseInlineSegments(text, isStreaming);

  return (
    <>
      {segments.map((segment, index) => {
        if (segment.type === "bold") {
          return (
            <strong key={index} className="font-semibold text-slate-900">
              {segment.value}
            </strong>
          );
        }
        if (segment.type === "code") {
          return (
            <code
              key={index}
              className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-800"
            >
              {segment.value}
            </code>
          );
        }
        return <span key={index}>{segment.value}</span>;
      })}
    </>
  );
}

export function MessageContent({ text, isStreaming = false }: MessageContentProps) {
  const blocks = parseMarkdownBlocks(text);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-800">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h3 key={index} className="text-sm font-semibold text-slate-900">
              <InlineText text={block.text} isStreaming={isStreaming} />
            </h3>
          );
        }

        if (block.type === "list") {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <InlineText text={item} isStreaming={isStreaming} />
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "code") {
          return (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900 text-slate-100"
            >
              <div className="flex items-center justify-between border-b border-slate-700 px-3 py-1.5 text-[11px] text-slate-300">
                <span className="font-mono">{block.language || "code"}</span>
                {block.incomplete && isStreaming && (
                  <span className="text-indigo-300">streaming...</span>
                )}
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        return (
          <p key={index}>
            <InlineText text={block.text} isStreaming={isStreaming} />
          </p>
        );
      })}
    </div>
  );
}
