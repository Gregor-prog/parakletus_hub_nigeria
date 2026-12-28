"use client";

import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import clock from "./desk/clock.webp";
import dark from "./desk/dark.webp";
import wood from "./desk/desk.webp";
import heapFront from "./desk/heap-front.webp";
import heapLeft from "./desk/heap-left.webp";
import lantern from "./desk/lantern.webp";
import laptop from "./desk/laptop.webp";
import man from "./desk/man.webp";
import neat from "./desk/neat.webp";
import shelf from "./desk/shelf.webp";
import sky from "./desk/sky.webp";
import windowFrame from "./desk/window.webp";
import woman from "./desk/woman.webp";
import Mark from "./mark";
import { glide, settle, span, type Shot } from "./scene";
import { HEADS, outline, type Leaf } from "./tree";

/**
 * The opening shot, all in one blue pen on the page's own paper. A teacher works
 * alone at night by a lantern; somebody comes to their side; the heap goes down,
 * the scribbled dark lifts, and the two of them become the two people in the mark.
 * Colour is saved for the flame, the mark, and the leaves the scripts turn into.
 * The set is measured in its own units; the drawings have PX pixels to the unit.
 */
const PX = 4 / 3;
const FLAME: Leaf = { id: "flame", stem: [0, 0], tip: [0, -78], left: 21, right: 21, notch: 0, colour: "#ffbf2f" };
const FLOOR = 985; // the unit that sits on the bottom edge of the screen
const FACES = [[590, 395], [1165, 392]] as const; // middles of the two heads
const SIZE = { left: 385, front: 345 }; // how far each heap can sink

/** When things happen, in screens of scroll. */
export const DESK = { join: [0.4, 1.15], work: [1.3, 2.15], dawn: [1.5, 2.2], leave: [2.25, 2.8], over: 2.95 } as const;

const Piece = ({ art, x, y, p, name, depth = 0, children }: { art: StaticImageData; x: number; y: number; p?: string; name?: string; depth?: number; children?: ReactNode }) => (
  <div className="nd-piece" data-p={p} data-name={name} style={{ left: x, top: y, width: art.width / PX, height: art.height / PX, "--depth": depth } as CSSProperties}>
    <Image src={art} alt="" unoptimized loading="eager" draggable={false} />{children}
  </div>
);

export default function Desk({ ref }: { ref: React.Ref<HTMLDivElement> }) {
  // The set shifts a little with the pointer, near things more than far ones
  const look = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    e.currentTarget.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
  };
  return (
    <div ref={ref} className="nd" aria-hidden="true" onPointerMove={look}>
      <div className="nd-dark" data-p="night"><i><b style={{ backgroundImage: `url(${dark.src})` }} /></i><i><b style={{ backgroundImage: `url(${dark.src})` }} /></i></div>
      <div className="nd-set" data-p="set">
        <div className="nd-room" data-p="room">
          <div className="nd-line" />
          <div className="nd-sky">
            <svg viewBox="0 0 440 540" data-p="day"><circle cx="150" cy="330" r="74" /><path d="M150 226V160M150 434V500M46 330H-10M254 330H330M76 256L30 210M224 256L276 204M76 404L34 446M224 404L272 452" /></svg>
            <Image src={sky} alt="" unoptimized loading="eager" data-p="night" />
          </div>
          <Piece art={windowFrame} x={812} y={-116} depth={0.3} />
          <Piece art={shelf} x={92} y={-62} p="shelf" depth={0.3} />
          <Piece art={clock} x={634} y={-46} depth={0.3}>
            <svg viewBox="0 0 170 170"><path data-p="hour" d="M85 90V52" strokeWidth="8" /><path data-p="minute" d="M85 92V36" strokeWidth="5" /><circle cx="85" cy="85" r="6" /></svg>
          </Piece>
          <div className="nd-wood" style={{ backgroundImage: `url(${wood.src})` }} />
        </div>
        <div className="nd-man" data-p="man"><Piece art={man} x={130} y={215} /></div>
        <div data-p="laptop"><Piece art={laptop} x={240} y={666}><div data-p="lid"><Mark className="nd-lid" /></div></Piece></div>
        <div data-p="woman"><Piece art={woman} x={800} y={135} depth={-0.25} /></div>
        <div data-p="stuff">
          <Piece art={neat} x={-4} y={818} depth={-0.5} />
          <Piece art={lantern} x={-14} y={538} depth={-0.5} />
          <div className="nd-heap" style={{ left: 232, top: 610, width: 490, height: 375, "--depth": -0.8 } as CSSProperties}><Piece art={heapFront} x={0} y={0} p="front" /></div>
          <div className="nd-heap" style={{ left: -318, top: 475, width: 300, height: 510, "--depth": -0.8 } as CSSProperties}><Piece art={heapLeft} x={0} y={0} p="left" /></div>
        </div>
        <div className="nd-glow" data-p="glow">
          <i /><svg className="nd-flame" viewBox="-30 -80 60 84"><g transform="rotate(-90)"><path d={outline(FLAME)} fill={FLAME.colour} /></g></svg>
          <svg className="nd-moth" viewBox="-10 -10 20 20"><path d="M0 0C-3 -9 -10 -7 -8 -1C-7 3 -2 3 0 0C2 3 7 3 8 -1C10 -7 3 -9 0 0Z" /></svg>
        </div>
      </div>
    </div>
  );
}

