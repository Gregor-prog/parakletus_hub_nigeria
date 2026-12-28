"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Desk, { DESK, playDesk, takeOff } from "./desk";
import Mark from "./mark";
import { GsiSheet, IjsdsSheet, ParaLearnSheet, PublishingSheet, SabiNoteSheet } from "./sheets";
import { clamp01, dive, fit, glide, hop, lens, release, settle, show, span, tone, underHeader, useScene, type Shot } from "./scene";
import { HEADS, OTHERS, PRODUCTS, STEM, frame, inside, outline, seat, veins } from "./tree";

interface Stop { id: string; name: string; who: string; title: string; text: string; href: string; site: string; art: ReactNode }
const STOPS: Stop[] = [
  {
    id: "paralearn", name: "ParaLearn", who: "A class teacher, the week results are due.",
    title: "ParaLearn adds up the marks.",
    text: "45 students, 12 subjects, three scores each. ParaLearn totals them, ranks the class and makes the report cards. It runs computer tests too.",
    href: "https://pln.ng", site: "pln.ng", art: <ParaLearnSheet />,
  },
  {
    id: "sabinote", name: "SabiNote", who: "A teacher on Sunday night.",
    title: "SabiNote drafts the lesson note.",
    text: "Pick the state, subject, class and week. SabiNote works from that state’s scheme of work and drafts a note the teacher can edit and print.",
    href: "https://sabinote.pln.ng", site: "sabinote.pln.ng", art: <SabiNoteSheet />,
  },
  {
    id: "publishing", name: "Publishing", who: "A writer with a finished story.",
    title: "Parakletus Publishing makes it a book.",
    text: "Editing, cover design, ISBN and printing for new authors and academics, handled from Port Harcourt.",
    href: "https://www.parakletuspublishing.com.ng", site: "parakletuspublishing.com.ng", art: <PublishingSheet />,
  },
  {
    id: "ijsds", name: "IJSDS", who: "A researcher back from the field.",
    title: "IJSDS puts it on the record.",
    text: "The International Journal of Social Work and Development Studies. Double-blind peer review, free to read, and a DOI for every article.",
    href: "https://ijsds.org", site: "ijsds.org", art: <IjsdsSheet />,
  },
  {
    id: "gsi", name: "GSI", who: "A young builder with an idea.",
    title: "The GSI Buildathon finds the team.",
    text: "Designers, developers and product people building the Global South Index, a fairer way to index African research. The first finale was in Port Harcourt on 22 August 2026.",
    href: "https://gsi.parakletushub.com", site: "gsi.parakletushub.com", art: <GsiSheet />,
  },
];

// Timeline, in screens of scroll. The opening shot keeps its own times, in desk.tsx.
const FLIGHT = [1.55, 2.4]; // the first and the last sheet leave the heap
const AIR = 0.62; // how long each one is in the air
const FIRST = 3.45; // the camera leaves the tree for the first leaf
const FLY = 0.7;
const HOLD = 0.75;
const LAP = FLY + HOLD;
const LAST = FIRST + STOPS.length * LAP; // the camera comes back out
const DONE = LAST + 0.8;
export const SCREENS = DONE + 0.35 + 1;

const SAYS: { at: [number, number]; night?: boolean; title: string; text: string }[] = [
  { at: [0.8, 1.62], night: true, title: "We stand beside whoever is holding the pen.", text: "Parakletus comes from a Greek word for someone called to your side." },
  { at: [2.7, 3.45], title: "That is our mark.", text: "Two people, side by side, and everything that grows from it." },
];
const SOON = [["teal-left", "ParaLearn Academy", "coming"], ["teal-top", "Ayọ̀lọ̀ Systems", "planned"]] as const;
const LEAVES = [...OTHERS, ...PRODUCTS];
const SPARE = 14; // sheets that simply fly away
/** The order leaves land in: those nearest the two heads last, so nothing settles on a face. */
const TURN = LEAVES.map((l) => { const f = frame(l); return Math.min(...HEADS.map(([x, y]) => Math.hypot(f.x - x, f.y - y))); })
  .map((d, _, all) => all.filter((o) => o > d).length);
const BOX = { x: 84, y: 80, w: 790, h: 894 };

