"use client";

import { track } from "@vercel/analytics";
import { useEffect, useId, useRef, useState } from "react";
import { ALERTS_ON, alertTeam } from "@/lib/leads/alert";
import type { BrandKey } from "@/lib/leads/brands";
import { BRANDS, CONTACT_EMAIL } from "@/lib/leads/brands";
import { selfMailto } from "@/lib/leads/mail";
import type { Errors } from "@/lib/leads/validate";
import { readLead } from "@/lib/leads/validate";

const KIND_EVENT = "lead-kind";
const NAME_EVENT = "lead-name";

/** Carries a name typed further up the page down to the form. */
export const giveName = (name: string) => window.dispatchEvent(new CustomEvent(NAME_EVENT, { detail: name }));
export const giveKind = (kind: string) => window.dispatchEvent(new CustomEvent(KIND_EVENT, { detail: kind }));

/** A link down to the form that also picks who is asking. Without JavaScript it is a plain link. */
export function KindLink({ kind, href, className, children }: { kind: string; href: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={href} className={className} onClick={() => giveKind(kind)}>
      {children}
    </a>
  );
}

/** Which article or post sent them: utm tags first, then the site they came from. */
function cameFrom() {
  const q = new URLSearchParams(window.location.search);
  const tags = ["utm_source", "utm_medium", "utm_campaign"].map((k) => q.get(k)).filter(Boolean);
  if (tags.length) return tags.join(" / ");
  try {
    const host = new URL(document.referrer).host;
    return host === window.location.host ? "" : host;
  } catch {
    return "";
  }
}

