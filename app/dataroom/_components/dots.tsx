"use client";

import { useEffect, useRef } from "react";

type Rgb = [number, number, number];
type Dot = { x: number; y: number; r: number; c: Rgb; drift?: 1; wave?: number };
export type DotStory = {
  students: number;
  teachers: number;
  products: { name: string; live: boolean }[];
  funds: { label: string; pct: number; tag: string }[]; // tag is what stands at the end of the row
};

/** Worked example on the page: ten subjects, three scores in each. */
const SCORES = 30;
const INK: Rgb = [28, 16, 7];
const PALE: Rgb = [241, 250, 245];
const ORANGE: Rgb = [238, 124, 36];
const GREEN: Rgb = [28, 94, 60];
const VIOLET: Rgb = [90, 24, 184];

// One entry per [data-s] scene in page.tsx, in order.
const BG: Rgb[] = [ORANGE, [33, 18, 10], GREEN, [15, 56, 37], [240, 247, 243], VIOLET, ORANGE, GREEN];
const FG = ["#1c1007", "#fff1e0", "#f1faf5", "#f1faf5", "#10231a", "#fff", "#1c1007", "#f1faf5"];
const PRODUCTS = 4; // the scene whose first product grows to fill the screen
const ASK = 6;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: Rgb, b: Rgb, t: number) => `rgb(${a.map((v, j) => Math.round(lerp(v, b[j], t))).join()})`;

/** Splits `total` dots across the funds so they always add up exactly. */
function share(total: number, funds: DotStory["funds"]): number[] {
  let used = 0;
  let pct = 0;
  return funds.map((f) => {
    pct += f.pct;
    const upTo = Math.round((total * pct) / 100);
    const n = upTo - used;
    used = upTo;
    return n;
  });
}

/** Two, then three, then two… per row, so seven products sit 2-3-2. */
function rowsOf(n: number): number[] {
  if (n <= 3) return [n];
  const rows: number[] = [];
  for (let left = n, k = 0; left > 0; k++) {
    const take = Math.min(left, k % 2 ? 3 : 2);
    rows.push(take);
    left -= take;
  }
  return rows;
}

