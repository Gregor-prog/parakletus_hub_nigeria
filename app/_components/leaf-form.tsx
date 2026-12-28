"use client";

import { useRef, useState } from "react";
import { clamp01, dive, glide, lens, release, show, tone, underHeader, useScene, type Shot } from "./scene";
import { inside, outline, type Leaf } from "./tree";

const BLANK: Leaf = { id: "blank", stem: [0, 0], tip: [250, 0], left: 58, right: 58, notch: 0, colour: "#ffbf2f" };
const TRAVEL = 1;
const ROLES = ["a school", "a teacher", "a writer", "a researcher", "a partner or investor"];

/** One leaf with nothing on it. Scrolling falls into it, and it becomes the contact form. */
export default function LeafForm() {
  const art = useRef<SVGSVGElement>(null);
  const camera = useRef<SVGGElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const line = useRef<HTMLHeadingElement>(null);
  const [role, setRole] = useState(ROLES[0]);
  const [need, setNeed] = useState("");

  const root = useScene<HTMLDivElement>((p, el, still) => {
    if (still) {
      [form.current, line.current].forEach(release);
      el.style.setProperty("--bg", "");
      tone(el, null);
      return;
    }
    const W = art.current!.clientWidth, H = art.current!.clientHeight;
    const close = inside(BLANK, W, H);
    const s = Math.min(W * 0.62, H * 0.9) / 250;
    const wide: Shot = { s, r: W > H ? -14 : -38, x: 125, y: (-H * 0.1) / s };
    const t = p / TRAVEL;
    camera.current!.setAttribute("transform", lens(dive(wide, close, t), W, H));
    const full = t >= 1;
    art.current!.style.visibility = full ? "hidden" : "";
    el.style.setProperty("--bg", full ? BLANK.colour : "");
    show(line.current!, 1 - clamp01((t - 0.1) / 0.3), -t * 80);
    const inn = clamp01((t - 0.8) / 0.18);
    show(form.current!, inn, (1 - glide(inn)) * 40);
    form.current!.toggleAttribute("inert", inn < 0.5);
    tone(el, full && underHeader(el) ? "bare" : null, BLANK.colour);
  });

  const message = `Hello Parakletus Hub, I am ${role}.${need.trim() ? ` ${need.trim()}` : ""}`;
  return (
    <div ref={root} className="lf">
      <div className="lf-view">
        <svg ref={art} className="lf-art" aria-hidden="true"><g ref={camera}><path d={outline(BLANK)} fill={BLANK.colour} /></g></svg>
        <h2 ref={line} className="lf-line">This leaf is still blank.</h2>
        <form ref={form} className="lf-form" onSubmit={(e) => e.preventDefault()}>
          <h2>What are you writing?</h2>
          <fieldset>
            <legend>I am</legend>
            {ROLES.map((r) => (
              <label key={r}><input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} /><span>{r}</span></label>
            ))}
          </fieldset>
          <label className="lf-need">
            <span>and I need help with</span>
            <textarea rows={2} maxLength={600} value={need} onChange={(e) => setNeed(e.target.value)} placeholder="Tell us in a line or two" />
          </label>
          <div className="ph-actions">
            <a className="ph-button" href={`https://wa.me/2348148876125?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
            <a className="ph-link" href={`mailto:parakletus70@gmail.com?subject=${encodeURIComponent("Working with Parakletus Hub")}&body=${encodeURIComponent(message)}`}>Send by email</a>
          </div>
        </form>
      </div>
      <span id="contact" className="lf-anchor" />
    </div>
  );
}
