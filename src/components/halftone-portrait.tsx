/* eslint-disable @next/next/no-img-element */
"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

interface HalftonePortraitProps {
  src: string;
  alt: string;
  /** Printed in dots when the photo can't be loaded at all. */
  initials: string;
  className?: string;
}

interface Dots {
  cols: number;
  rows: number;
  /** Subject brightness per cell, 0-1; -1 where the photo's backdrop was. */
  tone: Float32Array;
  /** Fixed random number per cell: flicker phase and entrance offset. */
  seed: Float32Array;
}

const INTRO_MS = 1500;
const POINTER_RADIUS = 110;

// Marks the photo's backdrop by flooding in from the top and side edges, so
// the portrait stands free on the page whatever plain backdrop it was shot on.
function findBackdrop(data: Uint8ClampedArray, cols: number, rows: number) {
  const backdrop = new Uint8Array(cols * rows);
  const queue: number[] = [];
  const distance = (a: number, b: number) =>
    Math.abs(data[a * 4] - data[b * 4]) +
    Math.abs(data[a * 4 + 1] - data[b * 4 + 1]) +
    Math.abs(data[a * 4 + 2] - data[b * 4 + 2]);
  const add = (i: number) => {
    if (!backdrop[i]) {
      backdrop[i] = 1;
      queue.push(i);
    }
  };
  // The top corners show the backdrop; hair may well touch the edge between.
  const left = 0;
  const right = cols - 1;
  for (let x = 0; x < cols; x++) if (distance(x, x < cols / 2 ? left : right) < 60) add(x);
  for (let y = 0; y < rows * 0.55; y++) {
    if (distance(y * cols, left) < 120) add(y * cols);
    if (distance(y * cols + right, right) < 120) add(y * cols + right);
  }
  while (queue.length) {
    const i = queue.pop()!;
    const x = i % cols;
    const y = (i - x) / cols;
    const spread = (j: number) => {
      if (!backdrop[j] && distance(i, j) < 42 && Math.min(distance(j, left), distance(j, right)) < 170) add(j);
    };
    if (x > 0) spread(i - 1);
    if (x < cols - 1) spread(i + 1);
    if (y > 0) spread(i - cols);
    if (y < rows - 1) spread(i + cols);
  }
  // Little left standing means it ate into the subject: keep the full photo.
  const removed = backdrop.reduce((sum, v) => sum + v, 0) / backdrop.length;
  return removed > 0.8 ? new Uint8Array(cols * rows) : backdrop;
}

function sample(image: HTMLImageElement, cols: number, rows: number): Dots | null {
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  const scale = Math.max(cols / image.naturalWidth, rows / image.naturalHeight);
  const width = image.naturalWidth * scale;
  ctx.drawImage(image, (cols - width) / 2, 0, width, image.naturalHeight * scale);
  const { data } = ctx.getImageData(0, 0, cols, rows);
  const backdrop = findBackdrop(data, cols, rows);

  const tone = new Float32Array(cols * rows).fill(-1);
  const seed = new Float32Array(cols * rows);
  const levels: number[] = [];
  for (let i = 0; i < tone.length; i++) {
    seed[i] = Math.random();
    if (backdrop[i] || data[i * 4 + 3] < 40) continue;
    tone[i] = (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) / 255;
    levels.push(tone[i]);
  }
  // Stretch contrast to the subject itself, ignoring the extreme 3%.
  levels.sort((a, b) => a - b);
  const low = levels[Math.floor(levels.length * 0.03)] ?? 0;
  const high = levels[Math.floor(levels.length * 0.97)] ?? 1;
  for (let i = 0; i < tone.length; i++) {
    if (tone[i] >= 0) tone[i] = Math.min(1, Math.max(0, (tone[i] - low) / (high - low || 1)));
  }
  return { cols, rows, tone, seed };
}

