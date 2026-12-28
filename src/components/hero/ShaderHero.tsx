"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AURORA_FRAGMENT_SHADER,
  AURORA_VERTEX_SHADER,
} from "@/shaders/auroraHero.glsl";

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const STATIC_FALLBACK_STYLE = {
  background:
    "radial-gradient(circle at 75% 25%, rgba(17, 133, 158, 0.52), transparent 52%), radial-gradient(circle at 25% 80%, rgba(107, 39, 133, 0.45), transparent 55%), linear-gradient(135deg, #0a0e25 0%, #1e1b4b 52%, #0f172a 100%)",
};

/**
 * Fullscreen-width custom GLSL aurora hero with real headline & CTAs on top.
 *
 * Responsibly shipped:
 * - Pure WebGL1 (0 KB Three.js on `/`)
 * - `devicePixelRatio` capped at 1.5
 * - Pauses automatically when the browser tab is hidden (`visibilitychange`)
 * - Falls back to an identical-palette static gradient under `prefers-reduced-motion`
 *   or when WebGL is unavailable
 */
export function ShaderHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [staticMode, setStaticMode] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      setStaticMode(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      setStaticMode(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, AURORA_VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, AURORA_FRAGMENT_SHADER);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      setStaticMode(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setStaticMode(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setStaticMode(true);
      return;
    }

    gl.useProgram(program);

    // Fullscreen quad covering clip space (-1..+1)
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "u_time");
    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uMouse = gl.getUniformLocation(program, "u_mouse");

    let targetMouseX = 0.68;
    let targetMouseY = 0.45;
    let currentMouseX = targetMouseX;
    let currentMouseY = targetMouseY;

    function resize() {
      if (!canvas || !gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    }

    function handlePointerMove(event: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMouseX = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      targetMouseY = Math.min(1, Math.max(0, 1 - (event.clientY - rect.top) / rect.height));
    }

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let frameId = 0;
    let isPaused = document.hidden;
    let startTime = performance.now();
    let elapsedBeforePause = 0;

    function drawFrame(now: number) {
      if (!gl || !canvas) return;
      const elapsedSeconds = (elapsedBeforePause + (now - startTime)) / 1000;

      // Smoothly ease mouse coordinates so cursor jumps feel silky
      currentMouseX += (targetMouseX - currentMouseX) * 0.05;
      currentMouseY += (targetMouseY - currentMouseY) * 0.05;

      gl.uniform1f(uTime, elapsedSeconds);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, currentMouseX, currentMouseY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function loop(now: number) {
      if (isPaused) return;
      drawFrame(now);
      frameId = window.requestAnimationFrame(loop);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        isPaused = true;
        elapsedBeforePause += performance.now() - startTime;
        window.cancelAnimationFrame(frameId);
      } else {
        isPaused = false;
        startTime = performance.now();
        frameId = window.requestAnimationFrame(loop);
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (!isPaused) {
      frameId = window.requestAnimationFrame(loop);
    } else {
      drawFrame(performance.now());
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return (
    <section
      aria-label="BookShelf hero"
      style={STATIC_FALLBACK_STYLE}
      className="relative isolate flex min-h-[72dvh] w-full items-center overflow-hidden border-b border-slate-800/40 text-white"
    >
      {!staticMode && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 -z-10 h-full w-full"
        />
      )}

      {/* Extra subtle contrast overlay guaranteeing WCAG AAA headline readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-slate-950/25"
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-100 backdrop-blur-sm">
            FlyRank AI · Frontend AI Engineering Capstone
          </p>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl">
            BookShelf — Discover, Read &amp; Build with AI
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-100 sm:text-lg">
            An interactive Next.js capstone featuring a streaming AI concierge,
            Zod-typed generative UI tools, W3C-accessible widgets, motion
            micro-interactions, a 3D configurator, and a custom GLSL aurora hero.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/chat"
              className="inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-indigo-50"
            >
              Open AI Chat
            </Link>
            <Link
              href="/books"
              className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Discover Books
            </Link>
            <Link
              href="/3d"
              className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              3D Configurator
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
