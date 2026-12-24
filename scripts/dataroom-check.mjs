/**
 * Checks a Data Room content folder (content.json + files/) before it is published.
 *   node scripts/dataroom-check.mjs ~/parakletus-dataroom-private
 */
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { paperStates } from "../lib/dataroom/papers.ts";
import { validateSnapshot } from "../lib/dataroom/snapshot.ts";

const dir = process.argv[2];
if (!dir) throw new Error("Give the content folder, e.g. node scripts/dataroom-check.mjs ~/parakletus-dataroom-private");
const raw = JSON.parse(await readFile(join(dir, "content.json"), "utf8"));
const check = validateSnapshot({ ...raw, approvedBy: raw.approvedBy || "nobody yet" });
if (!check.ok) {
  console.log(`Not valid: ${check.error}`);
  process.exit(1);
}
const s = check.snapshot;
const have = new Set(await readdir(join(dir, "files")).catch(() => []));
const used = new Set([...s.team.map((t) => t.photo), ...(s.documents ?? []).flatMap((f) => f.items).flatMap((d) => (d.status === "available" ? [d.file, d.preview] : []))].filter(Boolean));
const missing = [...used].filter((f) => !have.has(f));
const spare = [...have].filter((f) => !used.has(f) && !f.startsWith("."));

console.log(raw.approvedBy ? `Approved by ${raw.approvedBy}, ${raw.asOf}` : "Not approved yet: approvedBy is empty");
for (const p of paperStates(s, new Date().toISOString().slice(0, 10))) console.log(`  ${p.title}: ${p.who}${p.problem ? `. ${p.problem}` : ""}`);
if (missing.length) console.log(`Files missing: ${missing.join(", ")}`);
if (spare.length) console.log(`Files nobody can open yet: ${spare.join(", ")}`);
process.exit(missing.length || !raw.approvedBy ? 1 : 0);
