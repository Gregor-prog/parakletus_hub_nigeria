"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { BRANDS } from "./brands";
import Figure from "./figure";
import Mark from "./mark";
import { PrintedLeaf } from "./prints";
import { FIGURES, HOME, LEAVES, PIECES, place, type Pose } from "./figures";
import { clamp01, dive, fit, glide, lens, release, settle, show, span, useScene, type Shot } from "./scene";
import { HEADS, PRODUCTS, STEM } from "./tree";

// Timeline, in screens of scroll.
const CLOSE = [0.1, 1.05]; // the canopy draws in and turns out to be one tree
const SAY = [0.98, 1.85];
const FIRST = 1.85; // the leaves leave the tree for the first picture
const FLY = 0.75;
const HOLD = 0.6;
const LAP = FLY + HOLD;
const LAST = FIRST + BRANDS.length * LAP; // the leaves go back to the tree
const DONE = LAST + 0.8;
export const SCREENS = DONE + 0.35 + 1;

const SOON = [["green-high", "ParaLearn Academy", "coming"], ["teal-top", "Ayọ̀lọ̀ Systems", "planned"]] as const;
const BOX = { x: 84, y: 80, w: 790, h: 894 };
const CROWN = { x: 480, y: 350 };
/** In the canopy every leaf is this much bigger, and pushed this much further out. */
const BIG = 2.05;
const APART = 1.12;

const mix = (a: Pose, b: Pose, t: number): Pose => ({
  x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: a.a + (b.a - a.a) * t, kx: a.kx + (b.kx - a.kx) * t, ky: a.ky + (b.ky - a.ky) * t,
});

