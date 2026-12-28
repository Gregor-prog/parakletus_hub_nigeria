"use client";

import { useRef } from "react";
import { clamp01, glide, release, show, tone, underHeader, useScene } from "./scene";
import { NIB, STEM } from "./tree";

const LETTER = [
  "Dear reader,",
  "We started in Port Harcourt in 2021. Around us, teachers were adding up report cards by hand at midnight, and writers were keeping finished books in drawers.",
  "So we make the thing that sits beside them: software for schools, and a publishing house for writers.",
  "Two schools and 300 students use ParaLearn today. We are three people, and we are just getting started.",
];
const WORDS = LETTER.map((line) => line.split(" "));
const COUNT = WORDS.flat().length;
/** Words on the paper before anybody scrolls: enough on a phone for the pen to clear the heading. */
const ahead = (width: number) => (width < 820 ? 24 : 13);
const WRITE = 1.5; // screens of scroll to write the rest

/** The company's letter. The pen writes it as the visitor scrolls. */
export default function Letter() {
  const paper = useRef<HTMLDivElement>(null);
  const pen = useRef<SVGSVGElement>(null);
  const sign = useRef<HTMLParagraphElement>(null);
  const began = useRef(0);
  const last = useRef(-1);

  const root = useScene<HTMLElement>((p, el, still) => {
    const words = paper.current!.querySelectorAll<HTMLElement>("[data-w]");
    const writing = p < WRITE;
    tone(el, still || !underHeader(el) ? null : writing ? "open" : "bare", writing ? undefined : "#fffdf6");
    if (still) {
      words.forEach((w) => { w.style.clipPath = ""; });
      release(sign.current);
      pen.current!.style.display = "none";
      last.current = -1;
      return;
    }
    pen.current!.style.display = "";
    const now = performance.now();
    began.current ||= now;
    const opening = clamp01((now - began.current - 200) / 2600);
    const first = ahead(el.clientWidth);
    const at = first * opening + (COUNT - first) * clamp01(p / WRITE);
    const upTo = Math.floor(at);
    words.forEach((w, i) => {
      const seen = clamp01(at - i);
      const clip = seen >= 1 ? "" : `inset(-30% ${((1 - seen) * 100).toFixed(1)}% -30% 0)`;
      if (w.style.clipPath !== clip) w.style.clipPath = clip;
    });
    const word = words[Math.min(upTo, COUNT - 1)];
    const part = at >= COUNT ? 1 : at - upTo;
    const done = clamp01((p - WRITE) / 0.18);
    const away = glide((p - WRITE) / 0.3) * (el.clientWidth - word.offsetLeft); // finished, so off the paper
    const x = word.offsetLeft + word.offsetWidth * part + away;
    const y = word.offsetTop + word.offsetHeight * 0.66 + Math.sin(part * 14) * 3 * (part % 1 ? 1 : 0);
    pen.current!.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    show(sign.current!, done, (1 - done) * 16);
    return opening < 1;
  });

  let n = 0;
  return (
    <section ref={root} className="lt">
      <div className="lt-view">
        <div className="lt-in">
          <h1>A letter from Port Harcourt</h1>
          <div ref={paper} className="lt-paper">
            {WORDS.map((line, i) => (
              <p key={i}>{line.map((w) => <span key={n} data-w={n++}>{w} </span>)}</p>
            ))}
            <svg ref={pen} className="lt-pen" viewBox="0 0 130 440" aria-hidden="true">
              <g transform={`translate(0 440) scale(1) rotate(27) translate(${-NIB.x} ${-NIB.y})`}><path d={STEM} /></g>
            </svg>
            <p ref={sign} className="lt-sign">Evander, Emmanuel and Ifunanya</p>
          </div>
        </div>
      </div>
    </section>
  );
}
