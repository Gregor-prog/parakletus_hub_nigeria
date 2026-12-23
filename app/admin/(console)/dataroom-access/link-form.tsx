"use client";

import { useActionState, useState } from "react";
import { createInviteLink, type CreateLinkState } from "./actions";

const WHEN = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Africa/Lagos",
});

const DURATIONS = [
  { h: 2, label: "2 hours" },
  { h: 24, label: "24 hours" },
  { h: 72, label: "3 days" },
  { h: 168, label: "7 days" },
];

export function LinkForm({ disabled, approved }: { disabled: boolean; approved: boolean }) {
  const [state, action, pending] = useActionState<CreateLinkState, FormData>(createInviteLink, undefined);
  const [copied, setCopied] = useState(false);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the link is selectable below */
    }
  };

  return (
    <div className="nxa">
      <form action={action} className="form nxa__form">
        <label className="field">
          <span className="field__label">Name</span>
          <input className="field__input" name="name" required={approved} maxLength={80} placeholder="e.g. Amara Obi" autoComplete="off" disabled={disabled} />
        </label>
        <label className="field">
          <span className="field__label">Organisation</span>
          <input className="field__input" name="org" maxLength={80} placeholder="e.g. Acme Ventures" autoComplete="off" disabled={disabled} />
        </label>
        <fieldset className="nxa__durations" disabled={disabled}>
          <legend className="field__label">Link works for</legend>
          {DURATIONS.map((d) => (
            <label key={d.h} className="nxa__chip">
              <input type="radio" name="hours" value={d.h} defaultChecked={d.h === 24} />
              <span>{d.label}</span>
            </label>
          ))}
        </fieldset>
        <label className="nxa__papers">
          <input type="checkbox" name="papers" value="1" disabled={disabled} />
          <span>
            Can open company papers
            <span className="muted">Opens everything marked locked below. Leave this off for a first meeting.</span>
          </span>
        </label>
        {state && !state.ok && (
          <p className="form__error" role="alert">
            {state.error}
          </p>
        )}
        {/* First in the form so pressing Enter picks the button that works. */}
        {approved && (
          <button type="submit" className="adm-btn adm-btn--primary" disabled={disabled || pending}>
            {pending ? "Creating…" : "Create private link"}
          </button>
        )}
        <button type="submit" name="kind" value="test" formNoValidate className="adm-btn adm-btn--ghost" disabled={disabled || pending}>
          {pending ? "Creating…" : "Create a test link for me"}
        </button>
        <p className="muted">A test link lasts 24 hours at most and says &ldquo;test copy&rdquo; on the page. Don&rsquo;t send it to investors.</p>
      </form>

      {state?.ok && (
        <div className="nxa__result" role="status">
          <p className="nxa__result-title">
            Link for {state.name}
            {state.org ? ` · ${state.org}` : ""}
          </p>
          <p className="muted">
            Works until <b>{WHEN.format(new Date(state.exp * 1000))} WAT</b>. Link ID <code>{state.id}</code> (keep it to revoke this link early). {state.papers ? "It opens locked company papers." : "Locked company papers stay closed."}
          </p>
          <div className="nxa__link">
            <input className="field__input mono" readOnly value={state.link} onFocus={(e) => e.currentTarget.select()} aria-label="Private link" />
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => copy(state.link)}>
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="muted nxa__hint">
            This is shown once and isn&rsquo;t stored. Send it directly to {state.name.split(" ")[0]}; anyone holding it can open the briefing until it expires.
          </p>
        </div>
      )}
    </div>
  );
}
