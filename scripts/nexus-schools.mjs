/**
 * Makes pipeline.csv for Nexus from the outreach team's school database.
 * Phone numbers, emails, addresses, contact names and call notes stay behind.
 *
 *   1. In Excel or LibreOffice, save the sheets "Schools Database" and "Partner Organisations" as CSV.
 *   2. node scripts/nexus-schools.mjs schools.csv partners.csv 2026-12-22 > pipeline.csv
 *      The date is when the database was last updated.
 *
 * Rows for other deals (IDs that start with DEAL-) are kept by hand: pass the old
 * pipeline.csv as a fourth file and they are carried over.
 */
import { readFileSync } from "node:fs";
import { parseCsv } from "../lib/nexus/csv.ts";

const [schools, partners, date, old] = process.argv.slice(2);
if (!schools || !partners || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error("Usage: node scripts/nexus-schools.mjs schools.csv partners.csv YYYY-MM-DD [old pipeline.csv]");
const read = (f) => parseCsv(readFileSync(f, "utf8"));
const COLUMNS = ["source_id", "brand", "kind", "name", "city", "stage", "tier", "called_on", "named_contact", "proposal_sent_on", "demo_on", "next_action", "next_on", "note", "owner", "verification", "evidence_url", "updated_at"];
const TIERS = { "tier 1": ["proposal", "hot"], "tier 2": ["qualification", "warm"], "tier 3": ["prospect", "new"], "tier 4": ["prospect", "check"], excluded: ["excluded", ""] };

/** 2026-12-09, 2026-12-09 00:00:00 and 09/12/2026 all become 2026-12-09. Anything else that isn't empty is refused. */
function day(v = "") {
  if (!v) return "";
  const iso = v.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const dmy = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy && Number(dmy[1]) > 12) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  throw new Error(`Can't be sure of the date "${v}". Save the dates as YYYY-MM-DD first.`);
}
const demo = (v = "") => (/^booked/i.test(v) ? day(v.replace(/^booked\D*/i, "")) : "");

const rows = read(schools).map((r) => {
  const key = Object.keys(TIERS).find((k) => r.priority_tier?.toLowerCase().startsWith(k));
  if (!key) throw new Error(`${r.id}: unknown tier "${r.priority_tier}"`);
  let [stage, tier] = TIERS[key];
  const demoOn = demo(r.demo_status);
  if (demoOn) stage = "demo";
  return {
    source_id: r.id, brand: "paralearn", kind: "school", name: r.school_name, city: r.city, stage, tier, called_on: day(r.last_contact_date),
    named_contact: r.contact_person && !/^no name/i.test(r.contact_person) ? "yes" : "no",
    proposal_sent_on: day(r.proposal_sent_date), demo_on: demoOn, next_action: r.next_action, next_on: day(r.proposed_follow_up_date ?? r["proposed_follow-up_date"]),
    owner: "School outreach", verification: "unverified", updated_at: `${date}T12:00:00Z`,
  };
});
for (const r of read(partners)) rows.push({ source_id: r.id, brand: "paralearn", kind: "partner", name: r.organisation, city: r.city, stage: "prospect", named_contact: r.contact_person ? "yes" : "no", next_action: "Agree a partnership approach", owner: "School outreach", verification: "unverified", updated_at: `${date}T12:00:00Z` });
if (old) rows.push(...read(old).filter((r) => r.source_id.startsWith("DEAL-")));

const cell = (v = "") => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
console.log([COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => cell(r[c])).join(","))].join("\n"));
