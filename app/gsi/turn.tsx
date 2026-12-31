"use client";

import { useEffect, useRef, useState } from "react";
import { LANGS, RESEARCH, TOPICS } from "./words";

type World = { areas: Record<string, string>; places: Record<string, number[]> };

const BAR = 72;
/** From the equator to the tip of South America, in map units. */
const TIP = 400;

/** How the map sits in the window: south at the top. The turn is around the middle of the window. */
function seat(w: number, h: number) {
  const phone = w < 900;
  const k = phone ? 0.46 : Math.min(w / 2200, (h - BAR) / 1280);
  // Phones look at Africa; wider screens leave room beside South America for the first words.
  return { k, x: w / 2 + (phone ? 58 : -45) * k, y: BAR + TIP * k + 10 };
}

/** Fills every area of the South with the word for research, clipped to its coast. */
function print(cv: HTMLCanvasElement, world: World, w: number, h: number) {
  const side = Math.ceil(Math.hypot(w, h));
  const dpr = Math.min(window.devicePixelRatio || 1, w < 900 ? 2 : 1.5);
  cv.width = cv.height = Math.round(side * dpr);
  cv.style.width = cv.style.height = `${side}px`;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const css = getComputedStyle(cv);
  const { k, x, y } = seat(w, h);
  const size = Math.max(10.5, Math.min(17, 23 * k)) / k;
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ((side - w) / 2 + x), dpr * ((side - h) / 2 + y));
  ctx.font = `800 ${size}px ${css.fontFamily}`;
  ctx.textBaseline = "alphabetic";
  const row = size * 0.98;
  const gap = size * 0.3;
  for (const [area, d] of Object.entries(world.areas)) {
    const path = new Path2D(d);
    const words = RESEARCH[area];
    if (!words) {
      ctx.fillStyle = css.getPropertyValue("--north");
      ctx.fill(path);
      continue;
    }
    const n = d.match(/-?\d+/g)!.map(Number);
    const xs = n.filter((_, i) => i % 2 === 0);
    const ys = n.filter((_, i) => i % 2 === 1);
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const wide = words.map((t) => ctx.measureText(t).width + gap);
    ctx.save();
    ctx.clip(path);
    for (let r = Math.floor(top / row); r * row < bottom + row; r++) {
      let i = Math.abs(r);
      for (let at = left - ((Math.abs(r) * 0.37) % 1) * wide[i % words.length]; at < right; i++) {
        ctx.fillStyle = css.getPropertyValue(i % 2 ? "--word-b" : "--word-a");
        ctx.fillText(words[i % words.length], at, r * row);
        at += wide[i % words.length];
      }
    }
    ctx.restore();
  }
  // A hairline between neighbours, so words from two areas never run together.
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = 2.4 / k;
  for (const [area, d] of Object.entries(world.areas)) if (RESEARCH[area]) ctx.stroke(new Path2D(d));
}

/** The world made of words, and one search answered across it. */
export function Turn({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [topic, setTopic] = useState(0);
  const [dots, setDots] = useState<{ x: number; y: number; lx: number; ly: number }[]>([]);

  useEffect(() => {
    const box = root.current;
    const cv = canvas.current;
    if (!box || !cv) return;
    let gone = false;
    let world: World | null = null;
    let last = "";
    const paint = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!world || !w || last === `${w} ${h}`) return;
      last = `${w} ${h}`;
      print(cv, world, w, h);
      cv.dataset.ready = "";
      const { k, x, y } = seat(w, h);
      // On smaller screens the labels move further out, so they don't cover each other.
      const out = Math.max(1, 0.66 / k) * k;
      setDots(
        LANGS.map((l) => {
          const [px, py] = world!.places[l.code];
          return { x: x + px * k, y: y + py * k, lx: x + px * k + l.at[0] * out, ly: y + py * k + l.at[1] * out };
        }),
      );
    };
    const watch = new ResizeObserver(paint);
    watch.observe(box);
    const family = getComputedStyle(cv).fontFamily;
    void Promise.all([import("./world.json"), document.fonts.load(`800 16px ${family}`, Object.values(RESEARCH).flat().join("")).catch(() => null)]).then(([m]) => {
      if (gone) return;
      world = m.default as World;
      paint();
    });
    return () => {
      gone = true;
      watch.disconnect();
    };
  }, []);

  return (
    <>
      <div className="tm-sky" ref={root} aria-hidden="true">
        <canvas ref={canvas} />
        <svg className="tm-pins" key={topic}>
          {dots.map((d, i) => (
            <g key={LANGS[i].code} style={{ "--i": i } as React.CSSProperties}>
              <path d={`M${d.x} ${d.y}L${d.lx} ${d.ly}`} />
              <circle cx={d.x} cy={d.y} r="5" />
            </g>
          ))}
        </svg>
      </div>
      {children}
      <div className="tm-c">
        <h2>One search should reach all of it.</h2>
        <div className="tm-ask" role="group" aria-label="Try a search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          {TOPICS.map((t, i) => (
            <button key={t} type="button" aria-pressed={i === topic} onClick={() => setTopic(i)}>
              {t}
            </button>
          ))}
        </div>
        <ul className="tm-found" key={topic}>
          {LANGS.map((l, i) => (
            <li key={l.code} style={{ "--i": i, "--x": `${dots[i]?.lx ?? 0}px`, "--y": `${dots[i]?.ly ?? 0}px` } as React.CSSProperties}>
              <b lang={l.code} dir={l.code === "ar" ? "rtl" : undefined}>
                {l.words[topic]}
              </b>
              <small lang={l.code}>{l.name}</small>
            </li>
          ))}
        </ul>
        <p className="tm-note">An illustration of what we&rsquo;re building. Search isn&rsquo;t open yet.</p>
      </div>
    </>
  );
}
