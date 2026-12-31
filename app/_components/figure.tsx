"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import { FIGURES, HOME, LEAVES, PIECES, place, type Pose } from "./figures";
import { PrintedLeaf } from "./prints";
import { HEADS, STEM } from "./tree";

const VIEW: Record<string, string> = { tree: "70 60 820 930", question: "140 -40 720 1040" };

/** One picture made of the tree's leaves, or `tree` itself. The pieces fly together as it comes into view. */
export default function Figure({ id }: { id: string }) {
  const root = useRef<SVGSVGElement>(null);
  const name = id + useId(); // the same picture can appear twice on a page
  useEffect(() => {
    const el = root.current!;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    el.dataset.waiting = "";
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete el.dataset.waiting; seen.disconnect(); } }, { threshold: 0.3 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const tree = id === "tree";
  const { order, poses }: { order: string[]; poses: Record<string, Pose> } = tree ? { order: PIECES, poses: HOME } : FIGURES[id];
  return (
    <svg ref={root} className="fg" viewBox={VIEW[id] ?? "-20 -20 1040 1040"} aria-hidden="true">
      {tree && <path d={STEM} />}
      {order.map((piece, i) => {
        const leaf = LEAVES.find((l) => l.id === piece);
        return (
          <g key={piece} transform={place(piece, poses[piece])}>
            <g className="fg-piece" style={{ "--i": (i * 5) % 15 } as CSSProperties}>
              {leaf ? <PrintedLeaf l={leaf} name={name} /> : <circle r={HEADS[piece === "head-0" ? 0 : 1][2]} />}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