export function LeadForm({ brand: key, kind: startKind = "" }: { brand: BrandKey; kind?: string }) {
  const brand = BRANDS[key];
  const id = useId();
  const [kind, setKind] = useState(startKind);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [mailto, setMailto] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ email: string; confirmed: boolean } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLDivElement>(null);

  const kinds = brand.kinds?.options;
  const chosen = kinds?.find((k) => k.value === kind);
  const org = { label: chosen?.orgLabel ?? brand.org.label, required: chosen?.orgRequired ?? brand.org.required };

  useEffect(() => {
    const pick = (e: Event) => {
      const v = (e as CustomEvent<string>).detail;
      if (BRANDS[key].picks?.options.some((o) => o.value === v)) {
        const box = form.current?.querySelector<HTMLInputElement>(`input[name="picks"][value="${v}"]`);
        if (box) box.checked = true;
      } else setKind(v);
    };
    const named = (e: Event) => {
      const box = form.current?.querySelector<HTMLInputElement>('input[name="name"]');
      if (box) box.value = (e as CustomEvent<string>).detail.slice(0, 100);
    };
    window.addEventListener(KIND_EVENT, pick);
    window.addEventListener(NAME_EVENT, named);
    return () => {
      window.removeEventListener(KIND_EVENT, pick);
      window.removeEventListener(NAME_EVENT, named);
    };
  }, [key]);

  useEffect(() => {
    if (!done) return;
    thanks.current?.focus();
    // Which brand and which kind of person, never who.
    if (process.env.NEXT_PUBLIC_ANALYTICS === "1") track("signup", { brand: key, kind: kind || "general" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per signup
  }, [done]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const body = { ...Object.fromEntries(data), picks: data.getAll("picks"), consent: data.get("consent") === "yes", source: cameFrom() };
    const checked = readLead(brand, body);
    setErrors(checked.errors);
    setProblem("");
    setMailto("");
    const first = Object.keys(checked.errors)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; told?: boolean; confirmed?: boolean; error?: string; errors?: Errors };
      if (res.ok && out.ok) {
        // Saved, but Brevo wouldn't email the team, so tell them another way.
        if (out.told === false) void alertTeam(brand, checked.lead, true);
        setDone({ email: checked.lead.email, confirmed: Boolean(out.confirmed) });
      } else if (res.status >= 500 && (await alertTeam(brand, checked.lead, false))) {
        // Not saved, but the team has every answer by email.
        setDone({ email: checked.lead.email, confirmed: false });
      } else if (res.status >= 500) {
        setProblem("We couldn't save that just now. Your answers are ready to send by email instead.");
        setMailto(selfMailto(brand, checked.lead, CONTACT_EMAIL));
      } else {
        setErrors(out.errors ?? {});
        setProblem(out.error ?? "We couldn't save that just now. Please try again in a minute.");
      }
    } catch {
      setProblem("We couldn't reach the server. Check your connection and try again; what you typed is still here.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="lf lf-done" ref={thanks} tabIndex={-1} role="status">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M10 25.5 20 35.5 39 14" pathLength="1" />
        </svg>
        <h3>{brand.done.title}</h3>
        <p>{brand.done.text}</p>
        {done.confirmed && (
          <p>
            We&rsquo;ve sent a confirmation to <strong>{done.email}</strong>. If you can&rsquo;t see it, look in your spam folder.
          </p>
        )}
      </div>
    );
  }

  const field = (name: "name" | "email" | "organisation" | "country" | "languages" | "phone", label: string, extra: React.InputHTMLAttributes<HTMLInputElement> & { needed?: boolean } = {}) => {
    const { needed, ...rest } = extra;
    const error = (errors as Record<string, string | undefined>)[name];
    return (
      <div className="lf-field">
        <label htmlFor={`${id}-${name}`}>
          {label}
          {!needed && <span> (optional)</span>}
        </label>
        <input id={`${id}-${name}`} name={name} type="text" required={needed} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-${name}-e` : undefined} {...rest} />
        {error && (
          <p className="lf-error" id={`${id}-${name}-e`}>
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <form className="lf" ref={form} onSubmit={submit} action="/api/leads" method="post" noValidate aria-label={brand.button}>
      <input type="hidden" name="brand" value={key} />
      <div className="lf-trap" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {brand.kinds && (
        <fieldset aria-describedby={errors.kind ? `${id}-kind-e` : undefined}>
          <legend>{brand.kinds.legend}</legend>
          <div className="lf-choices">
            {kinds?.map((k) => (
              <label key={k.value} className="lf-choice">
                <input type="radio" name="kind" value={k.value} required checked={kind === k.value} onChange={() => setKind(k.value)} />
                <span>{k.label}</span>
              </label>
            ))}
          </div>
          {errors.kind && (
            <p className="lf-error" id={`${id}-kind-e`}>
              {errors.kind}
            </p>
          )}
        </fieldset>
      )}

      {brand.picks?.required && <Picks brand={key} error={errors.picks} />}

      <div className="lf-pair">
        {field("name", "Your name", { needed: true, autoComplete: "name", maxLength: 100 })}
        {field("email", "Email", { needed: true, type: "email", autoComplete: "email", inputMode: "email", maxLength: 254 })}
      </div>
      <div className="lf-pair">
        {field("organisation", org.label, { needed: org.required, autoComplete: "organization", maxLength: 160 })}
        {brand.ask.country && field("country", brand.ask.country, { autoComplete: "country-name", maxLength: 80 })}
        {brand.ask.phone && field("phone", brand.ask.phone, { type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 40 })}
      </div>
      {brand.ask.languages && field("languages", brand.ask.languages, { maxLength: 160 })}

      {brand.picks && !brand.picks.required && <Picks brand={key} error={errors.picks} />}

      {brand.ask.notes && (
        <div className="lf-field">
          <label htmlFor={`${id}-notes`}>
            {brand.ask.notes}
            <span> (optional)</span>
          </label>
          <textarea id={`${id}-notes`} name="notes" rows={3} maxLength={1000} />
        </div>
      )}

      <label className="lf-consent">
        <input type="checkbox" name="consent" value="yes" />
        <span>{brand.consent}</span>
      </label>

      <button type="submit" className="ld-btn" aria-disabled={busy}>
        {busy ? "Sending…" : brand.button}
      </button>
      <p className="lf-problem" role="alert">
        {problem}
      </p>
      {mailto && (
        <p>
          <a className="ld-btn" href={mailto}>
            Send by email
          </a>
          <br />
          Or write to us at {CONTACT_EMAIL}.
        </p>
      )}
      <p className="lf-privacy">
        {brand.privacy} They are stored with Brevo, our email provider{ALERTS_ON && ", and may reach our team through EmailJS"}. To have them deleted, reply to any of our emails.
      </p>
    </form>
  );
}

function Picks({ brand, error }: { brand: BrandKey; error?: string }) {
  const picks = BRANDS[brand].picks;
  const id = useId();
  if (!picks) return null;
  return (
    <fieldset aria-describedby={error ? id : undefined}>
      <legend>
        {picks.legend}
        {!picks.required && <span> (optional)</span>}
      </legend>
      <div className="lf-choices">
        {picks.options.map((o) => (
          <label key={o.value} className="lf-choice">
            <input type="checkbox" name="picks" value={o.value} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="lf-error" id={id}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
