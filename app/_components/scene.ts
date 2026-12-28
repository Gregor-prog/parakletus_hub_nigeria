"use client";

import { useEffect, useRef } from "react";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Slow at both ends, for moves tied to the scrollbar. */
export const glide = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
export const settle = (t: number) => 1 - (1 - clamp01(t)) ** 4;
export const span = (p: number, from: number, to: number) => clamp01((p - from) / (to - from));

/** Scenes stand still for people who ask for less motion, and on screens too short to hold one. Keep in step with site.css. */
export const MOTION = "(prefers-reduced-motion: no-preference) and (min-height: 551px)";

/**
 * Drives a sticky scene: calls `draw` with how many screens the visitor has
 * scrolled into it, trailing the wheel slightly so moves stay smooth. It only
 * runs while something changes, or while `draw` returns true. Without motion,
 * `draw` gets `still`. With `lead`, it starts that many screens before the scene
 * reaches the top, counting up from -lead.
 */
export function useScene<T extends HTMLElement>(draw: (p: number, root: T, still: boolean) => boolean | void, lead = 0) {
  const ref = useRef<T>(null);
  const latest = useRef(draw);
  useEffect(() => { latest.current = draw; });

  useEffect(() => {
    const root = ref.current!;
    const motion = window.matchMedia(MOTION);
    let raf = 0, shown = NaN, last = 0;
    const wake = () => { raf ||= requestAnimationFrame(frame); };
    function frame(now: number) {
      raf = 0;
      if (!root.isConnected) return;
      if (!motion.matches) { shown = NaN; latest.current(0, root, true); return; }
      const screen = (root.firstElementChild as HTMLElement).clientHeight || 1;
      const max = Math.max(0, root.clientHeight / screen - 1);
      const goal = Math.min(max, Math.max(-lead, -root.getBoundingClientRect().top / screen));
      const dt = Math.min(64, now - (last || now));
      last = now;
      const gap = goal - shown;
      const settled = !(Math.abs(gap) > 0.0006) || Math.abs(gap) > 2;
      shown = settled ? goal : shown + gap * (1 - Math.exp(-dt / 85));
      const more = latest.current(shown, root, false);
      if (!settled || more) wake(); else last = 0;
    }
    const onScroll = () => { if (motion.matches) wake(); };
    wake();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", wake);
    root.addEventListener("wake", wake);
    motion.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", wake);
      root.removeEventListener("wake", wake);
      motion.removeEventListener("change", wake);
      tone(root, null);
    };
  }, [lead]);
  return ref;
}

/**
 * What lies under the site header: `dark` turns its text white, `bare` keeps it
 * ink, `open` lets the drawing run behind it. `ground` is the colour the header
 * takes, so nothing scrolls through its text; null gives it back its own. Several
 * scenes share a page, so only the one that set it can clear it.
 */
let owner: HTMLElement | null = null;
export function tone(from: HTMLElement, value: "dark" | "bare" | "open" | null, ground = "transparent") {
  const nav = document.querySelector<HTMLElement>("[data-nav]");
  if (!nav || (!value && owner !== from)) return;
  owner = value ? from : null;
  if (value) { nav.dataset.tone = value; nav.style.setProperty("--under", ground); } else delete nav.dataset.tone;
}
/** Is this element behind the header right now? */
export const underHeader = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return r.top < 40 && r.bottom > 40; };

// ── Camera ──────────────────────────────────────────────────────────────────
/** Looks at (x, y) in the drawing, `s` pixels to the unit, turned by `r` degrees. */
export interface Shot { x: number; y: number; s: number; r: number }

export const lens = (c: Shot, W: number, H: number) =>
  `translate(${W / 2} ${H / 2}) scale(${c.s.toFixed(4)}) rotate(${c.r.toFixed(3)}) translate(${(-c.x).toFixed(3)} ${(-c.y).toFixed(3)})`;

/** The shot that fits a box of the drawing inside an area of the screen. */
export function fit(box: { x: number; y: number; w: number; h: number }, area: { x: number; y: number; w: number; h: number }, W: number, H: number): Shot {
  const s = Math.min(area.w / box.w, area.h / box.h);
  return { s, r: 0, x: box.x + box.w / 2 - (area.x + area.w / 2 - W / 2) / s, y: box.y + box.h / 2 - (area.y + area.h / 2 - H / 2) / s };
}

/** Fall from a wide shot into a close one: the target drifts to the middle at a steady rate while it grows. */
export function dive(wide: Shot, close: Shot, t: number): Shot {
  const g = glide(t);
  const s = wide.s * (close.s / wide.s) ** g;
  const k = ((1 - g) * wide.s) / s;
  return { s, r: wide.r + (close.r - wide.r) * g, x: close.x - (close.x - wide.x) * k, y: close.y - (close.y - wide.y) * k };
}

/** Rise out of one close shot, cross over at the height of `low`, and fall into the next. */
export function hop(a: Shot, b: Shot, low: number, t: number): Shot {
  const across = glide((t - 0.24) / 0.52);
  const straight = Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * t;
  const s = Math.exp(straight - (Math.log(a.s * b.s) / 2 - Math.log(low)) * Math.sin(Math.PI * t) ** 2);
  return { s, r: a.r + (b.r - a.r) * across, x: a.x + (b.x - a.x) * across, y: a.y + (b.y - a.y) * across };
}

export function show(el: HTMLElement, opacity: number, y = 0) {
  el.style.opacity = opacity.toFixed(3);
  el.style.visibility = opacity > 0.01 ? "visible" : "hidden";
  el.style.transform = y ? `translate3d(0, ${y.toFixed(1)}px, 0)` : "none";
}
/** Hand an element back to the stylesheet. */
export function release(el: HTMLElement | null) {
  if (!el) return;
  el.style.opacity = el.style.visibility = el.style.transform = "";
  el.removeAttribute("inert");
}
