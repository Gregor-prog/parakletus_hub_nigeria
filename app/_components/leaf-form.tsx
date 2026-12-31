"use client";

import { useState } from "react";
import Figure from "./figure";

const ROLES = ["a school", "a teacher", "a writer", "a researcher", "a partner or investor"];

/** The contact form, beside a question mark made of the tree's leaves. It opens WhatsApp or an email with the words filled in. */
export default function LeafForm() {
  const [role, setRole] = useState(ROLES[0]);
  const [need, setNeed] = useState("");
  const message = `Hello Parakletus Hub, I am ${role}.${need.trim() ? ` ${need.trim()}` : ""}`;
  return (
    <section id="contact" className="lf">
      <form onSubmit={(e) => e.preventDefault()}>
        <h2>What are you doing alone?</h2>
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
      <Figure id="question" />
    </section>
  );
}
