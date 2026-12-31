import { HEADS, OTHERS, PRODUCTS, frame, type Leaf } from "./tree";

/**
 * The tree's thirteen leaves and two heads, rearranged into a picture for each brand. Every picture
 * is drawn in a 1000 by 1000 square and uses the same pieces, listed from the bottom of the pile up.
 */
export const LEAVES: Leaf[] = [...OTHERS, ...PRODUCTS];
export const PIECES = [...LEAVES.map((l) => l.id), "head-0", "head-1"];

/** Middle, angle in degrees, and how far the piece is stretched along and across. */
export interface Pose { x: number; y: number; a: number; kx: number; ky: number }
export interface Figure { order: string[]; poses: Record<string, Pose> }

const byId = Object.fromEntries(LEAVES.map((l) => [l.id, l]));
/** A leaf from its stem to its tip, `w` wide on each side of the middle. */
type Put = [id: string, x1: number, y1: number, x2: number, y2: number, w: number];
/** A head: middle and radius. */
type Dot = [id: "head-0" | "head-1", x: number, y: number, r: number];

function figure(parts: (Put | Dot)[]): Figure {
  const poses: Record<string, Pose> = {};
  for (const part of parts) {
    if (part.length === 4) {
      const [id, x, y, r] = part;
      const k = r / HEADS[id === "head-0" ? 0 : 1][2];
      poses[id] = { x, y, a: 0, kx: k, ky: k };
      continue;
    }
    const [id, x1, y1, x2, y2, w] = part, l = byId[id];
    poses[id] = {
      x: (x1 + x2) / 2, y: (y1 + y2) / 2, a: (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI,
      kx: Math.hypot(x2 - x1, y2 - y1) / frame(l).length, ky: (2 * w) / (l.left + l.right),
    };
  }
  const order: string[] = parts.map((p) => p[0]);
  const missing = LEAVES.filter((l) => !poses[l.id]);
  if (missing.length) throw new Error(`Every picture uses every leaf. Missing: ${missing.map((l) => l.id)}`);
  // A head a picture has no use for shrinks to nothing where it is
  for (const id of ["head-0", "head-1"]) if (!poses[id]) { poses[id] = { x: 500, y: 500, a: 0, kx: 0, ky: 0 }; order.unshift(id); }
  return { order, poses };
}

/** A tick `s` tall whose corner is at (x, y). */
const tick = (short: string, long: string, x: number, y: number, s: number): Put[] => [
  [short, x + s * 0.03, y + s * 0.03, x - s * 0.36, y - s * 0.4, s * 0.12], [long, x - s * 0.04, y + s * 0.04, x + s * 0.62, y - s * 0.86, s * 0.15],
];
/** A leaf growing out of (x, y) at `deg`, from `r1` to `r2` away. */
const ray = (id: string, x: number, y: number, deg: number, r1: number, r2: number, w: number): Put => {
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  return [id, x + c * r1, y + s * r1, x + c * r2, y + s * r2, w];
};

const AROUND = ["gsi", "teal-top", "ijsds", "green-right", "publishing", "yellow-small", "trca", "green-low", "sabinote", "green-high", "paralearn", "green-bud"];

export const FIGURES: Record<string, Figure> = {
  // A marked page: ticks, one cross, and the big one
  paralearn: figure([
    ...tick("gsi", "green-right", 130, 250, 200), ...tick("yellow-small", "trca", 130, 560, 200), ...tick("teal-top", "green-low", 130, 870, 200),
    ...tick("green-bud", "green-high", 850, 620, 170),
    ["ijsds", 790, 960, 960, 740, 30], ["publishing", 960, 960, 790, 740, 30], ["ttc", 330, 965, 720, 935, 26],
    ["sabinote", 505, 850, 285, 570, 84], ["paralearn", 455, 880, 860, 40, 128],
  ]),
  // Lines of writing, and a quill
  sabinote: figure([
    ["green-high", 30, 130, 290, 130, 30], ["ijsds", 330, 130, 640, 130, 34],
    ["teal-top", 30, 270, 340, 270, 32], ["yellow-small", 375, 270, 550, 270, 28],
    ["publishing", 30, 410, 270, 410, 34], ["green-right", 305, 410, 485, 410, 30],
    ["paralearn", 30, 550, 400, 550, 36], ["gsi", 30, 690, 220, 690, 30], ["trca", 250, 690, 385, 690, 26],
    ["green-low", 30, 830, 330, 830, 32], ["ttc", 30, 960, 200, 960, 28], ["green-bud", 240, 960, 330, 960, 20],
    ["sabinote", 445, 880, 950, 40, 148], ["head-0", 432, 912, 24],
  ]),
  // One person, and everybody they reach
  ttc: figure([
    ...AROUND.map((id, i) => ray(id, 500, 500, -90 + (i + 1) * (360 / 13), 128, i % 2 ? 440 : 500, i % 2 ? 60 : 74)),
    ray("ttc", 500, 500, -90, 118, 520, 104), ["head-0", 500, 500, 108],
  ]),
  // The first page of a book, with its big opening letter
  publishing: figure([
    ["sabinote", 610, 70, 985, 70, 38], ["green-right", 610, 215, 880, 215, 36], ["ijsds", 610, 360, 985, 360, 40], ["teal-top", 610, 505, 820, 505, 32],
    ["gsi", 20, 700, 370, 700, 40], ["yellow-small", 405, 700, 590, 700, 30], ["ttc", 625, 700, 985, 700, 38],
    ["green-high", 20, 835, 260, 835, 36], ["trca", 295, 835, 680, 835, 40], ["green-low", 20, 965, 290, 965, 34],
    ["green-bud", 120, 408, 460, 408, 40], ["paralearn", 560, 610, 262, 0, 88], ["publishing", 0, 610, 312, 0, 88],
  ]),
  // An eye, reading
  ijsds: figure([
    ...["green-high", "sabinote", "teal-top", "paralearn", "yellow-small", "gsi", "green-right"].map((id, i) => ray(id, 500, 760, -90 + (i - 3) * 19, 400 + Math.abs(i - 3) * 14, 720 - Math.abs(i - 3) * 14, 46)),
    ...["green-low", "ttc", "publishing", "trca", "green-bud"].map((id, i) => ray(id, 500, 340, 90 + (2 - i) * 21, 410, 590, 32)),
    ["ijsds", 40, 550, 1000, 550, 226], ["head-0", 443, 550, 102],
  ]),
  // Counted in fives, with a third set begun
  trca: figure([
    ["teal-top", 120, 960, 120, 60, 60], ["sabinote", 262, 960, 262, 60, 62], ["paralearn", 404, 960, 404, 60, 62], ["gsi", 546, 960, 546, 60, 60],
    ["green-high", 742, 450, 742, 60, 27], ["publishing", 808, 450, 808, 60, 28], ["green-low", 874, 450, 874, 60, 27], ["ttc", 940, 450, 940, 60, 28],
    ["ijsds", 690, 390, 995, 130, 34],
    ["green-right", 742, 960, 742, 570, 27], ["yellow-small", 808, 960, 808, 570, 27], ["green-bud", 874, 960, 874, 570, 27],
    ["trca", 0, 770, 670, 250, 108],
  ]),
  // Leaves fanned out behind a photograph
  canopy: figure([
    ...["green-bud", "yellow-small", "teal-top", "green-high", "green-right", "green-low"].map((id, i) => ray(id, 500, 500, -64 + i * 60, 250, 510, 76)),
    ...["paralearn", "trca", "gsi", "ijsds", "sabinote", "publishing", "ttc"].map((id, i) => ray(id, 500, 500, -92 + i * 51.4, 130, 560, 104)),
  ]),
  // A question mark
  question: figure([
    ...["gsi", "teal-top", "ijsds", "green-right", "publishing", "yellow-small", "trca", "green-low", "sabinote", "ttc", "green-high"].map((id, i) => ray(id, 500, 320, 178 + i * 27.5, 116, i % 2 ? 316 : 344, 58)),
    ["green-bud", 455, 520, 380, 610, 20], ["paralearn", 500, 800, 500, 470, 74], ["head-0", 500, 916, 72],
  ]),
  // A magnifying glass, and the paper it has found
  gsi: figure([
    ...["teal-top", "ijsds", "green-right", "sabinote", "yellow-small", "publishing", "green-low", "paralearn", "trca", "green-high", "green-bud"].map((id, i): Put => {
      const at = (deg: number) => [400 + Math.cos((deg * Math.PI) / 180) * 318, 400 + Math.sin((deg * Math.PI) / 180) * 318] as const;
      const from = 62 + i * (360 / 11), [x1, y1] = at(from), [x2, y2] = at(from + 41);
      return [id, x1, y1, x2, y2, 47];
    }),
    ["ttc", 400, 560, 400, 240, 84], ["gsi", 612, 612, 1000, 1000, 96],
  ]),
};

/** The pieces where the logo has them. */
export const HOME: Record<string, Pose> = Object.fromEntries([
  ...LEAVES.map((l) => { const f = frame(l); return [l.id, { x: f.x, y: f.y, a: (f.angle * 180) / Math.PI, kx: 1, ky: 1 }]; }),
  ...HEADS.map(([x, y], i) => [`head-${i}`, { x, y, a: 0, kx: 1, ky: 1 }]),
]);

/** An SVG transform for a piece. Leaves are drawn from their stem, heads from their middle. */
export function place(id: string, p: Pose) {
  const back = byId[id] ? ` translate(${(-frame(byId[id]).length / 2).toFixed(1)} 0)` : "";
  return `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.a.toFixed(2)}) scale(${p.kx.toFixed(4)} ${p.ky.toFixed(4)})${back}`;
}
