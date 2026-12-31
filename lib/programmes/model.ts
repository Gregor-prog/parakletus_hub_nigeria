/**
 * What TRCA and TTC offer: programmes, webinars and facilitators. The team edits it in the admin
 * console; the two public pages only ever get `publicView`, never the raw record.
 *
 * This repo is PUBLIC. Facilitators' names go in through the console, never here.
 */

export type SiteKey = "trca" | "ttc";

/** A figure or date is "proposed" until somebody approves it, and the page says so. */
export type Standing = "proposed" | "confirmed";

/** `interest`: we take names, nothing is sold. There is no payment on these sites. */
export type Registration = "interest" | "open" | "full" | "closed";

export type Fee = {
  /** In naira. Null when there is no set price: `text` then says why. */
  amount: number | null;
  text: string;
  /** "from ₦250,000" */
  from: boolean;
  per: string;
  standing: Standing;
};

export type Programme = {
  id: string;
  name: string;
  length: string;
  who: string;
  /** What you get, one line each. */
  points: string[];
  /** Hoped for, not promised. Shown apart, under "Planned". */
  planned: string[];
  fee: Fee;
  dates: { text: string; standing: Standing };
  registration: Registration;
  shown: boolean;
};

export type Session = { id: string; title: string; when: string; standing: Standing; shown: boolean };

/** Shown only once `approved`: the agreement is signed and they are happy to be named. */
export type Facilitator = { id: string; name: string; role: string; bio: string; approved: boolean };

export type Site = { programmes: Programme[]; sessions: Session[]; facilitators: Facilitator[] };

export type Catalogue = { trca: Site; ttc: Site; edited?: { by: string; at: string } };

export type PublicSite = {
  programmes: Omit<Programme, "shown">[];
  sessions: Omit<Session, "shown">[];
  facilitators: Omit<Facilitator, "approved">[];
};

export function publicView(site: Site): PublicSite {
  return {
    programmes: site.programmes.filter((p) => p.shown).map(({ id, name, length, who, points, planned, fee, dates, registration }) => ({ id, name, length, who, points, planned, fee, dates, registration })),
    sessions: site.sessions.filter((s) => s.shown).map(({ id, title, when, standing }) => ({ id, title, when, standing })),
    facilitators: site.facilitators.filter((f) => f.approved && f.name).map(({ id, name, role, bio }) => ({ id, name, role, bio })),
  };
}

const naira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

export function feeText(fee: Fee): string {
  if (fee.amount === null) return fee.text || "On request";
  if (fee.amount === 0) return fee.text || "Free";
  return `${fee.from ? "From " : ""}₦${naira.format(fee.amount)}`;
}

export const REGISTRATION: Record<Registration, string> = {
  interest: "Taking names",
  open: "Registration open",
  full: "Full, join the next one",
  closed: "Closed for now",
};

// ── checking what comes back from the store or the editor ─────────────

const LIMIT = { short: 120, long: 600, items: 24 };
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, max = LIMIT.short) => (typeof v === "string" ? v.replace(/\p{Cc}+/gu, " ").trim().slice(0, max) : "");
const lines = (v: unknown) => (Array.isArray(v) ? v : []).map((x) => text(x, 200)).filter(Boolean).slice(0, 12);
const standing = (v: unknown): Standing => (v === "confirmed" ? "confirmed" : "proposed");
const list = (v: unknown) => (Array.isArray(v) ? v.filter(isObj).slice(0, LIMIT.items) : []);
const id = (v: unknown, i: number) => text(v, 40).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || `item-${i + 1}`;

function readAmount(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[₦,\s]/g, ""));
  return Number.isInteger(n) && n >= 0 && n <= 100_000_000 ? n : NaN;
}

function readSite(raw: unknown, where: string, errors: string[]): Site {
  const s = isObj(raw) ? raw : {};
  const unique = (kind: string) => {
    const seen = new Set<string>();
    return (key: string) => {
      if (seen.has(key)) errors.push(`${where}: two ${kind} are called "${key}".`);
      seen.add(key);
      return key;
    };
  };
  const pid = unique("programmes");
  const sid = unique("webinars");
  const fid = unique("facilitators");
  return {
    programmes: list(s.programmes).map((p, i) => {
      const fee = isObj(p.fee) ? p.fee : {};
      const dates = isObj(p.dates) ? p.dates : {};
      const name = text(p.name);
      const amount = readAmount(fee.amount);
      if (!name) errors.push(`${where}: programme ${i + 1} needs a name.`);
      if (Number.isNaN(amount)) errors.push(`${where}: the fee for "${name}" must be a whole number of naira.`);
      return {
        id: pid(id(p.id || name, i)),
        name,
        length: text(p.length),
        who: text(p.who, LIMIT.long),
        points: lines(p.points),
        planned: lines(p.planned),
        fee: { amount: Number.isNaN(amount) ? null : amount, text: text(fee.text), from: fee.from === true, per: text(fee.per), standing: standing(fee.standing) },
        dates: { text: text(dates.text), standing: standing(dates.standing) },
        registration: (["interest", "open", "full", "closed"] as const).find((r) => r === p.registration) ?? "interest",
        shown: p.shown !== false,
      };
    }),
    sessions: list(s.sessions).map((x, i) => {
      const title = text(x.title);
      if (!title) errors.push(`${where}: webinar ${i + 1} needs a title.`);
      return { id: sid(id(x.id || title, i)), title, when: text(x.when), standing: standing(x.standing), shown: x.shown !== false };
    }),
    facilitators: list(s.facilitators).map((f, i) => {
      const name = text(f.name);
      if (!name) errors.push(`${where}: facilitator ${i + 1} needs a name.`);
      // Anything but an explicit yes keeps the name off the page.
      return { id: fid(id(f.id || `${name}-${i + 1}`, i)), name, role: text(f.role), bio: text(f.bio, LIMIT.long), approved: f.approved === true };
    }),
  };
}

export function readCatalogue(raw: unknown): { catalogue: Catalogue; errors: string[] } {
  const errors: string[] = [];
  const c = isObj(raw) ? raw : {};
  if (!isObj(c.trca) || !isObj(c.ttc)) errors.push("Both TRCA and TTC must be there.");
  const edited = isObj(c.edited) ? { by: text(c.edited.by), at: text(c.edited.at) } : undefined;
  return { catalogue: { trca: readSite(c.trca, "TRCA", errors), ttc: readSite(c.ttc, "TTC", errors), edited }, errors };
}
