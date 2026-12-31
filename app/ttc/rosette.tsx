"use client";

import { useEffect, useRef } from "react";
import { LIVE } from "../_landing/scene";

/** A normal week: five classes of forty. Each line is a student. */
export const LINES = 200;

/**
 * A times table drawn as a circle: 200 points, and a line from every point to its multiple.
 * Times nothing, every line runs to one point: one teacher and everybody they teach.
 */
function plot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, times: number, drawn: (i: number) => number) {
  const at = (n: number) => {
    const a = (n / LINES) * Math.PI * 2 + Math.PI;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  };
  ctx.beginPath();
  for (let i = 1; i < LINES; i++) {
    const p = drawn(i);
    if (p <= 0) continue;
    const [ax, ay] = at(i * times);
    const [bx, by] = at(i);
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + (bx - ax) * p, ay + (by - ay) * p);
  }
  ctx.stroke();
}

const ease = (t: number) => 1 - (1 - t) ** 3;
const span = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

function fit(cv: HTMLCanvasElement) {
  const { width, height } = cv.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(width * dpr);
  cv.height = Math.round(height * dpr);
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.strokeStyle = ctx.fillStyle = getComputedStyle(cv).color;
  return { ctx, w: width, h: height };
}

/** Printed on a cover. With `opens`, it opens out from one point as the page loads. */
export function Rosette({ times, opens = false, weight = 1, className }: { times: number; opens?: boolean; weight?: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    let frame = 0;
    let k = times;
    const paint = () => {
      const f = fit(cv);
      if (!f) return;
      f.ctx.lineWidth = weight;
      plot(f.ctx, f.w / 2, f.h / 2, Math.min(f.w, f.h) / 2 - 3, k, () => 1);
    };
    const watch = new ResizeObserver(paint);
    watch.observe(cv);
    if (opens && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const from = performance.now();
      const run = (now: number) => {
        const t = span(now - from, 500, 3600);
        k = times * (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
        paint();
        if (t < 1) frame = requestAnimationFrame(run);
      };
      k = 0;
      frame = requestAnimationFrame(run);
    }
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [times, opens, weight]);
  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}

/** The same drawing, worked through by scrolling: one teacher, a class, a week, then everybody. */
export function Multiply() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvas.current;
    const scene = cv?.closest<HTMLElement>(".sc");
    if (!cv || !scene) return;
    const live = window.matchMedia(LIVE);
    let frame = 0;
    const paint = () => {
      frame = 0;
      const box = scene.getBoundingClientRect();
      if (box.bottom < -100 || box.top > window.innerHeight + 100) return;
      const at = live.matches ? span(-box.top, 0, box.height - window.innerHeight) : 1;
      const f = fit(cv);
      if (!f) return;
      const r = Math.min(f.w, f.h) / 2 - 16;
      const x = f.w / 2;
      const y = f.h / 2;
      const one = ease(span(at, 0.25, 0.42));
      const week = ease(span(at, 0.5, 0.68));
      const times = 7 * span(at, 0.76, 0.98);
      f.ctx.lineWidth = 0.6;
      f.ctx.globalAlpha = 0.35;
      f.ctx.beginPath();
      f.ctx.arc(x, y, r, 0, 7);
      f.ctx.stroke();
      f.ctx.globalAlpha = 1;
      f.ctx.lineWidth = 1.25;
      plot(f.ctx, x, y, r, times, (i) => (i % 5 === 0 ? one : week));
      f.ctx.beginPath();
      f.ctx.arc(x - r, y, 13, 0, 7);
      f.ctx.fill();
    };
    const ask = () => {
      frame ||= requestAnimationFrame(paint);
    };
    const watch = new ResizeObserver(ask);
    watch.observe(cv);
    window.addEventListener("scroll", ask, { passive: true });
    live.addEventListener("change", ask);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("scroll", ask);
      live.removeEventListener("change", ask);
    };
  }, []);
  return <canvas ref={canvas} aria-hidden="true" />;
}