/** Between two shots of about the same size. */
const mixShot = (a: Shot, b: Shot, t: number): Shot => ({ s: a.s + (b.s - a.s) * t, r: a.r + (b.r - a.r) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

export default function LeafStory() {
  const camera = useRef<SVGGElement>(null);
  const trunk = useRef<SVGGElement>(null);
  const pieces = useRef<Record<string, SVGGElement | null>>({});
  const pile = useRef("");
  const wind = useRef({ p: 0, t: 0, x: -1e4, y: -1e4 });
  const began = useRef(0);
  const art = useRef<SVGSVGElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const say = useRef<HTMLDivElement>(null);
  const stops = useRef<(HTMLElement | null)[]>([]);
  const index = useRef<HTMLElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLElement | null)[]>([]);
  const geometry = useRef<{ key: string; canopy: Shot; tree: Shot; out: Shot; steps: Record<string, Pose>[] } | null>(null);

  const measure = (W: number, H: number) => {
    const key = `${W}x${H}`;
    if (geometry.current?.key === key) return geometry.current;
    const narrow = W < 820 || W / H < 1.05;
    const top = 84;
    // On a phone the drawing takes whatever room the words leave
const tall = (el: HTMLElement | null) => {
      const inside = Array.from(el!.children).filter((n): n is HTMLElement => n instanceof HTMLElement);
      return Math.max(...inside.map((n) => n.offsetTop + n.offsetHeight)) - inside[0].offsetTop;
    };
    const sayEnds = 84 + tall(say.current) + 22;
    const tree = narrow
      ? fit(BOX, { x: 20, y: sayEnds, w: W - 40, h: H - sayEnds - 64 }, W, H)
      : fit(BOX, { x: W * 0.42, y: top, w: W * 0.54, h: H - top - 60 }, W, H);
    const out = narrow
      ? fit(BOX, { x: 40, y: 74, w: W - 80, h: H - 74 - tall(end.current) - 10 }, W, H)
      : fit(BOX, { x: W * 0.46, y: top + 14, w: W * 0.4, h: H - top - 60 }, W, H);
    // The canopy starts beside the headline and runs off the other three sides
    const s = narrow ? Math.max(W / 640, H / 1500) : Math.max(W / 1240, H / 900);
    const [mx, my] = narrow ? [W * 0.56, H * (H < 600 ? 1.08 : H < 700 ? 0.94 : 0.84)] : [W * 0.83, H * 0.5];
    const canopy: Shot = { s, r: narrow ? 0 : -9, x: CROWN.x - (mx - W / 2) / s, y: CROWN.y - (my - H / 2) / s };
    // Each picture's square on the screen, put into the tree's own space so the camera can stay where it is
    const steps = [HOME];
    BRANDS.forEach((b, i) => {
      const words = (stops.current[i]!.firstElementChild as HTMLElement).offsetHeight;
      const side = narrow ? Math.min(W - 28, H * 0.46, H - 74 - words - 98) : Math.min(H - 146, W * 0.54);
      const left = narrow ? (W - side) / 2 : i % 2 ? W * 0.27 - side / 2 : W * 0.73 - side / 2;
      const up = narrow ? (i % 2 ? 78 : H - side - 62) : 74 + (H - 134 - side) / 2;
      const k = side / 1000 / tree.s;
      steps.push(Object.fromEntries(PIECES.map((id) => {
        const f = FIGURES[b.id].poses[id];
        return [id, { x: tree.x + (left - W / 2) / tree.s + f.x * k, y: tree.y + (up - H / 2) / tree.s + f.y * k, a: f.a, kx: f.kx * k, ky: f.ky * k }];
      })));
    });
    steps.push(Object.fromEntries(PIECES.map((id) => [id, { ...HOME[id] }])));
    // Turn whichever way is shorter
    steps.forEach((s, i) => i && PIECES.forEach((id) => { const was = steps[i - 1][id].a; s[id].a = was + ((((s[id].a - was) % 360) + 540) % 360) - 180; }));
    geometry.current = { key, canopy, tree, out, steps };
    // Labels sit just past each leaf's tip in the closing shot
    if (!narrow) {
      const put = (el: HTMLElement | null, id: string) => {
        const leaf = LEAVES.find((l) => l.id === id)!;
        const x = W / 2 + (leaf.tip[0] - out.x) * out.s, y = H / 2 + (leaf.tip[1] - out.y) * out.s;
        const left = leaf.tip[0] < 440;
        if (el) el.style.transform = `translate(${x + (left ? -14 : 14)}px, ${y}px) translate(${left ? "-100%" : "0"}, -50%)`;
      };
      [...BRANDS.map((s) => s.id), ...SOON.map(([id]) => id)].forEach((id, i) => put(tags.current[i], id));
    } else tags.current.forEach((el) => { if (el) el.style.transform = ""; });
    return geometry.current;
  };

  const root = useScene<HTMLElement>((p, el, still) => {
    const svg = art.current!;
    const W = svg.clientWidth || window.innerWidth, H = svg.clientHeight || window.innerHeight;
    const g = measure(W, H);
    svg.dataset.ready = "";

    const stack = (order: string[]) => {
      const key = order.join();
      if (pile.current === key) return;
      pile.current = key;
      order.forEach((id) => camera.current!.append(pieces.current[id]!));
    };

    if (still) {
      camera.current!.setAttribute("transform", lens(g.tree, W, H));
      stack(PIECES);
      PIECES.forEach((id) => pieces.current[id]!.setAttribute("transform", place(id, HOME[id])));
      [hero.current, say.current, end.current, index.current, ...stops.current].forEach(release);
      return;
    }

    // Camera: draws back from the canopy, then holds still while the leaves do the moving
    const drawn = glide(span(p, CLOSE[0], CLOSE[1]));
    const back = glide(span(p, LAST, DONE));
    const shot = p < FIRST ? dive(g.tree, g.canopy, 1 - drawn) : mixShot(g.tree, g.out, back);
    camera.current!.setAttribute("transform", lens(shot, W, H));

    // Leaves unfurl once as the page opens, then stir when the page moves or the pointer passes, and hang still
    const now = performance.now(), air = wind.current;
    began.current ||= now;
    const age = (now - began.current) / 1000;
    if (Math.abs(p - air.p) > 0.0004) { air.t = now; air.p = p; }
    const gust = Math.exp(-(now - air.t) / 900);
    const mx = (air.x - W / 2) / shot.s + shot.x, my = (air.y - H / 2) / shot.s + shot.y;

    // Which two arrangements the pieces are between, and how far along
    const lap = Math.min(BRANDS.length, Math.max(0, Math.floor((p - FIRST) / LAP)));
    const into = p - FIRST - lap * LAP;
    const going = clamp01(into / (lap === BRANDS.length ? DONE - LAST : FLY));
    const from = g.steps[lap], to = g.steps[lap + 1];
    // The breeze is for the tree; pictures hold their shape
    const calm = 1 - 0.85 * (lap === 0 ? glide(going) : lap === BRANDS.length ? 1 - glide(going) : 1);
    const near = going > 0.45 ? lap + 1 : lap;
    stack(near === 0 || near > BRANDS.length ? PIECES : FIGURES[BRANDS[near - 1].id].order);
    PIECES.forEach((id, i) => {
      const late = ((i * 5) % PIECES.length) / PIECES.length;
      const t = glide((going - late * 0.3) / 0.7);
      const at = mix(from[id], to[id], t);
      if (i < LEAVES.length) {
        const open = settle((age - 0.05 - ((i * 5) % LEAVES.length) * 0.045) / 0.9);
        const k = (BIG + (1 - BIG) * drawn) * (0.35 + 0.65 * open), far = (APART - 1) * (1 - drawn);
        const push = gust * 13 * Math.exp(-(((at.x - mx) ** 2 + (at.y - my) ** 2) / 26000)) * (at.y > my ? 1 : -1);
        at.a += calm * (gust * 3.2 * Math.sin(now / 260 + i * 1.7) + push) + (1 - open) * (i % 2 ? 70 : -70);
        at.x += (at.x - CROWN.x) * far; at.y += (at.y - CROWN.y) * far;
        at.kx *= k; at.ky *= k;
      }
      pieces.current[id]!.setAttribute("transform", place(id, at));
    });
    const grown = glide(span(p, 0.35, 0.85));
    trunk.current!.style.opacity = (grown * (1 - span(p, FIRST, FIRST + 0.25) + span(p, DONE - 0.35, DONE))).toFixed(3);
    for (const id of ["head-0", "head-1"]) pieces.current[id]!.style.opacity = grown.toFixed(3);

    // Words
    const gone = span(p, 0.08, 0.36);
    show(hero.current!, 1 - gone, -gone * 60);
    const inn = settle((p - SAY[0]) / 0.22), away = span(p, SAY[1] - 0.12, SAY[1]);
    show(say.current!, inn * (1 - away), (1 - inn) * 30 - away * 20);

    stops.current.forEach((n, i) => {
      const t = p - FIRST - i * LAP;
      const inn = span(t, FLY * 0.7, FLY), away = span(t, LAP, LAP + 0.14);
      show(n!, inn * (1 - away), (1 - settle(inn)) * 36 - away * 24);
      n!.toggleAttribute("inert", inn * (1 - away) < 0.5);
    });
    show(index.current!, span(p, FIRST - 0.35, FIRST - 0.15) * (1 - span(p, LAST, LAST + 0.3)), 0);
    index.current!.querySelectorAll("button").forEach((b, i) => {
      if (i === near - 1) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    const closing = settle((p - DONE + 0.2) / 0.3);
    show(end.current!, closing, (1 - closing) * 24);
    return gust > 0.04 || age < 2;
  });

  useEffect(() => {
    const el = root.current!;
    const pass = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = art.current!.getBoundingClientRect(), air = wind.current;
      Object.assign(air, { x: e.clientX - box.left, y: e.clientY - box.top });
      if (performance.now() - air.t > 60) { air.t = performance.now(); el.dispatchEvent(new Event("wake")); }
    };
    el.addEventListener("pointermove", pass);
    return () => el.removeEventListener("pointermove", pass);
  }, [root]);

  const goTo = (p: number) => {
    const el = root.current!;
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top: top + p * (el.firstElementChild as HTMLElement).clientHeight, behavior: "smooth" });
  };

  return (
    <section ref={root} className="st" style={{ "--screens": SCREENS } as CSSProperties}>
      <div className="st-view">
        <svg ref={art} className="st-art" aria-hidden="true">
          <g ref={camera}>
            <g ref={trunk}><path d={STEM} /></g>
            {LEAVES.map((l) => <g key={l.id} ref={(n) => { pieces.current[l.id] = n; }} transform={place(l.id, HOME[l.id])}><PrintedLeaf l={l} /></g>)}
            {HEADS.map(([, , r], i) => <g key={r + i} ref={(n) => { pieces.current[`head-${i}`] = n; }} transform={place(`head-${i}`, HOME[`head-${i}`])}><circle r={r} /></g>)}
          </g>
        </svg>

        <div ref={hero} className="st-hero">
          <h1>Nobody should do this alone.</h1>
          <p>We build software for schools, publish writers and support researchers, from Port Harcourt.</p>
          <div className="ph-actions">
            <button type="button" className="ph-button" onClick={() => goTo(FIRST + FLY + 0.2)}>See what we make</button>
            <Link href="#contact" className="ph-link">Work with us</Link>
          </div>
        </div>

        <div ref={say} className="st-say">
          <Mark />
          <h2>One tree. Watch its leaves.</h2>
          <p>Parakletus comes from a Greek word for someone called to your side. Our mark is two people standing together, and everything that grows from it.</p>
        </div>

        {BRANDS.map((b, i) => (
          <article key={b.id} ref={(n) => { stops.current[i] = n; }} className="st-stop" >
            <div>
              <p className="st-who">{b.who}</p>
              <h2>{b.title}</h2>
              <p>{b.text}</p>
              <a href={b.href} target="_blank" rel="noopener noreferrer" className="ph-button">Visit {b.site}</a>
            </div>
            <Figure id={b.id} />
          </article>
        ))}

        <nav ref={index} className="st-index" aria-label="What we make">
          {BRANDS.map((b, i) => (
            <button key={b.id} type="button" onClick={() => goTo(FIRST + i * LAP + FLY + 0.2)}>
              <svg viewBox="0 0 40 20" aria-hidden="true"><path d="M0 10 C10 -3 30 -3 40 10 C30 23 10 23 0 10Z" fill={PRODUCTS[i].colour} /></svg>
              <span>{b.short ?? b.name}</span>
            </button>
          ))}
        </nav>

        <div ref={end} className="st-end">
          <div><h2>One tree, still growing.</h2><p>Seven you can visit today. Two more are on the way.</p>
            <Link href="/subsidiaries" className="ph-link">Everything we make</Link></div>
          <ul>
            {BRANDS.map((b, i) => (
              <li key={b.id} ref={(n) => { tags.current[i] = n; }}><a href={b.href} target="_blank" rel="noopener noreferrer">{b.short ?? b.name}</a></li>
            ))}
            {SOON.map(([id, name, when], i) => (
              <li key={id} ref={(n) => { tags.current[BRANDS.length + i] = n; }}><span lang={i ? "yo" : undefined}>{name}</span> <small>{when}</small></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
