"use client";

import { ScrollField, ease, seed, span } from "../_landing/scroll-field";
import type { Draw } from "../_landing/scroll-field";

/** Every mark is a paper. Most go dark, then the index sweeps round and brings them back. */
const draw: Draw = (ctx, at, { w, h, text }) => {
  const step = w < 700 ? 27 : 38;
  const pw = step * 0.46;
  const ph = pw * 1.36;
  const cols = Math.ceil(w / step);
  const rows = Math.ceil(h / step);
  const ox = (w - cols * step) / 2 + step / 2;
  const oy = (h - rows * step) / 2 + step / 2;
  const cx = w / 2;
  const cy = text.y + text.h / 2;
  const gone = span(at, 0.75, 1.5);
  const back = span(at, 1.95, 2.8);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = ox + c * step;
      const y = oy + r * step;
      // Leave the words a clear space.
      if (x > text.x + 2 && x < text.x + text.w - 2 && y > text.y - 6 && y < text.y + text.h + 6) continue;
      const i = r * cols + c;
      const lucky = seed(i + 9) < 0.07;
      const dark = lucky ? 0 : ease(span(gone, seed(i) * 0.7, seed(i) * 0.7 + 0.3));
      const turn = ((Math.atan2(y - cy, x - cx) / (Math.PI * 2) + 1.25) % 1) * 0.94;
      const found = ease(span(back, turn, turn + 0.06));
      ctx.globalAlpha = Math.max((0.42 + seed(i + 3) * 0.4) * (1 - dark * 0.86), found * 0.95);
      ctx.fillStyle = found > 0.5 ? "#79b886" : "#d4ded5";
      ctx.fillRect(x - pw / 2, y - ph / 2, pw, ph);
    }
  }
  ctx.globalAlpha = 1;
};

export function Shelf() {
  return (
    <ScrollField
      label="Why an index matters"
      draw={draw}
      captions={[
        <>
          <h2>Every mark here is a paper somebody worked on.</h2>
          <p>Years of fieldwork, data and writing, from universities across Africa and the wider Global South.</p>
        </>,
        <>
          <h2>If it isn&rsquo;t indexed, it may as well not exist.</h2>
          <p>Nobody can cite what they can&rsquo;t find. And when a journal&rsquo;s website goes down, its papers can go with it.</p>
        </>,
        <>
          <h2>GSI is being built to bring them back into view.</h2>
          <p>One open index where this work can be found, linked to the rest of science, and kept.</p>
        </>,
      ]}
    />
  );
}