interface View { s: number; x: number }
const isNarrow = (W: number, H: number) => W < 820 || W / H < 1.05;
/** Where the set stands for one person, then for two. */
function views(W: number, H: number): [View, View] {
  if (isNarrow(W, H)) {
    const one = Math.min(W / 840, (H * 0.47) / 770), two = Math.min(W / 1010, (H * 0.5) / 850);
    return [{ s: one, x: W * 0.62 - 550 * one }, { s: two, x: W * 0.5 - 878 * two }];
  }
  const one = Math.min((H * 0.8) / 900, (W * 0.5) / 850), two = Math.min((H * 0.76) / 900, (W * 0.63) / 1400);
  return [{ s: one, x: W - W * 0.02 - 970 * one }, { s: two, x: W * 1.02 - 1500 * two }];
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const parts = new WeakMap<HTMLElement, Record<string, HTMLElement[]>>();
function cast(root: HTMLElement) {
  let all = parts.get(root);
  if (!all) {
    all = {};
    for (const n of root.querySelectorAll<HTMLElement>("[data-p]")) (all[n.dataset.p!] ??= []).push(n);
    parts.set(root, all);
  }
  return all;
}

/** The set's position at `p`, so papers can take off from the right place. */
function stand(p: number, W: number, H: number, tree: Shot) {
  const [one, two] = views(W, H);
  const join = glide(span(p, DESK.join[0] - 0.1, DESK.join[1]));
  const s = mix(one.s, two.s, join), x = mix(one.x, two.x, join), y = H - FLOOR * s;
  const go = glide(span(p, DESK.leave[0], DESK.leave[1]));
  // Both heads end exactly on the two heads of the mark
  const end = ((HEADS[1][0] - HEADS[0][0]) * tree.s) / (FACES[1][0] - FACES[0][0]);
  const size = s * (end / s) ** go;
  const mid = [(FACES[0][0] + FACES[1][0]) / 2, (FACES[0][1] + FACES[1][1]) / 2];
  const from = [x + mid[0] * s, y + mid[1] * s];
  const to = [W / 2 + ((HEADS[0][0] + HEADS[1][0]) / 2 - tree.x) * tree.s, H / 2 + ((HEADS[0][1] + HEADS[1][1]) / 2 - tree.y) * tree.s];
  const at = [mix(from[0], to[0], go), mix(from[1], to[1], go)];
  return { s: size, x: at[0] - mid[0] * size, y: at[1] - mid[1] * size };
}

/** Where a sheet leaves the heaps, in screen pixels. Even ones come off the front heap. */
export function takeOff(i: number, p: number, W: number, H: number, tree: Shot): [number, number] {
  const v = stand(p, W, H, tree), sunk = glide(span(p, DESK.work[0], DESK.work[1]));
  const [x, y] = i % 2 ? [-190 + (i % 3) * 26, 605 + sunk * SIZE.left] : [330 + ((i * 53) % 260), 650 + sunk * SIZE.front];
  return [v.x + x * v.s, v.y + Math.min(y, FLOOR - 20) * v.s];
}

export function playDesk(root: HTMLElement, p: number, W: number, H: number, tree: Shot) {
  const over = p >= DESK.over;
  root.style.visibility = over ? "hidden" : "";
  if (over) return;
  const c = cast(root);
  const set = (name: string, key: "opacity" | "transform", value: string) => c[name].forEach((n) => { if (n.style[key] !== value) n.style[key] = value; });
  const v = stand(p, W, H, tree);
  set("set", "transform", `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px) scale(${v.s.toFixed(4)})`);

  set("shelf", "opacity", isNarrow(W, H) ? span(p, 0.35, 0.6).toFixed(2) : "1"); // the headline stands there first
  const walk = span(p, DESK.join[0], DESK.join[1]), near = settle(walk);
  set("woman", "transform", `translate(${((1 - near) * 900).toFixed(1)}px, ${(Math.sin(walk * Math.PI * 5) * 12 * (1 - walk)).toFixed(1)}px)`);
  const work = glide(span(p, DESK.work[0], DESK.work[1]));
  set("front", "transform", `translateY(${(work * SIZE.front * 1.1).toFixed(1)}px)`);
  set("lid", "opacity", span(p, DESK.work[0], DESK.work[0] + 0.15).toFixed(2)); // not through the gaps in the heap
  set("left", "transform", `translateY(${(work * SIZE.left * 1.1).toFixed(1)}px)`);

  const dawn = glide(span(p, DESK.dawn[0], DESK.dawn[1]));
  set("night", "opacity", (1 - dawn).toFixed(3));
  set("glow", "opacity", (1 - dawn).toFixed(3));
  root.toggleAttribute("data-day", dawn > 0.6);
  set("day", "opacity", dawn.toFixed(3));
  const time = mix(23.67, 30.5, glide(span(p, 0.2, DESK.dawn[1]))); // twenty to twelve, until half past six
  c.hour[0].setAttribute("transform", `rotate(${(time * 30).toFixed(1)} 85 85)`);
  c.minute[0].setAttribute("transform", `rotate(${(time * 360).toFixed(1)} 85 85)`);

  // Match cut: the room goes, the two people darken into the mark
  const go = span(p, DESK.leave[0], DESK.leave[1]);
  const room = (1 - glide(go / 0.55)).toFixed(3);
  set("room", "opacity", room); set("stuff", "opacity", room);
  const fade = (1 - glide((go - 0.72) / 0.28)).toFixed(3);
  set("man", "opacity", fade); set("woman", "opacity", fade); set("laptop", "opacity", fade);
}
