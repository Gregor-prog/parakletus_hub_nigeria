"use client";

import { type CSSProperties, type ReactNode } from "react";
import { glide, span, tone, underHeader, useScene } from "./scene";

export interface Panel { id: string; colour: string; bright?: boolean; body: ReactNode }
const PITCH = 1.55; // screens of scroll per panel; keep in step with .sk-panel + .sk-panel in site.css

/**
 * Full-screen panels that slide over one another, each arriving with the curve
 * of a leaf. `--a` is how far a panel has arrived, `--t` how far its paper has
 * turned into the finished piece.
 */
export default function Stack({ panels }: { panels: Panel[] }) {
  const root = useScene<HTMLDivElement>((p, el, still) => {
    const all = Array.from(el.children) as HTMLElement[];
    if (still) {
      all.forEach((n) => { n.style.removeProperty("--a"); n.style.removeProperty("--t"); });
      tone(el, null);
      return;
    }
    all.forEach((n, i) => {
      const t = p - i * PITCH;
      const a = span(t, -1, 0).toFixed(3), made = glide(span(t, -0.3, 0.3)).toFixed(3);
      if (n.dataset.a === a + made) return;
      n.dataset.a = a + made;
      n.style.setProperty("--a", a);
      n.style.setProperty("--t", made);
    });
    const top = Math.floor((p + 0.05) / PITCH);
    const on = panels[Math.min(Math.max(top, 0), panels.length - 1)];
    tone(el, !underHeader(el) || top < 0 ? null : on.bright ? "bare" : "dark", on.colour);
  }, 1);

  /** A link in a panel that has been covered can still be reached by keyboard: bring its panel back. */
  const reveal = (i: number) => {
    const el = root.current!;
    const screen = (el.firstElementChild as HTMLElement).clientHeight;
    const covered = -el.getBoundingClientRect().top > ((i + 1) * PITCH - 1) * screen + 40;
    if (covered && i < panels.length - 1) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + i * PITCH * screen });
  };

  return (
    <div ref={root} className="sk">
      {panels.map((s, i) => (
        <section key={s.id} className="sk-panel" data-bright={s.bright ? "" : undefined} style={{ "--leaf": s.colour } as CSSProperties} onFocus={() => reveal(i)}>
          {s.body}
        </section>
      ))}
    </div>
  );
}

/** Scroll a stack to one of its panels. */
export function toPanel(i: number) {
  const el = document.querySelector<HTMLElement>(".sk")!;
  const first = el.firstElementChild as HTMLElement;
  const flat = getComputedStyle(first).position !== "sticky";
  const top = flat ? el.children[i].getBoundingClientRect().top - 70 : el.getBoundingClientRect().top + i * PITCH * first.clientHeight;
  window.scrollTo({ top: window.scrollY + top, behavior: flat ? "auto" : "smooth" });
}
