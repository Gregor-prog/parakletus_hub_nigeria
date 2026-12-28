/**
 * The Parakletus mark, redrawn as shapes so a camera can fly through it. One unit
 * is a pixel of the original logo at 1000px. The stem is a pen nib whose top is
 * two people side by side with their arms up; the leaves are what they grow.
 */
export interface Leaf {
  id: string;
  /** where it joins the tree, and its far tip */
  stem: [number, number]; tip: [number, number];
  /** how far each edge bulges from the middle, left and right of stem-to-tip */
  left: number; right: number;
  /** depth of the notch at the stem, 0 for none */
  notch: number;
  colour: string;
}

export const NIB = { x: 481, y: 970 };
export const STEM =
  "M479 970 L420 866 C436 838 450 806 451 766 C452 728 450 690 441 652 C430 612 405 580 370 553 " +
  "C402 562 434 578 462 600 C478 520 516 450 580 402 C536 474 508 560 506 650 C526 624 548 606 573 592 " +
  "C536 626 514 676 511 738 C510 752 511 760 512 768 C518 806 528 838 542 866 L484 970 L483.6 882 A17 17 0 1 0 478.4 882 Z";
export const HEADS = [[435, 527, 32], [566, 549, 32]] as const;

const leaf = (id: string, stem: [number, number], tip: [number, number], left: number, right: number, notch: number, colour: string): Leaf =>
  ({ id, stem, tip, left, right, notch, colour });

/** The five that are products, in the order the story visits them. */
export const PRODUCTS: Leaf[] = [
  leaf("paralearn", [376, 372], [300, 205], 42, 42, 36, "#641bc4"),
  leaf("sabinote", [350, 496], [173, 423], 40, 42, 30, "#0b5cc2"),
  leaf("publishing", [618, 504], [868, 478], 56, 56, 66, "#bd4508"),
  leaf("ijsds", [574, 406], [672, 173], 58, 60, 62, "#c8182b"),
  leaf("gsi", [513, 256], [375, 97], 47, 49, 0, "#13793a"),
];
export const OTHERS: Leaf[] = [
  leaf("next", [604, 602], [777, 677], 38, 36, 36, "#ffbf2f"),
  leaf("teal-top", [553, 200], [592, 85], 27, 27, 0, "#0fa7bd"),
  leaf("green-right", [695, 355], [835, 292], 33, 33, 0, "#3aae45"),
  leaf("teal-left", [351, 591], [198, 655], 34, 33, 34, "#0fa7bd"),
  leaf("green-low", [231, 536], [90, 600], 34, 33, 0, "#3aae45"),
  leaf("green-high", [258, 346], [137, 270], 30, 30, 0, "#3aae45"),
  leaf("yellow-small", [464, 376], [425, 290], 21, 21, 10, "#ffbf2f"),
  leaf("green-bud", [466, 476], [427, 425], 14, 14, 0, "#3aae45"),
];

/** Length, direction and middle of a leaf. */
export function frame({ stem: [x1, y1], tip: [x2, y2] }: Leaf) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  return { length, angle: Math.atan2(y2 - y1, x2 - x1), x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
}

/** Outline in the leaf's own space: stem at the origin, tip along +x. */
export function outline(l: Leaf) {
  const { length: L } = frame(l);
  const a = -l.left * 1.36, b = l.right * 1.36; // a cubic's edge reaches 3/4 of its handles
  const n = (v: number) => +v.toFixed(1);
  const start = l.notch ? `M0 ${n(-l.left * 0.24)}` : "M0 0";
  const end = l.notch ? `0 ${n(l.right * 0.24)} L${l.notch} 0 Z` : "0 0 Z";
  return `${start} C${n(L * 0.26)} ${n(a)} ${n(L * 0.74)} ${n(a)} ${n(L)} 0 C${n(L * 0.74)} ${n(b)} ${n(L * 0.26)} ${n(b)} ${end}`;
}
/** Midrib and side veins, in the same space as `outline`. */
export function veins(l: Leaf) {
  const { length: L } = frame(l);
  const n = (v: number) => +v.toFixed(1);
  let d = `M${l.notch || 0} 0Q${n(L * 0.6)} ${n(l.right * 0.06)} ${n(L * 0.97)} 0`;
  for (let i = 1; i < 6; i++) {
    const x = L * (0.14 + i * 0.13), reach = Math.sin(Math.PI * (x / L + 0.08)) * 0.74;
    if (x < l.notch) continue;
    d += `M${n(x)} 0Q${n(x + L * 0.05)} ${n(-l.left * reach * 0.6)} ${n(x + L * 0.13)} ${n(-l.left * reach)}M${n(x)} 0Q${n(x + L * 0.05)} ${n(l.right * reach * 0.6)} ${n(x + L * 0.13)} ${n(l.right * reach)}`;
  }
  return d;
}
export const seat = (l: Leaf) => `translate(${l.stem[0]} ${l.stem[1]}) rotate(${((frame(l).angle * 180) / Math.PI).toFixed(2)})`;

/** The camera position where a leaf covers a W by H screen, lying along the screen's long side. */
export function inside(l: Leaf, W: number, H: number) {
  const { length: L, angle } = frame(l);
  const upright = H > W;
  const [long, short] = upright ? [H, W] : [W, H];
  const edge = (k: number) => {
    // half-width of the narrower side at u, from the same curve as `outline`
    const h = Math.min(l.left, l.right) * 1.36;
    return Array.from({ length: 41 }, (_, i) => {
      const t = i / 40, m = 1 - t;
      return [3 * m * m * t * L * 0.26 + 3 * m * t * t * L * 0.74 + t ** 3 * L, 3 * m * t * h * k] as const;
    });
  };
  const line = edge(1);
  const u = l.notch ? (l.notch + L) / 2 : L / 2;
  let s = Math.max(long / L, 1);
  for (; s < 400; s *= 1.03) {
    const hw = long / 2 / s, hh = short / 2 / s;
    if (u - hw > l.notch && line.every(([x, y]) => Math.abs(x - u) > hw + L / 40 || y > hh)) break;
  }
  // The leaf has no right way up, so turn whichever way is shorter
  let r = (-angle * 180) / Math.PI + (upright ? 90 : 0);
  while (r > 90) r -= 180;
  while (r < -90) r += 180;
  return { s: s * 1.04, r, x: l.stem[0] + Math.cos(angle) * u, y: l.stem[1] + Math.sin(angle) * u };
}
