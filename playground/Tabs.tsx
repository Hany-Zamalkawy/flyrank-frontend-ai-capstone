"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: readonly TabItem[];
  defaultActiveId?: string;
  label: string;
  onChange?: (tabId: string) => void;
}

/**
 * Hand-built W3C APG Tabs (automatic activation pattern, zero component libraries).
 *
 * Implements:
 * - role="tablist" with aria-label
 * - role="tab" with aria-selected, aria-controls, and roving tabIndex (0 / -1)
 * - role="tabpanel" with aria-labelledby and hidden attribute for inactive panels
 * - ArrowLeft / ArrowRight wrapping across enabled tabs
 * - Home / End jumping to the first / last enabled tab
 */
export function Tabs({ items, defaultActiveId, label, onChange }: TabsProps) {
  const baseId = useId();
  const enabledItems = items.filter((item) => !item.disabled);

  const initialId =
    defaultActiveId && enabledItems.some((item) => item.id === defaultActiveId)
      ? defaultActiveId
      : (enabledItems[0]?.id ?? items[0]?.id ?? "");

  const [activeId, setActiveId] = useState<string>(initialId);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  function selectTab(nextId: string, focusTab = false) {
    setActiveId(nextId);
    onChange?.(nextId);
    if (focusTab) {
      tabRefs.current.get(nextId)?.focus();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentId: string) {
    if (enabledItems.length === 0) return;

    const currentIndex = enabledItems.findIndex((item) => item.id === currentId);
    if (currentIndex === -1) return;

    let nextItem: TabItem | undefined;

    switch (event.key) {
      case "ArrowRight": {
        event.preventDefault();
        nextItem = enabledItems[(currentIndex + 1) % enabledItems.length];
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        nextItem =
          enabledItems[
            (currentIndex - 1 + enabledItems.length) % enabledItems.length
          ];
        break;
      }
      case "Home": {
        event.preventDefault();
        nextItem = enabledItems[0];
        break;
      }
      case "End": {
        event.preventDefault();
        nextItem = enabledItems[enabledItems.length - 1];
        break;
      }
      default:
        return;
    }

    if (nextItem) {
      selectTab(nextItem.id, true);
    }
  }

  return (
    <div className="w-full">
      <div
        role="tablist"
        aria-label={label}
        className="flex flex-wrap gap-1 border-b border-slate-200"
      >
        {items.map((item) => {
          const isSelected = item.id === activeId;
          const tabDomId = `${baseId}-tab-${item.id}`;
          const panelDomId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) {
                  tabRefs.current.set(item.id, el);
                } else {
                  tabRefs.current.delete(item.id);
                }
              }}
              id={tabDomId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelDomId}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => selectTab(item.id)}
              onKeyDown={(event) => handleKeyDown(event, item.id)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                isSelected
                  ? "border-brand-600 text-brand-700"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {items.map((item) => {
        const isSelected = item.id === activeId;
        const tabDomId = `${baseId}-tab-${item.id}`;
        const panelDomId = `${baseId}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            id={panelDomId}
            role="tabpanel"
            aria-labelledby={tabDomId}
            hidden={!isSelected}
            tabIndex={0}
            className="rounded-b-xl border border-t-0 border-slate-200 bg-white p-4 text-sm text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
