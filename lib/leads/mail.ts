import type { Brand } from "./brands";
import { greetingName } from "./validate.ts";
import type { Lead } from "./validate";

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const shell = (brand: Brand, body: string, foot: string) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#f3f5f3;font-family:Arial,Helvetica,sans-serif;color:#1b231d;">
<div style="max-width:560px;margin:0 auto;background:#fdfefd;border:1px solid #dde2de;border-radius:10px;overflow:hidden;">
<div style="background:${brand.color};color:#fdfefd;padding:20px 28px;font-size:18px;font-weight:bold;">${esc(brand.name)}</div>
<div style="padding:24px 28px;font-size:16px;line-height:1.6;">${body}</div>
<div style="padding:16px 28px;border-top:1px solid #dde2de;font-size:13px;line-height:1.5;color:#56605a;">${foot}</div>
</div></body></html>`;

export function confirmationMail(brand: Brand, lead: Lead) {
  const name = greetingName(lead.name);
  const hello = name ? `Hello ${name},` : "Hello,";
  const foot = `You're receiving this because this address was entered at ${brand.url.replace("https://", "")}. If that wasn't you, reply and we'll delete it.`;
  return {
    subject: brand.mail.subject,
    html: shell(brand, [hello, ...brand.mail.lines, `The ${brand.short} team at Parakletus Hub Nigeria`].map((l) => `<p style="margin:0 0 16px;">${esc(l)}</p>`).join(""), esc(foot)),
    text: [hello, ...brand.mail.lines, `The ${brand.short} team at Parakletus Hub Nigeria`, foot].join("\n\n"),
  };
}

/** The visitor's own answers as an email to us, for when the form can't save them. */
export function selfMailto(brand: Brand, lead: Lead, to: string) {
  const kind = brand.kinds?.options.find((k) => k.value === lead.kind)?.label ?? "";
  const picks = lead.picks.map((p) => brand.picks?.options.find((o) => o.value === p)?.label ?? p).join(", ");
  const rows = [["Name", lead.name], ["Email", lead.email], ["Type", kind], ["Interested in", picks], ["Organisation", lead.organisation], ["Country", lead.country], ["Languages", lead.languages], ["Phone", lead.phone], ["Message", lead.notes], ["News by email", lead.consent ? `Yes. ${brand.consent}` : "No"]];
  const body = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\r\n");
  return `mailto:${to}?subject=${encodeURIComponent(`${brand.short}: ${brand.button}`)}&body=${encodeURIComponent(body)}`;
}

export function teamMail(brand: Brand, lead: Lead, at: string) {
  const kind = brand.kinds?.options.find((k) => k.value === lead.kind)?.label ?? "";
  const picks = lead.picks.map((p) => brand.picks?.options.find((o) => o.value === p)?.label ?? p).join(", ");
  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Type", kind],
    ["Interested in", picks],
    ["Organisation", lead.organisation],
    ["Country", lead.country],
    ["Languages", lead.languages],
    ["Phone", lead.phone],
    ["Message", lead.notes],
    ["News by email", lead.consent ? "Yes, they ticked the box" : "No. Reply to them, but don't add them to a mailing"],
    ["Came from", lead.source],
    ["Time (UTC)", at],
  ];
  const filled = rows.filter(([, v]) => v);
  const html = `<table style="border-collapse:collapse;font-size:15px;">${filled
    .map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#56605a;vertical-align:top;white-space:nowrap;">${k}</td><td style="padding:6px 0;">${esc(v).replaceAll("\n", "<br>")}</td></tr>`)
    .join("")}</table>`;
  return {
    subject: `New ${brand.short} signup${kind ? `: ${kind}` : ""}`,
    html: shell(brand, html, "Reply to this email to answer them directly."),
    text: filled.map(([k, v]) => `${k}: ${v}`).join("\n"),
  };
}
