"use client";

import { Bookmark, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type ButtonLifecycleState,
  StatefulButton,
} from "./StatefulButton";

type SimulationMode = "random" | "success" | "error";

function useButtonLifecycle(mode: SimulationMode) {
  const [state, setState] = useState<ButtonLifecycleState>("idle");
  const [attempts, setAttempts] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<string>("Ready");
  const timerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const trigger = useCallback(() => {
    // Interruptible safety: ignore rapid spam clicks while actively loading
    if (state === "loading") return;

    clearTimers();
    setAttempts((prev) => prev + 1);
    setState("loading");
    setLastOutcome("Sending request...");

    const delayMs = 650 + Math.floor(Math.random() * 550);

    timerRef.current = window.setTimeout(() => {
      const shouldFail =
        mode === "error" || (mode === "random" && Math.random() < 0.2);

      if (shouldFail) {
        setState("error");
        setLastOutcome("Failed — ready to retry");
      } else {
        setState("success");
        setLastOutcome("Succeeded — returning to idle");
        resetTimerRef.current = window.setTimeout(() => {
          setState("idle");
        }, 1600);
      }
    }, delayMs);
  }, [clearTimers, mode, state]);

  const reset = useCallback(() => {
    clearTimers();
    setState("idle");
    setLastOutcome("Reset to idle");
  }, [clearTimers]);

  return { state, attempts, lastOutcome, trigger, reset };
}

export function ButtonsDemo() {
  const [mode, setMode] = useState<SimulationMode>("random");
  const [forceDisabled, setForceDisabled] = useState(false);

  const sendCtrl = useButtonLifecycle(mode);
  const saveCtrl = useButtonLifecycle(mode);

  return (
    <div className="space-y-8">
      {/* Simulation controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Outcome Simulator
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Test every transition directly — random mode mirrors a realistic 20% failure rate.
            </p>
          </div>

          <div
            role="group"
            aria-label="Simulation outcome mode"
            className="flex flex-wrap gap-2"
          >
            {(
              [
                { id: "random", label: "Random (20% fail)" },
                { id: "success", label: "Force Success" },
                { id: "error", label: "Force Error" },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={mode === option.id}
                onClick={() => setMode(option.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  mode === option.id
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            checked={forceDisabled}
            onChange={(event) => setForceDisabled(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          Toggle disabled state (bonus state)
        </label>
      </section>

      {/* Two buttons sharing one motion system */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Primary · AI Chat Action
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">
            Send Message Button
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Full lifecycle: idle → hover/active → sending spinner → checkmark success morph (or shake + Retry on error).
          </p>

          <div className="my-8 flex items-center justify-center">
            <StatefulButton
              state={sendCtrl.state}
              idleLabel="Send message"
              loadingLabel="Sending..."
              successLabel="Sent"
              errorLabel="Retry send"
              idleIcon={<Send className="h-4 w-4" aria-hidden="true" />}
              disabled={forceDisabled}
              onClick={sendCtrl.trigger}
            />
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>
              State: <strong className="font-mono text-slate-800">{forceDisabled ? "disabled" : sendCtrl.state}</strong> · Attempts: {sendCtrl.attempts}
            </span>
            <button
              type="button"
              onClick={sendCtrl.reset}
              className="font-medium text-brand-600 hover:underline"
            >
              Reset
            </button>
          </div>
        </section>

        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Shared System · BookShelf Action
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">
            Save to Reading List Button
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Reuses the exact same <code>StatefulButton</code> component and CSS motion tokens to prove it&apos;s a system.
          </p>

          <div className="my-8 flex items-center justify-center">
            <StatefulButton
              state={saveCtrl.state}
              idleLabel="Save to list"
              loadingLabel="Saving..."
              successLabel="Saved"
              errorLabel="Retry save"
              idleIcon={<Bookmark className="h-4 w-4" aria-hidden="true" />}
              disabled={forceDisabled}
              onClick={saveCtrl.trigger}
            />
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>
              State: <strong className="font-mono text-slate-800">{forceDisabled ? "disabled" : saveCtrl.state}</strong> · Attempts: {saveCtrl.attempts}
            </span>
            <button
              type="button"
              onClick={saveCtrl.reset}
              className="font-medium text-brand-600 hover:underline"
            >
              Reset
            </button>
          </div>
        </section>
      </div>

      {/* Motion rationale */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">
          Duration &amp; Easing Rationale
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 text-sm text-slate-600 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="font-mono text-xs font-semibold text-slate-900">
              120ms · cubic-bezier(0.22, 1, 0.36, 1)
            </p>
            <p className="mt-1.5 text-xs leading-relaxed">
              Press and hover feedback (`scale(0.97)` / `translateY(-1px)`) must feel instantaneous so the button reads as tactile and responsive.
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="font-mono text-xs font-semibold text-slate-900">
              200ms · transform + opacity
            </p>
            <p className="mt-1.5 text-xs leading-relaxed">
              Label/icon swaps use stacked CSS grid slots so width never jumps (zero layout thrash). 200ms is fast enough not to delay action, slow enough to track the state shift.
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="font-mono text-xs font-semibold text-slate-900">
              360ms · prefers-reduced-motion
            </p>
            <p className="mt-1.5 text-xs leading-relaxed">
              Error shake runs once for attention, then stops. Under <code>prefers-reduced-motion: reduce</code>, motion collapses to <code>1ms</code> / <code>none</code> while red color, icon, and Retry text remain intact.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
