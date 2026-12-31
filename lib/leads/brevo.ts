import type { Brand } from "./brands";
import { CONTACT_EMAIL } from "./brands";
import type { Lead } from "./validate";
import { confirmationMail, teamMail } from "./mail";

/**
 * Signups are kept in Brevo, which also sends the emails. Server only.
 *
 *   BREVO_API_KEY       required; without it the forms say they are closed and give an address
 *   LEADS_NOTIFY_TO     who is told about each signup, comma separated (default: the public address)
 *   BREVO_API_URL       tests only: a stand-in for Brevo
 *   LEADS_SENDER_EMAIL  must be on a domain Brevo has verified (parakletushub.com is)
 *
 * The lists and contact fields are made in Brevo the first time they are needed.
 */

const API = process.env.BREVO_API_URL || "https://api.brevo.com/v3";
const FOLDER = "Website signups";

const TEXT_FIELDS = ["FULL_NAME", "ORGANISATION", "COUNTRY", "LANGUAGES", "PHONE_NUMBER", "GSI_SIGNUP", "TRCA_SIGNUP", "TTC_SIGNUP", "MARKETING_CONSENT"];

export const leadsReady = () => Boolean(process.env.BREVO_API_KEY);

const notifyTo = () => (process.env.LEADS_NOTIFY_TO || CONTACT_EMAIL).split(",").map((e) => e.trim()).filter(Boolean);

/** Brevo allows about ten contact requests a second, so a refusal for speed is waited out. */
async function call(method: "GET" | "POST", path: string, body?: unknown): Promise<Response> {
  for (let tries = 1; ; tries++) {
    const res = await once(method, path, body);
    if (res.status !== 429 || tries === 4) return res;
    await new Promise((r) => setTimeout(r, 1100));
  }
}

function once(method: "GET" | "POST", path: string, body?: unknown) {
  return fetch(`${API}/${path}`, {
    method,
    headers: { accept: "application/json", "api-key": process.env.BREVO_API_KEY ?? "", "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
}

class Refused extends Error {
  constructor(
    what: string,
    readonly status: number,
    detail: string,
  ) {
    super(`Brevo ${what}: ${status} ${detail.slice(0, 300)}`);
  }
}

async function check(res: Response, what: string) {
  if (!res.ok) throw new Refused(what, res.status, await res.text().catch(() => ""));
  return res;
}

const must = async <T>(res: Response, what: string) => (await (await check(res, what)).json()) as T;

type Named = { id: number; name: string };

async function all(path: "contacts/lists" | "contacts/folders", key: "lists" | "folders") {
  const found: Named[] = [];
  for (let offset = 0; offset < 500; offset += 50) {
    const page = await must<Record<string, Named[] | undefined>>(await call("GET", `${path}?limit=50&offset=${offset}`), key);
    const items = page[key] ?? [];
    found.push(...items);
    if (items.length < 50) break;
  }
  return found;
}

async function prepare(brand: Brand) {
  // One at a time, and only what is missing: a burst here is refused by Brevo.
  const { attributes = [] } = await must<{ attributes?: { name: string }[] }>(await call("GET", "contacts/attributes"), "fields");
  const known = new Set(attributes.map((a) => a.name));
  for (const name of TEXT_FIELDS) {
    if (known.has(name)) continue;
    const res = await call("POST", `contacts/attributes/normal/${name}`, { type: "text" });
    // 400: another visitor's signup made it a moment ago.
    if (res.status !== 400) await check(res, `field ${name}`);
  }
  const lists = await all("contacts/lists", "lists");

  let folder: number | undefined;
  const idOf = async (name: string) => {
    const known = lists.find((l) => l.name === name);
    if (known) return known.id;
    folder ??= (await all("contacts/folders", "folders")).find((f) => f.name === FOLDER)?.id;
    folder ??= (await must<{ id: number }>(await call("POST", "contacts/folders", { name: FOLDER }), "folder")).id;
    return (await must<{ id: number }>(await call("POST", "contacts/lists", { name, folderId: folder }), "list")).id;
  };
  const list = await idOf(brand.list);
  const news = await idOf(brand.news);
  return { list, news };
}

const ready = new Map<string, Promise<{ list: number; news: number }>>();

function listsFor(brand: Brand) {
  let p = ready.get(brand.key);
  if (!p) {
    p = prepare(brand);
    ready.set(brand.key, p);
    p.catch(() => ready.delete(brand.key));
  }
  return p;
}

async function store(brand: Brand, lead: Lead, at: string) {
  const { list, news } = await listsFor(brand);
  const kind = brand.kinds?.options.find((k) => k.value === lead.kind)?.label;
  const summary = [kind, lead.picks.join(", "), lead.notes, lead.source && `via ${lead.source}`, at].filter(Boolean).join(" | ");

  const attributes: Record<string, string> = { FULL_NAME: lead.name, [`${brand.key.toUpperCase()}_SIGNUP`]: summary };
  // Leave what an earlier signup said alone when this one leaves the field empty.
  if (lead.organisation) attributes.ORGANISATION = lead.organisation;
  if (lead.country) attributes.COUNTRY = lead.country;
  if (lead.languages) attributes.LANGUAGES = lead.languages;
  if (lead.phone) attributes.PHONE_NUMBER = lead.phone;
  if (lead.consent) attributes.MARKETING_CONSENT = `${at} ${brand.short}: "${brand.consent}"`;

  await check(await call("POST", "contacts", { email: lead.email, attributes, listIds: lead.consent ? [list, news] : [list], updateEnabled: true }), "contact");
}

async function send(brand: Brand, lead: Lead, to: string[], replyTo: string, mail: { subject: string; html: string; text: string }) {
  const res = await call("POST", "smtp/email", {
    sender: { email: process.env.LEADS_SENDER_EMAIL || "hello@parakletushub.com", name: brand.name },
    to: to.map((email) => ({ email })),
    replyTo: { email: replyTo },
    subject: mail.subject,
    htmlContent: mail.html,
    textContent: mail.text,
    // Read by the outreach workflow: which site, and which of its calls to action.
    tags: [`${brand.key}-signup`, ...(lead.kind ? [`${brand.key}-${lead.kind}`] : [])],
  });
  await check(res, "email");
}

/**
 * Saves the lead and tells the team. It counts as captured if either of those worked, because the
 * team's email carries every answer. The confirmation goes out only once it is captured.
 */
export async function captureLead(brand: Brand, lead: Lead): Promise<{ captured: boolean; told: boolean; confirmed: boolean; ref: string }> {
  const at = new Date().toISOString();
  const team = notifyTo();
  // Which step Brevo refused and its status number, nothing more: safe to show, and enough to start from.
  const refused: string[] = [];
  const log = (what: string) => (err: unknown) => {
    refused.push(`${what.replace(" ", "-")}:${err instanceof Refused ? err.status : "none"}`);
    // No names or addresses in the logs.
    console.error(`[leads] ${brand.key} ${what} failed:`, err instanceof Error ? err.message.replaceAll(lead.email, "[email]") : "unknown");
    return false;
  };
  const [stored, told] = await Promise.all([
    store(brand, lead, at).then(() => true, log("store")),
    send(brand, lead, team, lead.email, teamMail(brand, lead, at)).then(() => true, log("team email")),
  ]);
  if (!stored && !told) return { captured: false, told, confirmed: false, ref: refused.join(" ") };
  const confirmed = await send(brand, lead, [lead.email], team[0], confirmationMail(brand, lead)).then(() => true, log("confirmation"));
  return { captured: true, told, confirmed, ref: refused.join(" ") };
}
