import type { Brand } from "./brands";
import { teamMail } from "./mail.ts";
import type { Lead } from "./validate";

/**
 * A stand-in for the team's email while Brevo refuses to send. It uses the EmailJS template that
 * Parakletus Publishing's contact form uses, so it carries a name, a reply address and a message.
 * EmailJS only takes requests from a browser, and its keys are public by design.
 */
// Trimmed: a value pasted into Vercel can bring a tab with it, and EmailJS then says "not found".
const SERVICE = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID?.trim();
const TEMPLATE = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID?.trim();
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY?.trim();

/** The form says so when answers may pass through EmailJS. */
export const ALERTS_ON = Boolean(SERVICE && TEMPLATE && PUBLIC_KEY);

export function alertParams(brand: Brand, lead: Lead, at: string, saved: boolean) {
  const mail = teamMail(brand, lead, at);
  const note = saved ? "" : `NOT SAVED IN BREVO. Please add this person to "${brand.list}" by hand.\n\n`;
  return { username: `${lead.name} (${brand.short} signup${saved ? "" : ", not saved"})`, Email: lead.email, message: `${note}${mail.subject}\n\n${mail.text}` };
}

/**
 * True once EmailJS has taken it. Never throws. For a saved signup a missed alert is not the visitor's
 * problem; for one Brevo couldn't save, this email is the only copy, so the form waits for the answer.
 */
export async function alertTeam(brand: Brand, lead: Lead, saved: boolean): Promise<boolean> {
  if (!ALERTS_ON) return false;
  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service_id: SERVICE, template_id: TEMPLATE, user_id: PUBLIC_KEY, template_params: alertParams(brand, lead, new Date().toISOString(), saved) }),
      // Still goes out if they close the page straight after signing up.
      keepalive: true,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.warn(`Team alert not sent: ${res.status}`);
    return res.ok;
  } catch {
    console.warn("Team alert not sent");
    return false;
  }
}