function start(root: HTMLElement, cv: HTMLCanvasElement, story: DotStory): () => void {
  const g = cv.getContext("2d");
  if (!g) return () => {};
  const N = story.students;
  const T = story.teachers;
  const all = N + T;
  const P = story.products;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = <E extends HTMLElement>(q: string) => Array.from(root.querySelectorAll<E>(q));
  const scenes = pick("[data-s]");
  const blocks = pick("main > section");
  const header = pick("header")[0];
  const links = pick<HTMLAnchorElement>("header nav a");
  const solidStart = pick("[data-solid-start]")[0];
  const askScene = scenes[ASK];
  const family = getComputedStyle(root).fontFamily;

  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rnd = Array.from({ length: all }, () => [rand(), rand(), rand(), rand()]);

  let W = 0;
  let H = 0;
  let D = 1;
  let unit = 0;
  let S: Dot[][] = [];
  let labels: Record<number, (a: number) => void> = {};
  let centres: { x: number; y: number }[] = [];
  let scores = { q: 0, at: [] as [number, number][] };
  let tops: number[] = [];

  const text = (s: string, x: number, y: number, size: number, align: CanvasTextAlign, colour: string) => {
    // The display font can't place Yoruba tone marks, so those names use their own.
    g.font = `650 ${size}px ${/[\u0300-\u036f]/.test(s.normalize("NFD")) ? "DRYoruba, " : ""}${family}`;
    g.textAlign = align;
    g.fillStyle = colour;
    g.fillText(s, x, y);
  };

  function build() {
    W = cv.clientWidth;
    H = cv.clientHeight;
    D = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * D;
    cv.height = H * D;
    const m = W <= 900;
    const X = m ? 20 : W * 0.49;
    const Y = m ? H * 0.56 : H * 0.13;
    const w = m ? W - 40 : W * 0.47;
    const h = m ? H * 0.38 : H * 0.76;
    const u = (unit = Math.min(w, h));
    const away = (i: number): Dot => ({ x: W + 80 + rnd[i][0] * 300, y: rnd[i][1] * H, r: 0, c: ORANGE });

    const loose = (i: number): Dot => {
      if (i >= N) return away(i);
      const [a, b, c] = rnd[i];
      return {
        x: m ? W * a : W * (0.47 + 0.54 * a),
        y: m ? H * (0.6 + 0.42 * b) : H * (0.04 + (a < 0.16 ? 0.8 : 0.94) * b),
        r: (m ? W * 0.9 : Math.min(W, H * 1.5)) * (0.004 + 0.0125 * c ** 1.6),
        c: INK,
        drift: 1,
      };
    };

    const cols = 20;
    const rows = Math.ceil(N / cols);

    // Every student as a 5 x 6 block of scores.
    const q = Math.min(w / (cols * 6.1), (m ? h : Math.min(H * 0.84, H - 150)) / (rows * 7.1));
    const bx = X + (w - q * cols * 6.1) / 2;
    const by = m ? Y : (H - q * rows * 7.1) / 2 + 16;
    const block = (i: number) => ({ x: bx + (i % cols) * q * 6.1, y: by + Math.floor(i / cols) * q * 7.1 });
    scores = { q, at: [] };
    for (let i = 0; i < N; i++) {
      const b = block(i);
      for (let k = 0; k < SCORES; k++) scores.at.push([b.x + (k % 5) * q, b.y + Math.floor(k / 5) * q]);
    }
    const scored = (i: number): Dot => (i < N ? { x: block(i).x + q * 2, y: block(i).y + q * 2.5, r: 0, c: [255, 220, 180] } : away(i));

    const gap = Math.min(w / cols, h / rows);
    const gx = X + (w - gap * cols) / 2 + gap / 2;
    const gy = Y + (h - gap * rows) / 2 + gap / 2;
    const seated = (i: number): Dot => (i < N ? { x: gx + (i % cols) * gap, y: gy + Math.floor(i / cols) * gap, r: gap * 0.36, c: PALE, wave: 1 } : away(i));

    const tCols = Math.max(5, Math.ceil(T / 14));
    const tGapX = (gap * 6.5) / tCols;
    const tGapY = Math.min(tGapX * 1.2, (gap * rows) / Math.ceil(T / tCols));
    const joined = (i: number): Dot => {
      if (i < N) {
        const s = seated(i);
        return { x: gx + (s.x - gx) * 0.62 + gap * 7.4, y: s.y, r: gap * 0.2, c: PALE };
      }
      const k = i - N;
      return { x: gx + (k % tCols) * tGapX, y: gy + Math.floor(k / tCols) * tGapY, r: Math.min(tGapX, tGapY) * 0.42, c: ORANGE };
    };

    const layout = rowsOf(P.length);
    const ph = h / layout.length;
    centres = layout.flatMap((n, k) => Array.from({ length: n }, (_, j) => ({ x: X + (w * (j + 0.5)) / n + (n === 2 ? (k ? 1 : -1) * w * 0.03 : 0), y: Y + ph * (k + 0.42) })));
    const pr = Math.min(ph * 0.36, w * 0.13);
    const per = Math.ceil(all / P.length);
    const grouped = (i: number): Dot => {
      const k = i % P.length;
      const n = Math.floor(i / P.length);
      const o = centres[k];
      if (P[k].live) {
        const d = Math.sqrt(n / per) * pr;
        return { x: o.x + Math.cos(n * 2.39996) * d, y: o.y + Math.sin(n * 2.39996) * d, r: (pr * 0.75) / Math.sqrt(per), c: GREEN };
      }
      const t = (n / per) * Math.PI * 2;
      return { x: o.x + Math.cos(t) * pr, y: o.y + Math.sin(t) * pr, r: pr * 0.04, c: GREEN };
    };

    const hidden = (i: number): Dot => ({ x: W * rnd[i][0], y: H * rnd[i][1], r: 0, c: INK });

    const counts = share(N, story.funds);
    const seat = counts.flatMap((n, k) => Array.from({ length: n }, (_, j) => [k, j]));
    const line = m ? 23 : Math.max(34, H * 0.05);
    const space = m ? 9 : H * 0.03;
    const perRow = Math.max(m ? 27 : 23, Math.ceil(N / 13));
    const fundRows = counts.map((n) => Math.ceil(n / perRow));
    const cell = Math.min(w / perRow, ((m ? h : H * 0.8) - counts.length * line - (counts.length - 1) * space) / fundRows.reduce((a, b) => a + b, 0));
    const fy: number[] = [];
    fundRows.reduce((y, n, k) => ((fy[k] = y), y + line + n * cell + space), m ? Y - 8 : H * 0.12);
    const spent = (i: number): Dot => {
      if (i >= N) return away(i);
      const [k, j] = seat[i];
      return { x: X + cell / 2 + (j % perRow) * cell, y: fy[k] + line + cell / 2 + Math.floor(j / perRow) * cell, r: cell * 0.39, c: k % 2 ? [255, 244, 230] : INK };
    };

    const ec = m ? 18 : 25;
    const ez = m ? W / ec : (W * 0.54) / ec;
    const ey = m ? H * 0.76 : 0;
    const er = Math.ceil(all / ec);
    const field = (i: number): Dot => ({ x: (m ? 0 : W * 0.47) + ez * ((i % ec) + 0.5), y: ey + ((H - ey) / er) * (Math.floor(i / ec) + 0.5), r: Math.min(ez, (H - ey) / er) * (i < N ? 0.16 : 0.34), c: i < N ? PALE : ORANGE, wave: 0.4 });

    S = [loose, scored, seated, joined, grouped, hidden, spent, field].map((f) => Array.from({ length: all }, (_, i) => f(i)));
    labels = {
      1: (a) => text("One student", bx - q / 2, by - q * 2.4, m ? 14 : 17, "left", `rgba(255,150,70,${a})`),
      [PRODUCTS]: (a) => P.forEach((p, k) => text(p.name, centres[k].x, centres[k].y + pr + Math.max(20, u * 0.045), m ? 12.5 : Math.max(13, u * 0.028), "center", `rgba(16,35,26,${a})`)),
      [ASK]: (a) =>
        story.funds.forEach((f, k) => {
          const size = m ? 16 : Math.max(20, H * 0.029);
          text(f.label, X, fy[k] + line * 0.68, size, "left", `rgba(28,16,7,${a})`);
          text(f.tag, X + perRow * cell, fy[k] + line * 0.68, size, "right", `rgba(28,16,7,${a})`);
        }),
    };
    tops = scenes.map((s) => s.offsetTop);
  }

  /** A scene holds still, then changes while the next one scrolls up. */
  function position(): number {
    const vh = innerHeight;
    for (let i = scenes.length - 1; i > 0; i--) if (scrollY >= tops[i] - vh) return i - 1 + clamp((scrollY - tops[i] + vh) / vh);
    return 0;
  }

  const mouse = { x: -999, y: -999 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  };

  let raf = 0;
  function draw(t: number) {
    raf = requestAnimationFrame(draw);
    if (!g || !S.length) return;
    const p = position();
    const i = Math.min(Math.floor(p), S.length - 2);
    const k = p - i;
    const zoom = i === PRODUCTS;
    const colour = mix(BG[i], BG[i + 1], zoom ? 0 : i + 1 === ASK ? (k > 0 ? 1 : 0) : ease(clamp((k - 0.25) / 0.5)));

    const here = blocks.findLast((b) => b.offsetTop <= scrollY + 61) ?? blocks[0];
    const next = i + 1 === ASK ? k > 0 : zoom ? k > 0.93 : k > 0.5;
    const split = W <= 900 ? Array.from(here.children).findLast((c): c is HTMLElement => c instanceof HTMLElement && !!c.dataset.b && c.getBoundingClientRect().top <= 30) : undefined;
    header.style.setProperty("--hb", split?.dataset.b ?? here.dataset.b ?? (zoom && next ? mix(VIOLET, VIOLET, 0) : colour));
    header.style.setProperty("--hf", here.dataset.f ?? FG[next ? i + 1 : i]);
    for (const a of links) a.classList.toggle("at", a.hash === `#${here.id}`);

    // Nothing to draw while solid sections cover the screen.
    if (solidStart && scrollY >= solidStart.offsetTop && scrollY + innerHeight <= askScene.offsetTop) return;

    g.setTransform(D, 0, 0, D, 0, 0);
    g.fillStyle = colour;
    g.fillRect(0, 0, W, H);
    const move = clamp((k - 0.08) / 0.84);
    const A = S[i];
    const B = zoom ? A : S[i + 1];
    for (let n = 0; n < all; n++) {
      const a = A[n];
      const b = B[n];
      const e = ease(clamp(move * 1.5 - rnd[n][3] * 0.5));
      let x = lerp(a.x, b.x, e);
      let y = lerp(a.y, b.y, e);
      let r = lerp(a.r, b.r, e);
      if (!still) {
        if (a.drift) {
          x += Math.sin(t / 1900 + rnd[n][2] * 9) * 14 * (1 - e);
          y += Math.cos(t / 2300 + rnd[n][0] * 9) * 14 * (1 - e);
        }
        const wave = lerp(a.wave ?? 0, b.wave ?? 0, e);
        if (wave) r *= 1 - 0.32 * wave * Math.max(0, Math.sin(t / 900 - (x + y) / 170)) ** 4;
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 130 && d > 0) {
          const push = (1 - d / 130) ** 2 * 46;
          x += (dx / d) * push;
          y += (dy / d) * push;
        }
      }
      if (r < 0.15) continue;
      g.fillStyle = mix(a.c, b.c, e);
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }

    const burst = i === 0 ? clamp((move - 0.3) / 0.7) : i === 1 ? 1 - clamp(move / 0.7) : 0;
    if (burst > 0) {
      const size = Math.max(1, scores.q * 0.66);
      const from = i === 0 ? S[0] : S[2];
      for (let n = 0; n < N; n++) {
        const e = ease(clamp(burst * 1.4 - rnd[n][3] * 0.4));
        if (e <= 0) continue;
        g.fillStyle = n ? `rgba(255,226,196,${0.25 + 0.6 * e})` : "rgb(255,140,50)";
        for (let c = 0; c < SCORES; c++) {
          const [sx, sy] = scores.at[n * SCORES + c];
          g.fillRect(lerp(from[n].x, sx, e) - size / 2, lerp(from[n].y, sy, e) - size / 2, size, size);
        }
      }
    }

    if (zoom && k > 0.1) {
      const e = ease(clamp((k - 0.1) / 0.85));
      g.fillStyle = mix(VIOLET, VIOLET, 0);
      g.beginPath();
      g.arc(lerp(centres[0].x, W / 2, e), lerp(centres[0].y, H / 2, e), lerp(unit * 0.02, Math.hypot(W, H) * 0.52, e), 0, 7);
      g.fill();
    }

    const out = 1 - clamp(k / 0.2);
    const into = clamp((k - 0.82) / 0.18);
    if (out > 0) labels[i]?.(out);
    if (into > 0) labels[i + 1]?.(into);
  }

  const seen = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        seen.unobserve(e.target);
      }),
    { threshold: 0.18 },
  );
  pick("[data-reveal]").forEach((e) => seen.observe(e));
  root.classList.add("ready");

  let alive = true;
  const rebuild = () => {
    if (alive) build();
  };
  build();
  const resized = new ResizeObserver(rebuild);
  resized.observe(root);
  Promise.all([document.fonts.load("650 16px DRYoruba", "Ayọ̀"), document.fonts.ready]).then(rebuild, rebuild);
  addEventListener("resize", rebuild);
  addEventListener("pointermove", onMove);
  raf = requestAnimationFrame(draw);
  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    seen.disconnect();
    resized.disconnect();
    removeEventListener("resize", rebuild);
    removeEventListener("pointermove", onMove);
  };
}

/** The students, drawn once behind the page and rearranged as it scrolls. */
export function Dots({ story }: { story: DotStory }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(story);
  useEffect(() => {
    const cv = ref.current;
    const root = cv?.closest<HTMLElement>(".dr");
    if (cv && root) return start(root, cv, JSON.parse(key) as DotStory);
  }, [key]);
  return <canvas ref={ref} aria-hidden="true" />;
}
