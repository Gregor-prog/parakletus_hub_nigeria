"use client";

import { ScrollField, ease, seed, span } from "../_landing/scroll-field";
import type { Draw } from "../_landing/scroll-field";

const COLS = 8;
const ROWS = 5;
const CLASSES = 5;

/** One orange dot is a teacher. Every pale dot is a student: a class of 40, then five classes. */
const draw: Draw = (ctx, at, { w, h, text }) => {
  const wide = w >= 860;
  // The space the words leave free.
  const area = wide
    ? { x: text.x + text.w, y: 40, w: w - text.x - text.w - 30, h: h - 80 }
    : { x: 16, y: text.y + text.h + 8, w: w - 32, h: h - text.y - text.h - 24 };
  if (area.w < 80 || area.h < 80) return;

  const zoom = ease(span(at, 1.75, 2.3));
  // Far view: five classes, two across, with the teacher in the sixth place.
  const across = area.w > area.h * 1.15 ? 3 : 2;
  const down = Math.ceil((CLASSES + 1) / across);
  const cellW = area.w / across;
  const cellH = area.h / down;
  const farGap = Math.min(cellW / (COLS + 1.4), cellH / (ROWS + 1.4));
  const nearGap = Math.min(area.w / (COLS + 1), area.h / (ROWS + 3.2));
  const gap = nearGap + (farGap - nearGap) * zoom;
  const mix = (a: number, b: number) => a + (b - a) * zoom;

  const place = (k: number) => ({ x: area.x + ((k % across) + 0.5) * cellW, y: area.y + (Math.floor(k / across) + 0.5) * cellH });
  const middle = { x: area.x + area.w / 2, y: area.y + area.h / 2 + nearGap };

  const far0 = place(0);
  const start = ease(span(at, 0.7, 1.1));
  const teacher = {
    x: mix(middle.x, far0.x),
    y: mix(middle.y - nearGap * (ROWS / 2 + 0.9) * start - nearGap * (1 - start), far0.y),
    r: mix(nearGap * (1.05 - 0.55 * start), farGap * 1.15),
  };

  for (let c = 0; c < CLASSES; c++) {
    const to = place(c + 1);
    const cx = c === 0 ? mix(middle.x, to.x) : to.x;
    const cy = c === 0 ? mix(middle.y, to.y) : to.y;
    for (let i = 0; i < COLS * ROWS; i++) {
      const s = seed(c * 97 + i);
      const born = c === 0 ? ease(span(at, 0.8 + s * 0.5, 1.15 + s * 0.5)) : ease(span(at, 1.95 + c * 0.07 + s * 0.35, 2.25 + c * 0.07 + s * 0.35));
      if (!born) continue;
      const x = cx + ((i % COLS) - (COLS - 1) / 2) * gap;
      const y = cy + (Math.floor(i / COLS) - (ROWS - 1) / 2) * gap;
      ctx.globalAlpha = born;
      ctx.fillStyle = "#e4d7f8";
      ctx.beginPath();
      ctx.arc(teacher.x + (x - teacher.x) * born, teacher.y + (y - teacher.y) * born, gap * 0.29, 0, 7);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#f5a04a";
  ctx.beginPath();
  ctx.arc(teacher.x, teacher.y, teacher.r, 0, 7);
  ctx.fill();
};

export function Classes() {
  return (
    <ScrollField
      className="cx-field"
      label="How far one teacher reaches"
      draw={draw}
      captions={[
        <>
          <h2>This is one teacher.</h2>
          <p>Somebody shows them a better way to set a test, or how to check what an AI tool wrote.</p>
        </>,
        <>
          <h2>This is one class.</h2>
          <p>Forty students, the next morning, taught that better way.</p>
        </>,
        <>
          <h2>This is a normal week.</h2>
          <p>Five classes of forty. Two hundred students from one trained teacher, and a new set next year.</p>
        </>,
      ]}
    />
  );
}
