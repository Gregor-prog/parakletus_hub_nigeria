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

async function call(method: "GET" | "POST", path: string, body?: unknown) {
  return fetch(`${API}/${path}`, {
    method,
    headers: { accept: "application/json", "api-key": process.env.BREVO_API_KEY ?? "", "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
}

async function must<T>(res: Response, what: string): Promise<T> {
  if (!res.ok) throw new Error(`Brevo ${what}: ${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}`);
  return (await res.json()) as T;
}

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
  const [lists] = await Promise.all([
    all("contacts/lists", "lists"),
    // Brevo answers 400 when a field already exists, which is what we want.
    ...TEXT_FIELDS.map((name) => call("POST", `contacts/attributes/normal/${name}`, { type: "text" })),
  ]);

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

  const res = await call("POST", "contacts", { email: lead.email, attributes, listIds: lead.consent ? [list, news] : [list], updateEnabled: true });
  if (!res.ok) throw new Error(`Brevo contact: ${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}`);
}

async function send(brand: Brand, to: string[], replyTo: string, mail: { subject: string; html: string; text: string }) {
  const res = await call("POST", "smtp/email", {
    sender: { email: process.env.LEADS_SENDER_EMAIL || "hello@parakletushub.com", name: brand.name },
    to: to.map((email) => ({ email })),
    replyTo: { email: replyTo },
    subject: mail.subject,
    htmlContent: mail.html,
    textContent: mail.text,
    tags: [`${brand.key}-signup`],
  });
  if (!res.ok) throw new Error(`Brevo email: ${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}`);
}

/**
 * Saves the lead and tells the team. It counts as captured if either of those worked, because the
 * team's email carries every answer. The confirmation goes out only once it is captured.
 */
export async function captureLead(brand: Brand, lead: Lead): Promise<{ captured: boolean; confirmed: boolean }> {
  const at = new Date().toISOString();
  const team = notifyTo();
  const log = (what: string) => (err: unknown) => {
    // No names or addresses in the logs.
    console.error(`[leads] ${brand.key} ${what} failed:`, err instanceof Error ? err.message.replaceAll(lead.email, "[email]") : "unknown");
    return false;
  };
  const [stored, told] = await Promise.all([
    store(brand, lead, at).then(() => true, log("store")),
    send(brand, team, lead.email, teamMail(brand, lead, at)).then(() => true, log("team email")),
  ]);
  if (!stored && !told) return { captured: false, confirmed: false };
  const confirmed = await send(brand, [lead.email], team[0], confirmationMail(brand, lead)).then(() => true, log("confirmation"));
  return { captured: true, confirmed };
}
