"use client";

import { useEffect, useId, useState, useTransition } from "react";
import type { Catalogue, Facilitator, Programme, Registration, Session, Site, SiteKey, Standing } from "@/lib/programmes/model";
import { REGISTRATION, feeText } from "@/lib/programmes/model";
import { saveProgrammes } from "./actions";

const SITES: { key: SiteKey; name: string }[] = [
  { key: "trca", name: "The Research Collective Africa" },
  { key: "ttc", name: "TTC in EdTech" },
];

const newId = () => `new-${Math.random().toString(36).slice(2, 8)}`;
const BLANK = {
  programme: (): Programme => ({ id: newId(), name: "", length: "", who: "", points: [], planned: [], fee: { amount: null, text: "", from: false, per: "", standing: "proposed" }, dates: { text: "Dates to be announced", standing: "proposed" }, registration: "interest", shown: false }),
  session: (): Session => ({ id: newId(), title: "", when: "", standing: "proposed", shown: false }),
  facilitator: (): Facilitator => ({ id: newId(), name: "", role: "", bio: "", approved: false }),
};

export function Editor({ start, version: from, canSave }: { start: Catalogue; version: string; canSave: boolean }) {
  const [catalogue, setCatalogue] = useState(start);
  const [version, setVersion] = useState(from);
  const [on, setOn] = useState<SiteKey>("trca");
  const [dirty, setDirty] = useState(false);
  const [said, setSaid] = useState<{ bad: boolean; text: string } | null>(null);
  const [busy, go] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const site = catalogue[on];
  const change = (next: Partial<Site>) => {
    setCatalogue({ ...catalogue, [on]: { ...site, ...next } });
    setDirty(true);
    setSaid(null);
  };
  const row = <K extends keyof Site>(kind: K, i: number, next: Partial<Site[K][number]>) => change({ [kind]: site[kind].map((x, j) => (j === i ? { ...x, ...next } : x)) } as Partial<Site>);
  const drop = (kind: keyof Site, i: number) => change({ [kind]: (site[kind] as unknown[]).filter((_, j) => j !== i) } as Partial<Site>);

  const submit = () =>
    go(async () => {
      const out = await saveProgrammes(catalogue, version).catch(() => ({ ok: false as const, error: "The console didn't answer. Nothing was saved; what you typed is still here." }));
      if (out.ok) {
        setVersion(out.version);
        setDirty(false);
        setSaid({ bad: false, text: "Saved. The public pages will show it in a moment." });
      } else setSaid({ bad: true, text: out.error });
    });

  return (
    <div className="pe">
      <div className="pe-tabs" role="group" aria-label="Site">
        {SITES.map((s) => (
          <button key={s.key} type="button" className="adm-btn adm-btn--ghost" aria-pressed={on === s.key} onClick={() => setOn(s.key)}>
            {s.name}
          </button>
        ))}
      </div>

      <section key={`${on}-p`}>
        <h2>Programmes</h2>
        {site.programmes.map((p, i) => (
          <details key={p.id} open={!p.name}>
            <summary>
              <b>{p.name || "New programme"}</b>
              <span>
                {feeText(p.fee)}, {p.fee.standing}
              </span>
              <span>{p.shown ? REGISTRATION[p.registration] : "Hidden"}</span>
            </summary>
            <div className="pe-form">
              <Text label="Name" value={p.name} set={(name) => row("programmes", i, { name })} />
              <Text label="Length" value={p.length} set={(length) => row("programmes", i, { length })} />
              <Text label="Who it's for" value={p.who} wide set={(who) => row("programmes", i, { who })} />
              <Lines label="What they get, one per line" value={p.points} set={(points) => row("programmes", i, { points })} />
              <Lines label="Planned, not promised (PenPal access goes here), one per line" value={p.planned} set={(planned) => row("programmes", i, { planned })} />
              <Naira value={p.fee.amount} set={(amount) => row("programmes", i, { fee: { ...p.fee, amount } })} />
              <Text label="Words after the fee" hint="per department" value={p.fee.per} set={(per) => row("programmes", i, { fee: { ...p.fee, per } })} />
              <Text label="Words instead of a fee" hint="Used when the fee is 0 or empty" value={p.fee.text} set={(text) => row("programmes", i, { fee: { ...p.fee, text } })} />
              <Stand label="Fee is" value={p.fee.standing} set={(standing) => row("programmes", i, { fee: { ...p.fee, standing } })} />
              <Text label="Dates" value={p.dates.text} set={(text) => row("programmes", i, { dates: { ...p.dates, text } })} />
              <Stand label="Dates are" value={p.dates.standing} set={(standing) => row("programmes", i, { dates: { ...p.dates, standing } })} />
              <Pick label="Registration" value={p.registration} options={REGISTRATION} set={(registration) => row("programmes", i, { registration: registration as Registration })} />
              <div className="pe-ticks">
                <Tick label={`Show "from" before the fee`} value={p.fee.from} set={(on) => row("programmes", i, { fee: { ...p.fee, from: on } })} />
                <Tick label="Show on the site" value={p.shown} set={(shown) => row("programmes", i, { shown })} />
              </div>
              <Remove what={p.name || "this programme"} go={() => drop("programmes", i)} />
            </div>
          </details>
        ))}
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => change({ programmes: [...site.programmes, BLANK.programme()] })}>
          Add a programme
        </button>
      </section>

      {on === "trca" && (
        <section>
          <h2>Webinars</h2>
          <p className="muted">The first one shown is the one on the front page.</p>
          {site.sessions.map((s, i) => (
            <details key={s.id} open={!s.title}>
              <summary>
                <b>{s.title || "New webinar"}</b>
                <span>
                  {s.when}, {s.standing}
                </span>
                <span>{s.shown ? "On the site" : "Hidden"}</span>
              </summary>
              <div className="pe-form">
                <Text label="Title" value={s.title} wide set={(title) => row("sessions", i, { title })} />
                <Text label="When" value={s.when} set={(when) => row("sessions", i, { when })} />
                <Stand label="Theme and date are" value={s.standing} set={(standing) => row("sessions", i, { standing })} />
                <div className="pe-ticks">
                  <Tick label="Show on the site" value={s.shown} set={(shown) => row("sessions", i, { shown })} />
                </div>
                <Remove what={s.title || "this webinar"} go={() => drop("sessions", i)} />
              </div>
            </details>
          ))}
          <button type="button" className="adm-btn adm-btn--ghost" onClick={() => change({ sessions: [...site.sessions, BLANK.session()] })}>
            Add a webinar
          </button>
        </section>
      )}

      <section key={`${on}-f`}>
        <h2>Facilitators</h2>
        <p className="muted">A name appears on the site only after you tick that they agreed to be named.</p>
        {site.facilitators.map((f, i) => (
          <details key={f.id} open={!f.name}>
            <summary>
              <b>{f.name || "New facilitator"}</b>
              <span>{f.role}</span>
              <span>{f.approved ? "On the site" : "Not public"}</span>
            </summary>
            <div className="pe-form">
              <Text label="Name" value={f.name} set={(name) => row("facilitators", i, { name })} />
              <Text label="Role" value={f.role} set={(role) => row("facilitators", i, { role })} />
              <Text label="A few words about them" value={f.bio} wide max={600} set={(bio) => row("facilitators", i, { bio })} />
              <div className="pe-ticks">
                <Tick label="They agreed in writing to be named here" value={f.approved} set={(approved) => row("facilitators", i, { approved })} />
              </div>
              <Remove what={f.name || "this facilitator"} go={() => drop("facilitators", i)} />
            </div>
          </details>
        ))}
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => change({ facilitators: [...site.facilitators, BLANK.facilitator()] })}>
          Add a facilitator
        </button>
      </section>

      <div className="pe-save">
        <button type="button" className="adm-btn adm-btn--primary" disabled={busy || !canSave || !dirty} onClick={submit}>
          {busy ? "Saving…" : "Save and publish"}
        </button>
        <p role="status" className={said?.bad ? "danger" : "muted"}>
          {said?.text ?? (dirty ? "You have changes that aren't saved." : "")}
        </p>
      </div>
    </div>
  );
}

