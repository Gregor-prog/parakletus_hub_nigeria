"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One search, answered in twelve languages. It plays by itself once through the three words,
 * then rests on the last one. The words are ordinary dictionary words, not papers.
 */
const LANGS = [
  ["yo", "Yorùbá"],
  ["pt", "Português"],
  ["am", "አማርኛ"],
  ["ha", "Hausa"],
  ["bn", "বাংলা"],
  ["sw", "Kiswahili"],
  ["ar", "العربية"],
  ["es", "Español"],
  ["ig", "Igbo"],
  ["hi", "हिन्दी"],
  ["fr", "Français"],
  ["zu", "isiZulu"],
] as const;

const WORDS: Record<string, string[]> = {
  health: ["ìlera", "saúde", "ጤና", "lafiya", "স্বাস্থ্য", "afya", "صحة", "salud", "ahụike", "स्वास्थ्य", "santé", "impilo"],
  water: ["omi", "água", "ውሃ", "ruwa", "পানি", "maji", "ماء", "agua", "mmiri", "पानी", "eau", "amanzi"],
  school: ["ilé-ìwé", "escola", "ትምህርት ቤት", "makaranta", "বিদ্যালয়", "shule", "مدرسة", "escuela", "ụlọ akwụkwọ", "विद्यालय", "école", "isikole"],
};
const TOPICS = Object.keys(WORDS);

/** Eight around the outside, four closer in; percentages of the box. */
const SPOTS = LANGS.map((_, i) => {
  const outer = i < 8;
  const turn = outer ? (i / 8) * 360 + 22.5 : ((i - 8) / 4) * 360 + 45;
  const a = ((turn - 90) * Math.PI) / 180;
  const [rx, ry] = outer ? [40, 43] : [23, 23];
  return { left: 50 + Math.cos(a) * rx, top: 50 + Math.sin(a) * ry, turn };
});

const SWEEP = 2600;
const REST = 1900;

export function Finder() {
  const [topic, setTopic] = useState(0);
  const [touched, setTouched] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (touched || topic >= TOPICS.length - 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (e.isIntersecting) timer = window.setTimeout(() => setTopic((t) => t + 1), SWEEP + REST);
    });
    if (root.current) seen.observe(root.current);
    return () => {
      window.clearTimeout(timer);
      seen.disconnect();
    };
  }, [topic, touched]);

  const words = WORDS[TOPICS[topic]];
  return (
    <figure className="fd" ref={root}>
      <div className="fd-bar" role="group" aria-label="Try a search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        {TOPICS.map((t, i) => (
          <button
            key={t}
            type="button"
            aria-pressed={i === topic}
            onClick={() => {
              setTouched(true);
              setTopic(i);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="fd-field" key={topic}>
        <div className="fd-beam" aria-hidden="true" />
        <div className="fd-hub" aria-hidden="true" />
        <ul>
          {words.map((w, i) => (
            <li key={LANGS[i][0]} style={{ left: `${SPOTS[i].left}%`, top: `${SPOTS[i].top}%`, "--d": `${Math.round((SPOTS[i].turn / 360) * SWEEP)}ms` } as React.CSSProperties}>
              <span lang={LANGS[i][0]} dir={LANGS[i][0] === "ar" ? "rtl" : undefined}>
                {w}
              </span>
              <small lang={LANGS[i][0]}>{LANGS[i][1]}</small>
            </li>
          ))}
        </ul>
      </div>
      <figcaption>One search, every language. An illustration of what we&rsquo;re building.</figcaption>
    </figure>
  );
}