export default function LeafStory() {
  const camera = useRef<SVGGElement>(null);
  const pen = useRef<SVGGElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const leaves = useRef<(SVGGElement | null)[]>([]);
  const papers = useRef<(SVGGElement | null)[]>([]);
  const spares = useRef<(SVGGElement | null)[]>([]);
  const wind = useRef({ p: 0, t: 0, x: -1e4, y: -1e4 });
  const art = useRef<SVGSVGElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const says = useRef<(HTMLDivElement | null)[]>([]);
  const stops = useRef<(HTMLElement | null)[]>([]);
  const index = useRef<HTMLElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLElement | null)[]>([]);
  const geometry = useRef<{ key: string; tree: Shot; out: Shot; close: Shot[] } | null>(null);

  const measure = (W: number, H: number) => {
    const key = `${W}x${H}`;
    if (geometry.current?.key === key) return geometry.current;
    const narrow = W < 820 || W / H < 1.05;
    const top = 84;
    const tree = narrow
      ? fit(BOX, { x: 20, y: top + H * 0.24, w: W - 40, h: H * 0.76 - top - 70 }, W, H)
      : fit(BOX, { x: W * 0.42, y: top, w: W * 0.54, h: H - top - 60 }, W, H);
    const out = narrow
      ? fit(BOX, { x: 40, y: top, w: W - 80, h: H * 0.42 }, W, H)
      : fit(BOX, { x: W * 0.46, y: top + 14, w: W * 0.4, h: H - top - 60 }, W, H);
    geometry.current = { key, tree, out, close: STOPS.map((_, i) => inside(PRODUCTS[i], W, H)) };
    // Labels sit just past each leaf's tip in the closing shot
    if (!narrow) {
      const put = (el: HTMLElement | null, id: string) => {
        const leaf = LEAVES.find((l) => l.id === id)!;
        const x = W / 2 + (leaf.tip[0] - out.x) * out.s, y = H / 2 + (leaf.tip[1] - out.y) * out.s;
        const left = leaf.tip[0] < 440;
        if (el) el.style.transform = `translate(${x + (left ? -14 : 14)}px, ${y}px) translate(${left ? "-100%" : "0"}, -50%)`;
      };
      [...STOPS.map((s) => s.id), ...SOON.map(([id]) => id)].forEach((id, i) => put(tags.current[i], id));
    } else tags.current.forEach((el) => { if (el) el.style.transform = ""; });
    return geometry.current;
  };

  const root = useScene<HTMLElement>((p, el, still) => {
    const svg = art.current!;
    const W = svg.clientWidth || window.innerWidth, H = svg.clientHeight || window.innerHeight;
    const g = measure(W, H);
    svg.dataset.ready = "";

    if (still) {
      camera.current!.setAttribute("transform", lens(g.tree, W, H));
      pen.current!.style.opacity = "";
      LEAVES.forEach((l, i) => { leaves.current[i]!.setAttribute("transform", seat(l)); leaves.current[i]!.style.opacity = ""; });
      desk.current!.dataset.ready = "";
      playDesk(desk.current!, 1.2, desk.current!.clientWidth, desk.current!.clientHeight, g.tree);
      [hero.current, end.current, index.current, ...says.current, ...stops.current].forEach(release);
      svg.style.visibility = "";
      tone(el, null);
      return;
    }

    desk.current!.dataset.ready = "";
    playDesk(desk.current!, p, W, H, g.tree);

    // Camera
    const lap = Math.floor((p - FIRST) / LAP);
    const into = p - FIRST - lap * LAP;
    let shot: Shot;
    if (p < FIRST) shot = g.tree;
    else if (p < LAST) {
      const t = clamp01(into / FLY);
      shot = lap === 0 ? dive(g.tree, g.close[0], t) : hop(g.close[lap - 1], g.close[lap], g.tree.s * 1.25, t);
    } else shot = dive(g.out, g.close[STOPS.length - 1], 1 - span(p, LAST, DONE));
    camera.current!.setAttribute("transform", lens(shot, W, H));

    // The two at the desk have become the two in the mark
    pen.current!.style.opacity = glide(span(p, DESK.leave[1] - 0.16, DESK.leave[1] + 0.04)).toFixed(3);

    // Leaves stir when the page moves or the pointer passes, then hang still
    const now = performance.now(), air = wind.current;
    if (Math.abs(p - air.p) > 0.0004) { air.t = now; air.p = p; }
    const gust = p > 2 && (p < FIRST + 0.2 || p > LAST) ? Math.exp(-(now - air.t) / 900) : 0;
    const mx = (air.x - W / 2) / shot.s + shot.x, my = (air.y - H / 2) / shot.s + shot.y;
    const cx = (x: number) => (x - W / 2) / g.tree.s + g.tree.x, cy = (y: number) => (y - H / 2) / g.tree.s + g.tree.y;
    LEAVES.forEach((l, i) => {
      const n = leaves.current[i]!, sheet = papers.current[i]!, f = frame(l);
      const off = FLIGHT[0] + (TURN[i] / (LEAVES.length - 1)) * (FLIGHT[1] - FLIGHT[0]);
      const u = span(p, off, off + AIR);
      const degrees = (f.angle * 180) / Math.PI;
      if (u >= 1) {
        const push = gust * 13 * Math.exp(-(((f.x - mx) ** 2 + (f.y - my) ** 2) / 26000)) * (f.y > my ? 1 : -1);
        n.setAttribute("transform", `${seat(l)} rotate(${(gust * 3.2 * Math.sin(now / 260 + i * 1.7) + push).toFixed(2)})`);
        n.style.opacity = "1"; sheet.style.opacity = "0";
        return;
      }
      // In the air: off the heap, up and round, over once, and what lands is a leaf
      const [sx, sy] = takeOff(i, off, W, H, g.tree), t = glide(u), turn = 0.58;
      const x = cx(sx) + (f.x - cx(sx)) * t + Math.sin(u * Math.PI * 1.5) * 90 * (1 - u) * (i % 2 ? -1 : 1);
      const y = cy(sy) + (f.y - cy(sy)) * t - Math.sin(u * Math.PI) * 70;
      const angle = (1 - t) * (i % 2 ? -150 : 130) + degrees * t;
      const flat = u < turn ? Math.cos((u / turn) * (Math.PI / 2)) : Math.sin(((u - turn) / (1 - turn)) * (Math.PI / 2));
      const size = 0.75 + 0.25 * t;
      const at = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${size.toFixed(3)} ${(size * Math.max(0.03, flat)).toFixed(3)})`;
      sheet.style.opacity = u > 0 && u < turn ? "1" : "0"; n.style.opacity = u >= turn ? "1" : "0";
      if (u > 0 && u < turn) sheet.setAttribute("transform", at);
      if (u >= turn) n.setAttribute("transform", `${at} translate(${(-f.length / 2).toFixed(1)} 0)`);
    });
    spares.current.forEach((n, i) => {
      const off = FLIGHT[0] - 0.08 + (i / SPARE) * 0.7, u = span(p, off, off + 0.6);
      n!.style.opacity = u > 0 && u < 1 ? "1" : "0";
      if (u <= 0 || u >= 1) return;
      const [sx, sy] = takeOff(i * 3 + 1, off, W, H, g.tree), k = 1 / g.tree.s;
      const x = cx(sx) + Math.sin(u * 5 + i) * 60 * k + (((i * 37) % 11) - 4) * u * W * 0.07 * k, y = cy(sy) - u ** 1.4 * (sy + 90) * k;
      n!.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((i % 2 ? 1 : -1) * u * 260 + i * 30).toFixed(1)}) scale(.8 ${(0.8 * Math.max(0.05, Math.abs(Math.cos(u * 6 + i)))).toFixed(3)})`);
    });
    // Close up, a leaf is one clean colour
    camera.current!.style.setProperty("--vein", String(1 - glide(span(Math.log(shot.s / g.tree.s), 0.5, 1.5))));

    // Words
    const gone = span(p, 0.12, 0.4);
    show(hero.current!, 1 - gone, -gone * 60);
    says.current.forEach((n, i) => {
      const [a, b] = SAYS[i].at;
      const inn = settle((p - a) / 0.22), away = span(p, b - 0.12, b);
      show(n!, inn * (1 - away), (1 - inn) * 30 - away * 20);
    });

    // Inside a leaf nothing of the drawing shows, so stop painting it
    const at = p >= FIRST && p < LAST ? lap : -1;
    const full = at >= 0 && into >= FLY;
    svg.style.visibility = full ? "hidden" : "";
    el.style.setProperty("--bg", full ? PRODUCTS[at].colour : "");
    stops.current.forEach((n, i) => {
      const t = p - FIRST - i * LAP;
      const inn = span(t, FLY * 0.86, FLY + 0.06), away = span(t, LAP, LAP + 0.08);
      show(n!, inn * (1 - away), (1 - settle(inn)) * 36);
      n!.toggleAttribute("inert", inn * (1 - away) < 0.5);
      if (inn > 0 && away < 1) n!.style.setProperty("--t", glide(span(t, FLY + 0.04, FLY + HOLD * 0.62)).toFixed(3));
    });
    const deep = at >= 0 && (into > FLY * 0.8 || (lap > 0 && into < FLY * 0.14)) || (p >= LAST && p < LAST + 0.12);
    tone(el, !underHeader(el) ? null : deep ? "dark" : null, full ? PRODUCTS[at].colour : undefined);
    index.current!.toggleAttribute("data-dark", deep);
    show(index.current!, span(p, FIRST - 0.35, FIRST - 0.15) * (1 - span(p, LAST, LAST + 0.3)), 0);
    index.current!.querySelectorAll("button").forEach((b, i) => {
      if (i === (into > FLY * 0.5 ? at : at - 1) && at >= 0) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    const closing = settle((p - DONE + 0.2) / 0.3);
    show(end.current!, closing, (1 - closing) * 24);
    return gust > 0.04;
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
        <Desk ref={desk} />
        <svg ref={art} className="st-art" aria-hidden="true">
          <g ref={camera}>
            <g ref={pen}>
              <path d={STEM} />
              {HEADS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
            </g>
            {LEAVES.map((l, i) => (
              <g key={l.id} ref={(n) => { leaves.current[i] = n; }} transform={seat(l)}>
                <path d={outline(l)} fill={l.colour} /><path d={veins(l)} className="st-veins" />
              </g>
            ))}
            {LEAVES.map((l, i) => <Sheet key={l.id} n={i} ref={(n) => { papers.current[i] = n; }} />)}
            {Array.from({ length: SPARE }, (_, i) => <Sheet key={i} n={i + 3} ref={(n) => { spares.current[i] = n; }} />)}
          </g>
        </svg>

        <div ref={hero} className="st-hero">
          <h1>Nobody should do this alone.</h1>
          <p>We build software for schools, publish writers and support researchers, from Port Harcourt.</p>
          <div className="ph-actions">
            <button type="button" className="ph-button" onClick={() => goTo(FIRST + FLY + 0.12)}>See what we make</button>
            <Link href="#contact" className="ph-link">Work with us</Link>
          </div>
        </div>

        {SAYS.map((s, i) => (
          <div key={s.title} ref={(n) => { says.current[i] = n; }} className="st-say" data-night={s.night ? "" : undefined}>{!s.night && <Mark />}<h2>{s.title}</h2><p>{s.text}</p></div>
        ))}

        {STOPS.map((s, i) => (
          <article key={s.id} ref={(n) => { stops.current[i] = n; }} className="st-stop" style={{ "--leaf": PRODUCTS[i].colour } as CSSProperties}>
            <div>
              <p className="st-who">{s.who}</p>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="ph-button">Visit {s.site}</a>
            </div>
            {s.art}
          </article>
        ))}

        <nav ref={index} className="st-index" aria-label="Our products">
          {STOPS.map((s, i) => (
            <button key={s.id} type="button" onClick={() => goTo(FIRST + i * LAP + FLY + 0.12)}>
              <svg viewBox="0 0 40 20" aria-hidden="true"><path d="M0 10 C10 -3 30 -3 40 10 C30 23 10 23 0 10Z" fill={PRODUCTS[i].colour} /></svg>
              <span>{s.name}</span>
            </button>
          ))}
        </nav>

        <div ref={end} className="st-end">
          <div><h2>One tree, still growing.</h2><p>Five are out in the world. Two more are on the way.</p>
            <Link href="/subsidiaries" className="ph-link">Everything we make</Link></div>
          <ul>
            {STOPS.map((s, i) => (
              <li key={s.id} ref={(n) => { tags.current[i] = n; }}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a></li>
            ))}
            {SOON.map(([id, name, when], i) => (
              <li key={id} ref={(n) => { tags.current[STOPS.length + i] = n; }}><span lang={i ? "yo" : undefined}>{name}</span> <small>{when}</small></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** A script off the heap: ruled lines, somebody's sums, a red tick. */
const Sheet = ({ n, ref }: { n: number; ref: React.Ref<SVGGElement> }) => (
  <g ref={ref} className="st-sheet" style={{ opacity: 0 }}>
    <path d="M-30 -40L29 -42L31 39L-28 41Z" />
    <path className="st-sums" d={`M-22 -28q6 -5 11 0t10 0t9 0M-22 -16q5 -5 10 0t${10 + (n % 3) * 4} 0M-22 -4q6 -5 12 0t9 0t${6 + (n % 2) * 6} 0M-22 8q5 -5 9 0t10 0`} />
    <path className="st-tick" d="M4 22l6 8l14 -20" />
  </g>
);
