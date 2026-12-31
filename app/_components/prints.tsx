import { frame, outline, veins, type Leaf } from "./tree";

/**
 * What is printed on each leaf of the tree: a scrap of the world inside it, in the leaf's own space
 * (stem at the origin, tip along +x). Each is a handful of shapes, because the whole tree is redrawn
 * while the camera moves.
 */
const lines = (l: Leaf, step: number) => {
  const h = Math.max(l.left, l.right);
  return Array.from({ length: Math.ceil((2 * h) / step) }, (_, i) => -h + step * (i + 0.8));
};
const TIMES = 90;
const rosette = (cx: number, r: number) =>
  Array.from({ length: TIMES - 1 }, (_, i) => {
    const at = (n: number) => { const a = (n / TIMES) * Math.PI * 2; return `${(cx + Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; };
    return `M${at(i + 1)}L${at((i + 1) * 2)}`;
  }).join("");

const SCORES = ["14 17 52 83 11 13 40 64 9 15 38 62", "13 12 45 70 15 16 47 78 10 9 35 54", "12 14 41 67 8 11 33 52 14 13 44 71"];
const WORDS = ["research ìwádìí recherche pesquisa utafiti", "bincike nchọcha investigación research", "utafiti ìwádìí ucwaningo recherche bincike"];
const LETTERS = ["Aa Bb Gg Ee Rr", "Kk Mm & Qq Ss", "Tt Ww Yy Aa ?"];

function Print({ l }: { l: Leaf }) {
  const { length: L } = frame(l);
  switch (l.id) {
    case "paralearn":
      return <g fill="#e9dcff" style={{ font: "400 11px var(--pen)" }}>{lines(l, 11).map((y, i) => <text key={y} x={(i % 2) * -9} y={y + 6} textLength={L * 1.06}>{SCORES[i % 3]}</text>)}</g>;
    case "sabinote":
      return (
        <g fill="none" stroke="#bfe0ff">
          <path strokeWidth="0.8" d={lines(l, 10).map((y) => `M0 ${y}H${L}`).join("")} />
          <path strokeWidth="2" strokeLinecap="round" d={lines(l, 10).map((y, i) => `M${24 + (i % 3) * 9} ${y - 2}q4 -6 8 0t8 0t9 -1t7 1M${74 + (i % 2) * 7} ${y - 2}q5 -6 9 0t8 0t10 0t9 -1t7 1`).join("")} />
        </g>
      );
    case "ttc":
      return <path d={rosette(L * 0.56, L * 0.46)} fill="none" stroke="#35107c" strokeWidth="0.8" />;
    case "publishing":
      return <g fill="#ffd9a8" style={{ font: "800 31px var(--f-publishing)" }}>{lines(l, 31).map((y, i) => <text key={y} x={i % 2 ? 4 : 26} y={y + 14}>{LETTERS[i % 3]}</text>)}</g>;
    case "ijsds":
      return <path fill="none" stroke="#ffc9c4" strokeWidth="3.4" d={Array.from({ length: 13 }, (_, i) => { const r = 8 + i * 11; return `M${L * 0.42 - r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }).join("")} />;
    case "trca":
      return (
        <g fill="none" strokeWidth="4.4">
          <path stroke="#201412" d={[0, 1, 2, 3].map((g) => [0, 1, 2, 3].map((i) => `M${26 + g * 42 + i * 8.5} -40V40`).join("")).join("")} />
          <path stroke="#d42a1c" strokeWidth="5.4" d={[0, 1, 2, 3].map((g) => `M${19 + g * 42} 20L${59 + g * 42} -20`).join("")} />
        </g>
      );
    case "gsi":
      return <g fill="#d9f3de" style={{ font: "800 13px var(--f-gsi)", fontStretch: "75%" }}>{lines(l, 11.4).map((y, i) => <text key={y} x={(i % 3) * -8} y={y + 6} textLength={L * 1.1}>{WORDS[i % 3]}</text>)}</g>;
    default:
      return <path d={veins(l)} className="st-veins" />;
  }
}

export function PrintedLeaf({ l, name = "tree" }: { l: Leaf; name?: string }) {
  const id = `${name}-${l.id}`;
  return (
    <>
      <path id={id} d={outline(l)} fill={l.colour} />
      <clipPath id={`${id}-in`}><use href={`#${id}`} /></clipPath>
      <g clipPath={`url(#${id}-in)`} className="st-print"><Print l={l} /></g>
    </>
  );
}
