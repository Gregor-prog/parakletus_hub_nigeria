"use client";

import { useState } from "react";
import type { DocFolder } from "@/lib/dataroom/snapshot";

/** Tick documents, get one email that asks for all of them. Nothing is sent from here. */
export function DocPicker({ folders, email }: { folders: DocFolder[]; email: string }) {
  const [picked, setPicked] = useState<string[]>([]);
  const n = picked.length;
  const href = `mailto:${email}?subject=${encodeURIComponent("Parakletus documents")}&body=${encodeURIComponent(`Please send me:\n\n${picked.join("\n")}\n`)}`;
  return (
    <>
      <aside>
        <h2>The documents</h2>
        <p className="big">Tick what you want to read. We will put it in one email for you to send.</p>
        <a className="ask" href={n ? href : undefined} aria-disabled={!n}>
          {n ? `Ask for ${n} document${n > 1 ? "s" : ""}` : "Tick a document first"}
        </a>
      </aside>
      <form className="fold" onSubmit={(e) => e.preventDefault()}>
        {folders.map((f) => (
          <fieldset key={f.folder}>
            <legend>{f.folder}</legend>
            {f.items.map((d) =>
              d.url && d.status === "available" ? (
                <a key={d.title} className="open" href={d.url} target="_blank" rel="noopener noreferrer">
                  Open {d.title}
                </a>
              ) : (
                <label key={d.title}>
                  <input
                    type="checkbox"
                    checked={picked.includes(d.title)}
                    onChange={(e) => setPicked((p) => (e.target.checked ? [...p, d.title] : p.filter((x) => x !== d.title)))}
                  />
                  <span>
                    {d.title}
                    {(d.note || d.status === "preparing") && <em>{d.note ?? "Being prepared"}</em>}
                  </span>
                </label>
              ),
            )}
          </fieldset>
        ))}
      </form>
    </>
  );
}