/** The profile photo redrawn as a live halftone that parts around the pointer. */
export function HalftonePortrait({ src, alt, initials, className }: HalftonePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -1e4, y: -1e4, pull: 0, active: false };
    const image = new Image();
    let dots: Dots | null = null;
    let cell = 6;
    let ink = "#000";
    let signal = "#f40";
    let dark = false;
    let visible = true;
    let frame = 0;
    let last = 0;
    let start = 0;

    const readTheme = () => {
      const style = getComputedStyle(canvas);
      ink = style.color;
      signal = style.getPropertyValue("--signal").trim() || ink;
      dark = document.documentElement.classList.contains("dark");
    };

    const draw = (now: number) => {
      if (!dots) return;
      const { cols, rows, tone, seed } = dots;
      const time = reducedMotion ? 0 : now / 1000;
      const intro = reducedMotion ? 1 : Math.min(1, (now - start) / INTRO_MS);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = ink;
      const lit: number[] = [];

      for (let i = 0; i < tone.length; i++) {
        if (tone[i] < 0) continue;
        const col = i % cols;
        const row = (i - col) / cols;
        // Light ink on dark paper prints the highlights; dark ink the shadows.
        const level = dark ? 0.14 + 0.86 * Math.pow(tone[i], 1.15) : 0.1 + 0.9 * Math.pow(1 - tone[i], 1.1);
        const shimmer = 1 + 0.16 * Math.sin(time * (1.2 + seed[i] * 2) + seed[i] * 6.28);
        const arrive = Math.min(1, Math.max(0, intro * 1.9 - (row / rows) * 0.5 - seed[i] * 0.4));
        const eased = 1 - Math.pow(1 - arrive, 3);
        if (eased <= 0) continue;

        let x = (col + 0.5) * cell;
        let y = (row + 0.5) * cell + (1 - eased) * 90 * (seed[i] - 0.2);
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const reach = 1 - Math.hypot(dx, dy) / POINTER_RADIUS;
        let size = cell * 0.98 * Math.sqrt(level) * shimmer * eased;
        if (reach > 0 && pointer.pull > 0.01) {
          const push = reach * reach * 26 * pointer.pull;
          const length = Math.hypot(dx, dy) || 1;
          x += (dx / length) * push;
          y += (dy / length) * push;
          size *= 1 - reach * 0.35 * pointer.pull;
          lit.push(x, y, size);
          continue;
        }
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
      ctx.fillStyle = signal;
      for (let i = 0; i < lit.length; i += 3) {
        ctx.fillRect(lit[i] - lit[i + 2] / 2, lit[i + 1] - lit[i + 2] / 2, lit[i + 2], lit[i + 2]);
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || now - last < 1000 / 40) return;
      last = now;
      pointer.pull += ((pointer.active ? 1 : 0) - pointer.pull) * 0.12;
      draw(now);
    };

    const layout = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height || !image.naturalWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.max(4, width / 84);
      try {
        dots = sample(image, Math.floor(width / cell), Math.floor(height / cell));
      } catch {
        // A photo host without CORS headers can be shown but not sampled.
        setFailed(true);
        return;
      }
      draw(performance.now());
    };

    image.crossOrigin = "anonymous";
    image.onload = () => {
      start = performance.now();
      readTheme();
      layout();
      if (!reducedMotion) frame = requestAnimationFrame(loop);
    };
    image.onerror = () => setFailed(true);
    image.src = src;

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(canvas);
    const theme = new MutationObserver(() => {
      readTheme();
      draw(performance.now());
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      image.onload = null;
      image.onerror = null;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [src]);

  if (missing) {
    return (
      <div role="img" aria-label={alt} className={cn("flex items-end justify-center md:justify-end", className)}>
        <span aria-hidden className="display-initials">
          {initials}
        </span>
      </div>
    );
  }
  if (failed) {
    return <img src={src} alt={alt} onError={() => setMissing(true)} className={cn("rounded-3xl object-cover object-top grayscale", className)} />;
  }
  return <canvas ref={canvasRef} role="img" aria-label={alt} className={cn("text-foreground", className)} />;
}
