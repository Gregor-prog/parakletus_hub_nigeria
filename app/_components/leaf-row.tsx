"use client";

import type { CSSProperties } from "react";
import { toPanel } from "./stack";

/** Seven leaves standing in a row. Each one is a button to its panel. */
export default function LeafRow({ leaves }: { leaves: { name: string; colour: string; panel: number; soon?: string; lang?: string }[] }) {
  return (
    <ul className="lr">
      {leaves.map((l, i) => (
        <li key={l.name} style={{ "--leaf": l.colour, "--i": i } as CSSProperties}>
          <button type="button" onClick={() => toPanel(l.panel)}>
            <svg viewBox="0 0 100 230" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0 C-14 62 -14 160 44 230 L50 196 L56 230 C114 160 114 62 50 0Z" /></svg>
            <span lang={l.lang}>{l.name}{l.soon && <small> {l.soon}</small>}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
