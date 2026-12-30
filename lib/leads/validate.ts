import type { Brand } from "./brands";

export type Lead = {
  kind: string;
  name: string;
  email: string;
  organisation: string;
  country: string;
  languages: string;
  phone: string;
  notes: string;
  picks: string[];
  consent: boolean;
  /** Where they came from: utm tags or the referring site. */
  source: string;
};

export type Errors = Partial<Record<"kind" | "name" | "email" | "organisation" | "picks", string>>;

const LIMITS = { name: 100, email: 254, organisation: 160, country: 80, languages: 160, phone: 40, notes: 1000, source: 160 };

const text = (v: unknown, max: number, lines = false) => {
  const s = typeof v === "string" ? v : "";
  // Control characters have no business in a name; line breaks are only kept in notes.
  const clean = lines ? s.replace(/[^\P{Cc}\n]/gu, "") : s.replace(/\p{Cc}+/gu, " ");
  return clean.trim().slice(0, max);
};

export const validEmail = (v: string) => /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\.]{2,}$/.test(v) && v.length <= LIMITS.email;

export function readLead(brand: Brand, body: Record<string, unknown>): { lead: Lead; errors: Errors } {
  const picks = Array.isArray(body.picks) ? body.picks : body.picks ? [body.picks] : [];
  const lead: Lead = {
    kind: text(body.kind, 40),
    name: text(body.name, LIMITS.name),
    email: text(body.email, 400).toLowerCase(),
    organisation: text(body.organisation, LIMITS.organisation),
    country: text(body.country, LIMITS.country),
    languages: text(body.languages, LIMITS.languages),
    phone: text(body.phone, LIMITS.phone),
    notes: text(body.notes, LIMITS.notes, true),
    picks: (brand.picks?.options ?? []).map((o) => o.value).filter((v) => picks.includes(v)),
    // Only an explicit tick counts as consent.
    consent: body.consent === true || body.consent === "yes",
    source: text(body.source, LIMITS.source),
  };

  const errors: Errors = {};
  const kind = brand.kinds?.options.find((k) => k.value === lead.kind);
  if (brand.kinds && !kind) errors.kind = "Please choose one.";
  if (!brand.kinds) lead.kind = "";
  if (lead.name.length < 2) errors.name = "Please enter your name.";
  if (!validEmail(lead.email)) errors.email = lead.email ? "That email address doesn't look right." : "Please enter your email address.";
  if ((kind?.orgRequired ?? brand.org.required) && !lead.organisation) errors.organisation = `Please enter the ${(kind?.orgLabel ?? brand.org.label).toLowerCase()}.`;
  if (brand.picks?.required && !lead.picks.length) errors.picks = "Please pick at least one.";
  return { lead, errors };
}

/**
 * The confirmation goes to an address nobody has verified yet, so a stranger could use the form to
 * send words of their choosing to somebody else. Greet by name only when it looks like a name.
 */
export const greetingName = (name: string) => {
  const first = name.split(/\s+/)[0] ?? "";
  return /^[\p{L}\p{M}'’-]{2,24}$/u.test(first) ? first : "";
};