function Text({ label, hint, value, set, wide, max = 120 }: { label: string; hint?: string; value: string; set: (v: string) => void; wide?: boolean; max?: number }) {
  const id = useId();
  return (
    <div className={`field${wide ? " pe-wide" : ""}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="field__input" value={value} placeholder={hint} maxLength={max} onChange={(e) => set(e.target.value)} />
    </div>
  );
}

function Lines({ label, value, set }: { label: string; value: string[]; set: (v: string[]) => void }) {
  const id = useId();
  return (
    <div className="field pe-wide">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <textarea id={id} className="field__input" rows={Math.max(2, value.length + 1)} value={value.join("\n")} onChange={(e) => set(e.target.value.split("\n"))} />
    </div>
  );
}

function Naira({ value, set }: { value: number | null; set: (v: number | null) => void }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        Fee in naira
      </label>
      <input id={id} className="field__input" inputMode="numeric" value={value === null ? "" : value.toLocaleString("en-NG")} onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
        set(digits ? Number(digits) : null);
      }} />
    </div>
  );
}

function Pick({ label, value, options, set }: { label: string; value: string; options: Record<string, string>; set: (v: string) => void }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="field__input" value={value} onChange={(e) => set(e.target.value)}>
        {Object.entries(options).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}

const Stand = ({ label, value, set }: { label: string; value: Standing; set: (v: Standing) => void }) => (
  <Pick label={label} value={value} options={{ proposed: "Proposed, not final", confirmed: "Approved" }} set={(v) => set(v as Standing)} />
);

const Tick = ({ label, value, set }: { label: string; value: boolean; set: (v: boolean) => void }) => (
  <label>
    <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} />
    {label}
  </label>
);

/** Two presses, so nothing goes by accident. It is only gone for good once the page is saved. */
function Remove({ what, go }: { what: string; go: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <button type="button" className="pe-remove" onBlur={() => setSure(false)} onClick={() => (sure ? go() : setSure(true))}>
      {sure ? `Press again to remove ${what}` : "Remove"}
    </button>
  );
}
