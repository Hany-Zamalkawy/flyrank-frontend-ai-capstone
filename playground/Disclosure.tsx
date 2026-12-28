"use client";

import { useId, useState, type ReactNode } from "react";

export interface DisclosureProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  onToggle?: (open: boolean) => void;
}

/**
 * Hand-built W3C APG Disclosure widget (zero component libraries).
 *
 * Implements:
 * - Native <button type="button"> for built-in Enter & Space activation
 * - aria-expanded reflecting current visibility state
 * - aria-controls linked to the panel ID
 * - Hidden content excluded from accessibility tree & tab order when collapsed
 */
export function Disclosure({
  title,
  children,
  defaultOpen = false,
  onToggle,
}: DisclosureProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const panelId = useId();
  const triggerId = useId();

  function handleToggle() {
    setIsOpen((prev) => {
      const next = !prev;
      onToggle?.(next);
      return next;
    });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <h3>
        <button
          id={triggerId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={handleToggle}
          className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
        >
          <span>{title}</span>
          <span
            aria-hidden="true"
            className={`inline-block text-slate-500 transition-transform duration-150 ${
              isOpen ? "rotate-180" : "rotate-0"
            }`}
          >
            &#9662;
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        hidden={!isOpen}
        className="border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-600"
      >
        {children}
      </div>
    </div>
  );
}
