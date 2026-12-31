import { BRANDS, CONTACT_EMAIL, isBrand } from "@/lib/leads/brands";
import { captureLead, leadsReady } from "@/lib/leads/brevo";
import { esc } from "@/lib/leads/mail";
import { tooMany } from "@/lib/leads/throttle";
import { readLead } from "@/lib/leads/validate";

/** Signups from gsi., trca. and ttc. — one route, told apart by `brand`. */

const MAX_BYTES = 16_000;
const NOT_YET = `This form can't save signups yet. Please send your details to ${CONTACT_EMAIL} and we'll add you.`;
const TRY_LATER = `We couldn't save that just now. Please try again in a minute, or write to ${CONTACT_EMAIL}.`;

export async function POST(req: Request) {
  // The form also works before (or without) JavaScript; then the answer is a small page.
  const plain = !(req.headers.get("content-type") ?? "").includes("application/json");
  const answer = (status: number, data: { ok?: true; told?: boolean; confirmed?: boolean; error?: string; errors?: object; byEmail?: true; ref?: string }, title = "Almost there") => {
    if (!plain) return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
    const text = data.error ?? "";
    return new Response(
      `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><body style="font:18px/1.6 system-ui,sans-serif;max-width:34em;margin:15vh auto;padding:0 24px;color:#1b231d"><h1 style="line-height:1.2">${esc(title)}</h1><p>${esc(text)}</p><p><a href="/">Back to the page</a></p>`,
      { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
    );
  };

  // Only our own pages may post here.
  const origin = req.headers.get("origin");
  if (origin) {
    let host = "";
    try {
      host = new URL(origin).host;
    } catch {}
    if (host !== req.headers.get("host")) return answer(403, { error: "This form can only be sent from its own page." });
  }

  const raw = await req.text();
  if (raw.length > MAX_BYTES) return answer(413, { error: "That is too long to send." });

  let body: Record<string, unknown>;
  try {
    if (plain) {
      const form = new URLSearchParams(raw);
      body = { ...Object.fromEntries(form), picks: form.getAll("picks") };
    } else {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return answer(400, { error: "We couldn't read that. Please try again." });
  }

  if (!isBrand(body.brand)) return answer(400, { error: "We couldn't read that. Please try again." });
  const brand = BRANDS[body.brand];

  const { lead, errors } = readLead(brand, body);
  const first = Object.values(errors)[0];
  if (first) return answer(422, { error: plain ? `${first} Go back and try again.` : first, errors });

  // A field people never see. Only a robot fills it in, and it is told all is well.
  if (body.website) return answer(200, { ok: true, confirmed: false, error: plain ? brand.done.text : undefined }, brand.done.title);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (tooMany(`ip:${ip}`, 30, 10 * 60_000) || tooMany(`to:${lead.email}`, 3, 60 * 60_000)) {
    return answer(429, { error: "We've had several of these from you already. Please wait a while before sending another." });
  }

  if (!leadsReady()) {
    console.error("[leads] BREVO_API_KEY is not set, so nothing can be saved");
    return answer(503, { error: NOT_YET, byEmail: true });
  }

  const { captured, told, confirmed, ref } = await captureLead(brand, lead);
  if (!captured) return answer(502, { error: TRY_LATER, byEmail: true, ref });
  return answer(200, { ok: true, told, confirmed, ref: ref || undefined, error: plain ? brand.done.text : undefined }, brand.done.title);
}
