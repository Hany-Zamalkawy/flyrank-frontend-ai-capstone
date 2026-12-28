"use client";

import { Check, Loader2, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type ButtonLifecycleState =
  | "idle"
  | "loading"
  | "success"
  | "error";

export interface StatefulButtonProps {
  state: ButtonLifecycleState;
  idleLabel: string;
  loadingLabel: string;
  successLabel: string;
  errorLabel: string;
  idleIcon?: ReactNode;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}

const STATE_CLASSES: Record<ButtonLifecycleState, string> = {
  idle: "bg-brand-600 text-white hover:bg-brand-700 border-brand-600",
  loading: "bg-brand-600/90 text-white border-brand-600 cursor-wait",
  success: "bg-emerald-600 text-white border-emerald-600",
  error: "bg-red-600 text-white hover:bg-red-700 border-red-600",
};

/**
 * Reusable motion-first button sharing one compositor-friendly state machine:
 * idle -> hover/focus -> active -> loading -> success/error -> idle.
 *
 * Uses stacked CSS grid slots (transform + opacity only) so labels crossfade
 * and slide cleanly with zero layout shift.
 */
export function StatefulButton({
  state,
  idleLabel,
  loadingLabel,
  successLabel,
  errorLabel,
  idleIcon,
  disabled = false,
  onClick,
  className = "",
}: StatefulButtonProps) {
  const [shaking, setShaking] = useState(false);
  const prevStateRef = useRef<ButtonLifecycleState>(state);

  useEffect(() => {
    // Trigger one crisp horizontal shake whenever transitioning into `error`.
    if (state === "error" && prevStateRef.current !== "error") {
      setShaking(true);
      const timer = window.setTimeout(() => setShaking(false), 380);
      prevStateRef.current = state;
      return () => window.clearTimeout(timer);
    }
    if (state !== "error") {
      setShaking(false);
    }
    prevStateRef.current = state;
  }, [state]);

  const isDisabled = disabled || state === "loading";

  const activeAnnouncement =
    state === "loading"
      ? loadingLabel
      : state === "success"
      ? successLabel
      : state === "error"
      ? errorLabel
      : "";

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={isDisabled}
        aria-busy={state === "loading"}
        data-state={state}
        className={`brain-btn relative inline-grid min-w-[190px] items-center justify-items-center overflow-hidden rounded-xl border px-5 py-3 text-sm font-semibold shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-55 ${
          STATE_CLASSES[state]
        } ${shaking ? "brain-btn-shake" : ""} ${className}`}
      >
        {/* Idle slot */}
        <span
          data-active={state === "idle"}
          aria-hidden={state !== "idle"}
          className="brain-btn-slot inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {idleIcon}
          <span>{idleLabel}</span>
        </span>

        {/* Loading slot */}
        <span
          data-active={state === "loading"}
          aria-hidden={state !== "loading"}
          className="brain-btn-slot inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{loadingLabel}</span>
        </span>

        {/* Success slot */}
        <span
          data-active={state === "success"}
          aria-hidden={state !== "success"}
          className="brain-btn-slot inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          <span>{successLabel}</span>
        </span>

        {/* Error / Retry slot */}
        <span
          data-active={state === "error"}
          aria-hidden={state !== "error"}
          className="brain-btn-slot inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{errorLabel}</span>
        </span>
      </button>

      <span className="sr-only" aria-live="polite">
        {activeAnnouncement}
      </span>
    </>
  );
}
