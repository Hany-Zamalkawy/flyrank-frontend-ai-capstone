"use client";

import { useRef, useState } from "react";
import { Disclosure, ModalDialog, Tabs, type TabItem } from "./index";

const PLAYGROUND_TABS: readonly TabItem[] = [
  {
    id: "keyboard",
    label: "Keyboard Map",
    content: (
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>Modal Dialog:</strong> <kbd className="rounded border px-1 font-mono text-xs">Tab</kbd> /{" "}
          <kbd className="rounded border px-1 font-mono text-xs">Shift+Tab</kbd> traps focus,{" "}
          <kbd className="rounded border px-1 font-mono text-xs">Escape</kbd> closes and returns focus.
        </li>
        <li>
          <strong>Tabs:</strong>{" "}
          <kbd className="rounded border px-1 font-mono text-xs">ArrowLeft</kbd> /{" "}
          <kbd className="rounded border px-1 font-mono text-xs">ArrowRight</kbd> wraps tabs,{" "}
          <kbd className="rounded border px-1 font-mono text-xs">Home</kbd> /{" "}
          <kbd className="rounded border px-1 font-mono text-xs">End</kbd> jumps to ends.
        </li>
        <li>
          <strong>Disclosure:</strong> Native{" "}
          <kbd className="rounded border px-1 font-mono text-xs">Enter</kbd> /{" "}
          <kbd className="rounded border px-1 font-mono text-xs">Space</kbd> toggles expanded state.
        </li>
      </ul>
    ),
  },
  {
    id: "aria",
    label: "ARIA Roles",
    content: (
      <p>
        Uses canonical W3C APG roles: <code>role=&quot;dialog&quot;</code> +{" "}
        <code>aria-modal=&quot;true&quot;</code>, <code>role=&quot;tablist&quot;</code> /{" "}
        <code>role=&quot;tab&quot;</code> / <code>role=&quot;tabpanel&quot;</code> with roving{" "}
        <code>tabIndex</code>, and <code>aria-expanded</code> / <code>aria-controls</code> on disclosures.
      </p>
    ),
  },
  {
    id: "disabled",
    label: "Disabled Tab",
    disabled: true,
    content: <p>This tab is disabled and skipped by keyboard arrow navigation.</p>,
  },
  {
    id: "notes",
    label: "shadcn Diff",
    content: (
      <p>
        See <code>playground/NOTES.md</code> for concrete gaps found after inspecting{" "}
        <code>src/components/ui/dialog.tsx</code> and <code>src/components/ui/tabs.tsx</code>{" "}
        (portals, background inerting, vertical orientation, and controlled/uncontrolled APIs).
      </p>
    ),
  },
];

export function PlaygroundDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [savedNote, setSavedNote] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="space-y-10">
      {/* 1. Modal Dialog */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              Widget 1 · Hand-Built
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">
              Modal Dialog
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Open with keyboard, cycle with Tab/Shift+Tab (trapped), and press Escape to return focus to this button.
            </p>
          </div>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setDialogOpen(true)}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Open Modal
          </button>
        </div>

        {savedNote && (
          <p role="status" className="mt-4 text-sm font-medium text-emerald-700">
            Last note saved: {savedNote}
          </p>
        )}

        <ModalDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Save Reading Note"
          description="Focus is trapped inside this dialog until you save or press Escape."
          returnFocusTo={triggerRef}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              setSavedNote(String(data.get("note") ?? "").trim() || "Quick bookmark");
              setDialogOpen(false);
            }}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="modal-note-input"
                className="block text-sm font-medium text-slate-800"
              >
                Note
              </label>
              <input
                id="modal-note-input"
                name="note"
                type="text"
                placeholder="Key takeaway from chapter 1..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Save Note
              </button>
            </div>
          </form>
        </ModalDialog>
      </section>

      {/* 2. Tabs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Widget 2 · Hand-Built
        </p>
        <h2 className="mt-1 text-xl font-semibold text-slate-900">Tabs</h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">
          Uses roving <code>tabIndex</code>, skips the disabled tab, and supports ArrowLeft, ArrowRight, Home, and End.
        </p>
        <Tabs items={PLAYGROUND_TABS} label="Accessibility pattern notes" />
      </section>

      {/* 3. Disclosure */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Widget 3 · Hand-Built
        </p>
        <h2 className="mt-1 text-xl font-semibold text-slate-900">
          Disclosure
        </h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">
          Native button toggles with <code>aria-expanded</code>, <code>aria-controls</code>, and hidden panel exclusion.
        </p>

        <div className="space-y-3">
          <Disclosure title="Why build accessible widgets from scratch first?" defaultOpen>
            <p>
              Understanding roles, roving tabIndex, focus traps, and focus return lets you audit AI-generated UI quickly instead of shipping broken keyboard flows.
            </p>
          </Disclosure>
          <Disclosure title="Why does ModalDialog lock body scroll and restore focus?">
            <p>
              Without focus restoration, closing a dialog drops keyboard users back at the top of the document, forcing them to Tab through the whole page again.
            </p>
          </Disclosure>
        </div>
      </section>
    </div>
  );
}
