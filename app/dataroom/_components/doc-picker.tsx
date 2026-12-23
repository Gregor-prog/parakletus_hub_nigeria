"use client";

import { useState } from "react";
import type { PaperView } from "@/lib/dataroom/papers";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
/** 2026 stays 2026; 2026-12 becomes December 2026; a full date is written out. */
const day = (s: string) => (s.length === 4 ? s : (s.length === 7 ? MONTH : DAY).format(new Date(s)));

function about(d: PaperView): string {
  return [d.issuer, d.date && day(d.date), d.expires && `valid to ${day(d.expires)}`, d.note, d.preparing && "being prepared", d.locked && "ready, opens when we agree to share it"].filter(Boolean).join(", ");
}

type Fact = { label: string; value?: string };

/** Open what is ready. Tick the rest, and get one email that asks for all of it. Nothing is sent from here. */
export function DocPicker({ folders, facts, email }: { folders: { folder: string; items: PaperView[] }[]; facts: Fact[]; email: string }) {
  const [picked, setPicked] = useState<string[]>([]);
  const n = picked.length;
  const all = folders.flatMap((f) => f.items);
  const ready = all.filter((d) => d.open).length;
  const href = `mailto:${email}?subject=${encodeURIComponent("Parakletus documents")}&body=${encodeURIComponent(`Please send me:\n\n${picked.join("\n")}\n`)}`;

  const row = (title: string, note: string) => (
    <label key={title}>
      <input type="checkbox" checked={picked.includes(title)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, title] : p.filter((x) => x !== title)))} />
      <span>
        {title}
        {note && <em>{note}</em>}
      </span>
    </label>
  );

  return (
    <>
      <aside>
        <h2>The documents</h2>
        <p className="big">
          {ready > 0 && `${ready} ${ready === 1 ? "opens" : "open"} right here. `}
          {ready < all.length && `Tick ${ready > 0 ? "any other" : "what"} you want to read, and we will put it in one email for you to send.`}
        </p>
        {(ready < all.length || facts.some((f) => !f.value)) && (
          <a className="ask" href={n ? href : undefined} aria-disabled={!n}>
            {n ? `Ask for ${n} item${n > 1 ? "s" : ""}` : "Tick a document first"}
          </a>
        )}
      </aside>
      <div>
        {facts.some((f) => f.value) && (
          <dl className="reg">
            {facts.map((f) => f.value && (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <form className="fold" onSubmit={(e) => e.preventDefault()}>
          {folders.map((f) => (
            <fieldset key={f.folder}>
              <legend>{f.folder}</legend>
              {f.items.map((d) =>
                d.open ? (
                  <a key={d.title} className="open" href={d.open} target="_blank" rel="noopener noreferrer">
                    <span>
                      <b>{d.title}</b>
                      {about(d) && <em>{about(d)}</em>}
                    </span>
                    <i>Open</i>
                  </a>
                ) : (
                  row(d.title, about(d))
                ),
              )}
            </fieldset>
          ))}
          {facts.some((f) => !f.value) && (
            <fieldset>
              <legend>Registration numbers</legend>
              {facts.filter((f) => !f.value).map((f) => row(f.label, "shared when we agree to"))}
            </fieldset>
          )}
        </form>
      </div>
    </>
  );
}
