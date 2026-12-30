"use client";

import { useEffect, useRef } from "react";

/**
 * One research question, corrected in three rounds as the page is scrolled. The question is made up
 * to show the idea; it is not somebody's study.
 */
const ROUNDS = [
  {
    text: <>Phones and students</>,
    note: "Where most of us start: a topic, not a question.",
    who: "On your own",
  },
  {
    text: (
      <>
        <del>Phones and students</del> <ins>Do phones affect how students sleep?</ins>
      </>
    ),
    note: "Now it asks something. Keep going: which phones, which students?",
    who: "After a free webinar",
  },
  {
    text: (
      <>
        Do<ins>es using a</ins> phone<del>s</del> <ins>after 10&nbsp;pm</ins> <del>affect how</del> <ins>change how long SS2</ins> students sleep?
      </>
    ),
    note: "You can measure this. You know who, when and what.",
    who: "After training",
  },
  {
    text: <>Does using a phone after 10&nbsp;pm change how long SS2 students sleep?</>,
    note: "Good. Pilot it with ten students and a two-week sleep diary before you print anything.",
    who: "With a mentor",
  },
];

export function Question() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = [...el.querySelectorAll<HTMLElement>(".tq-round")];
    let frame = 0;
    const paint = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const at = Math.min(0.999, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))) * items.length;
      items.forEach((it, i) => it.classList.toggle("is-on", i === Math.floor(at)));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <section className="tq" ref={root} aria-label="How one question gets better" style={{ "--steps": ROUNDS.length } as React.CSSProperties}>
      <div className="tq-stage">
        {ROUNDS.map((r, i) => (
          <div key={r.who} className={`tq-round${i === 0 ? " is-on" : ""}`}>
            <h2>{r.who}</h2>
            <p className="tq-text">{r.text}</p>
            <p className="tq-note">{r.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
