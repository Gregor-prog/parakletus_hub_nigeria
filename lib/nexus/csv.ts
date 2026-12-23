/**
 * CSV → validated records for the Phase 1 manual sources (a private Sheet's
 * CSV export or an authorised export). Rows that fail validation are counted
 * and skipped, never guessed. Column names: docs/nexus/README.md.
 */
import type { FinanceKind, FinanceRecord, GatewayStatus, Milestone, RefundState, Stage, Verification } from "./model.ts";
import { STAGES, isBrand } from "./model.ts";

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [head, ...body] = rows.filter((r) => r.some((c) => c.trim() !== ""));
  if (!head) return [];
  const keys = head.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (v: string) => DATE.test(v) && Number.isFinite(Date.parse(v));
const isIso = (v: string) => v !== "" && Number.isFinite(Date.parse(v));
const int = (v: string) => (/^-?\d+$/.test(v) ? Number(v) : NaN);
const optInt = (v: string) => (v === "" ? undefined : int(v));
const https = (v: string) => (v && /^https:\/\//.test(v) ? v : undefined);
const verification = (v: string): Verification => (v.toLowerCase() === "verified" ? "verified" : "unverified");

/**
 * A private Sheet that lost its sharing answers 200 with a sign-in page. Refuse anything
 * without the expected columns, so the last good import is kept instead of replaced by nothing.
 */
function requireColumns(raw: Record<string, string>[], columns: string[]) {
  if (!raw.length) throw new Error("the file has no rows");
  const missing = columns.filter((c) => !(c in raw[0]));
  if (missing.length) throw new Error(`the file is missing columns: ${missing.join(", ")}`);
}

export type Parsed<T> = { rows: T[]; rejected: number };

export function toMilestones(raw: Record<string, string>[], source: string, importedAt: string): Parsed<Milestone> {
  requireColumns(raw, ["source_id", "brand", "title", "owner", "target_date", "stage", "updated_at"]);
  const rows: Milestone[] = [];
  let rejected = 0;
  for (const r of raw) {
    const stage = r.stage?.toLowerCase().replace(/\s+/g, "_") as Stage;
    if (!r.source_id || !isBrand(r.brand) || !r.title || !r.owner || !isDate(r.target_date) || !STAGES.includes(stage) || !isIso(r.updated_at)) {
      rejected++;
      continue;
    }
    rows.push({
      id: `${source}:${r.source_id}`,
      source,
      sourceId: r.source_id,
      brand: r.brand,
      product: r.product || r.brand,
      title: r.title,
      owner: r.owner,
      targetDate: r.target_date,
      stage,
      blocker: r.blocker || undefined,
      completedOn: isDate(r.completed_on ?? "") ? r.completed_on : undefined,
      evidenceUrl: https(r.evidence_url ?? ""),
      issueRef: r.issue_ref || undefined,
      deployRef: r.deploy_ref || undefined,
      sourceUpdatedAt: r.updated_at,
      importedAt,
      verification: verification(r.verification ?? ""),
    });
  }
  return { rows, rejected };
}

const KINDS: FinanceKind[] = ["receipt", "expense", "opening", "receivable", "forecast"];
const GATEWAY: GatewayStatus[] = ["pending", "success", "failed", "abandoned", "reversed"];
const REFUNDS: RefundState[] = ["none", "partial", "full"];

export function toFinance(raw: Record<string, string>[], source: string, importedAt: string): Parsed<FinanceRecord> {
  requireColumns(raw, ["source_id", "brand", "kind", "amount_minor", "currency", "occurred_on", "updated_at"]);
  const rows: FinanceRecord[] = [];
  let rejected = 0;
  for (const r of raw) {
    const kind = r.kind?.toLowerCase() as FinanceKind;
    const amount = int(r.amount_minor ?? "");
    const currency = (r.currency ?? "").toUpperCase();
    const gw = (r.gateway_status ?? "").toLowerCase() as GatewayStatus;
    const refund = ((r.refund_state ?? "") || "none").toLowerCase() as RefundState;
    const optional = [optInt(r.fees_minor ?? ""), optInt(r.refund_minor ?? ""), optInt(r.bank_amount_minor ?? "")];
    if (
      !r.source_id ||
      !isBrand(r.brand) ||
      !KINDS.includes(kind) ||
      !Number.isSafeInteger(amount) ||
      !/^[A-Z]{3}$/.test(currency) ||
      !isDate(r.occurred_on ?? "") ||
      !isIso(r.updated_at ?? "") ||
      (kind === "receipt" && !GATEWAY.includes(gw)) ||
      !REFUNDS.includes(refund) ||
      (amount < 0 && kind !== "opening") ||
      optional.some((n) => n !== undefined && (!Number.isSafeInteger(n) || n < 0))
    ) {
      rejected++;
      continue;
    }
    rows.push({
      id: `${source}:${r.source_id}`,
      source,
      sourceId: r.source_id,
      brand: r.brand,
      entity: r.entity || "Parakletus Hub Nigeria",
      kind,
      amountMinor: amount,
      currency,
      reference: r.reference || r.source_id,
      occurredOn: r.occurred_on,
      gatewayStatus: kind === "receipt" ? gw : undefined,
      feesMinor: optional[0],
      refundMinor: optional[1],
      refundState: refund,
      payoutRef: r.payout_ref || undefined,
      bankMatched: ["yes", "true", "1"].includes((r.bank_matched ?? "").toLowerCase()),
      bankAmountMinor: optional[2],
      settledOn: isDate(r.settled_on ?? "") ? r.settled_on : undefined,
      owner: r.owner || "Finance",
      sourceUpdatedAt: r.updated_at,
      importedAt,
      verification: verification(r.verification ?? ""),
      evidenceUrl: https(r.evidence_url ?? ""),
    });
  }
  return { rows, rejected };
}
