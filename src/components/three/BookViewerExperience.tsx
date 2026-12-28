"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import {
  BOOK_COLORS,
  BOOK_EDITIONS,
  DEFAULT_VIEWER_STATE,
  MATERIAL_FINISHES,
  resolveColor,
  resolveEdition,
  type BookViewerState,
} from "./book-config";

const LazyBookScene3D = dynamic(
  () => import("./BookScene3D").then((mod) => mod.BookScene3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-slate-600">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
        <span>Loading 3D scene...</span>
      </div>
    ),
  }
);

export function BookViewerExperience() {
  const [config, setConfig] = useState<BookViewerState>(DEFAULT_VIEWER_STATE);
  const [resetSignal, setResetSignal] = useState(0);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Respect prefers-reduced-motion automatically by defaulting to the static preview
  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setUseStaticFallback(true);
    }
  }, []);

  const handleWebGLError = useCallback(() => {
    setWebglUnavailable(true);
    setUseStaticFallback(true);
  }, []);

  const edition = resolveEdition(config.editionId);
  const color = resolveColor(config.colorId);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      {/* 3D Canvas Stage or Accessible Static Fallback */}
      <section
        aria-label="3D book preview stage"
        className="relative flex h-[380px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 shadow-sm sm:h-[480px]"
      >
        {useStaticFallback ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <div
              className="flex h-56 w-40 flex-col justify-between rounded-r-lg p-4 text-left text-white shadow-xl"
              style={{ backgroundColor: color.hex }}
            >
              <span
                className="text-[10px] font-semibold uppercase tracking-wide"
                style={{ color: color.accentHex }}
              >
                {edition.year}
              </span>
              <div>
                <p className="text-base font-bold leading-tight">{edition.title}</p>
                <p className="mt-1 text-[11px] text-slate-200">{edition.subtitle}</p>
              </div>
              <p className="text-[10px] font-medium uppercase text-slate-200">
                {edition.author}
              </p>
            </div>
            <p className="mt-4 max-w-sm text-xs text-slate-600">
              {webglUnavailable
                ? "WebGL is unavailable on this device — showing the static accessible cover preview."
                : "Static fallback mode active (auto-enabled for reduced-motion preference)."}
            </p>
          </div>
        ) : (
          <LazyBookScene3D
            config={config}
            resetSignal={resetSignal}
            onWebGLError={handleWebGLError}
          />
        )}

        <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur">
          {useStaticFallback
            ? "Static Preview"
            : "Drag to orbit · Scroll or pinch to zoom"}
        </div>
      </section>

      {/* Custom Configurator Panel */}
      <aside
        aria-label="3D book configurator"
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Edition Cover</h2>
          <div className="mt-2 flex flex-col gap-1.5">
            {BOOK_EDITIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={config.editionId === item.id}
                onClick={() =>
                  setConfig((prev) => ({ ...prev, editionId: item.id }))
                }
                className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                  config.editionId === item.id
                    ? "border-brand-600 bg-brand-50 font-semibold text-brand-700"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.title}
                <span className="block text-[11px] font-normal text-slate-600">
                  {item.author}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">Cover Color</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {BOOK_COLORS.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                aria-label={`Set cover color to ${swatch.label}`}
                aria-pressed={config.colorId === swatch.id}
                onClick={() =>
                  setConfig((prev) => ({ ...prev, colorId: swatch.id }))
                }
                style={{ backgroundColor: swatch.hex }}
                className={`h-8 w-8 rounded-full border-2 transition ${
                  config.colorId === swatch.id
                    ? "scale-110 border-slate-900 ring-2 ring-brand-200"
                    : "border-white shadow"
                }`}
              />
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">Material Finish</h2>
          <div className="mt-2 grid grid-cols-1 gap-1.5">
            {MATERIAL_FINISHES.map((finish) => (
              <button
                key={finish.id}
                type="button"
                aria-pressed={config.finishId === finish.id}
                onClick={() =>
                  setConfig((prev) => ({ ...prev, finishId: finish.id }))
                }
                className={`flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs transition ${
                  config.finishId === finish.id
                    ? "border-brand-600 bg-brand-50 font-semibold text-brand-700"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{finish.label}</span>
                <span className="font-mono text-[10px] text-slate-600">
                  r:{finish.roughness} m:{finish.metalness}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            aria-pressed={config.isOpen}
            onClick={() => setConfig((prev) => ({ ...prev, isOpen: !prev.isOpen }))}
            className="w-full rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            {config.isOpen ? "Close Book Cover" : "Open Book Cover"}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={config.autoRotate}
              onClick={() =>
                setConfig((prev) => ({ ...prev, autoRotate: !prev.autoRotate }))
              }
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                config.autoRotate
                  ? "border-brand-300 bg-brand-50 text-brand-700"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              Auto-rotate
            </button>

            <button
              type="button"
              aria-pressed={config.wireframe}
              onClick={() =>
                setConfig((prev) => ({ ...prev, wireframe: !prev.wireframe }))
              }
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                config.wireframe
                  ? "border-brand-300 bg-brand-50 text-brand-700"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              Wireframe
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setResetSignal((prev) => prev + 1)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset View
            </button>

            <button
              type="button"
              aria-pressed={useStaticFallback}
              disabled={webglUnavailable}
              onClick={() => setUseStaticFallback((prev) => !prev)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {useStaticFallback ? "Enable 3D" : "Static View"}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
