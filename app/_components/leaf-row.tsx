import type { CSSProperties } from "react";
import { PrintedLeaf } from "./prints";
import { frame, type Leaf } from "./tree";

/** The brands' leaves standing in a row. Each one is a link to its part of the page. */
export default function LeafRow({ leaves }: { leaves: { name: string; leaf: Leaf; to: string; soon?: string; lang?: string }[] }) {
  return (
    <ul className="lr">
      {leaves.map(({ name, leaf, to, soon, lang }, i) => {
        const { length: L } = frame(leaf), w = Math.max(leaf.left, leaf.right);
        return (
          <li key={name} style={{ "--i": i } as CSSProperties}>
            <a href={`#${to}`}>
              <svg viewBox={`${-w} ${-L} ${2 * w} ${L}`} preserveAspectRatio="none" aria-hidden="true"><g transform="rotate(-90)"><PrintedLeaf l={leaf} name="row" /></g></svg>
              <span lang={lang}>{name}{soon && <small> {soon}</small>}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
