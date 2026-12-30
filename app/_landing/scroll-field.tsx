"use client";

import { useEffect, useRef } from "react";

export type Size = { w: number; h: number; text: { x: number; y: number; w: number; h: number } };
export type Draw = (ctx: CanvasRenderingContext2D, at: number, size: Size) => void;

/** The same condition as in landing.css: when it fails, the captions are simply a list. */
const LIVE = "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 480px)";

/**
 * A full screen that stays put while its captions change and the drawing behind them moves.
 * `at` runs from 0 to the number of captions, and only scrolling moves it.
 */
export function ScrollField({ draw, captions, className, label }: { draw: Draw; captions: React.ReactNode[]; className?: string; label: string }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    const box = el?.querySelector<HTMLElement>(".sf-captions");
    if (!el || !cv || !ctx || !box) return;
    const items = [...box.children] as HTMLElement[];
    const live = window.matchMedia(LIVE);
    let frame = 0;
    let size: Size = { w: 0, h: 0, text: { x: 0, y: 0, w: 0, h: 0 } };
    let last = -1;

    const measure = () => {
      const stage = cv.parentElement!.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(stage.width * dpr);
      cv.height = Math.round(stage.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { w: stage.width, h: stage.height, text: { x: b.left - stage.left, y: b.top - stage.top, w: b.width, h: b.height } };
      last = -1;
      paint();
    };
    const paint = () => {
      frame = 0;
      let at = captions.length;
      if (live.matches) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > window.innerHeight + 50) return;
        at = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))) * captions.length;
      }
      if (Math.abs(at - last) < 0.0005) return;
      last = at;
      const now = Math.min(captions.length - 1, Math.floor(at));
      items.forEach((c, i) => c.classList.toggle("is-on", i === now));
      ctx.clearRect(0, 0, size.w, size.h);
      draw(ctx, at, size);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(paint);
    };
    const watch = new ResizeObserver(measure);
    watch.observe(cv.parentElement!);
    window.addEventListener("scroll", ask, { passive: true });
    live.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("scroll", ask);
      live.removeEventListener("change", measure);
    };
  }, [draw, captions.length]);

  return (
    <section ref={root} className={`sf ${className ?? ""}`} style={{ "--steps": captions.length } as React.CSSProperties} aria-label={label}>
      <div className="sf-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="sf-captions">
          {captions.map((c, i) => (
            <div key={i} className={i === 0 ? "is-on" : undefined}>
              {c}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const span = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)));
export const ease = (t: number) => 1 - (1 - t) ** 3;
/** The same "random" number every time, so nothing jumps between frames. */
export const seed = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
