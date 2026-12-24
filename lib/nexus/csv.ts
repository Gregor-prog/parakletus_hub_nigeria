/**
 * CSV → validated records for the Phase 1 manual sources (a private Sheet's
 * CSV export or an authorised export). Rows that fail validation are counted
 * and skipped, never guessed. Column names: docs/nexus/README.md.
 */
import type { FigureGroup, FinanceKind, FinanceRecord, GatewayStatus, Initiative, InitiativeStatus, Milestone, Opportunity, PipelineStage, RefundState, ReportedFigure, Stage, Tier, Verification } from "./model.ts";
import { INITIATIVE_STATUSES, PIPELINE_STAGES, STAGES, TIERS, isBrand } from "./model.ts";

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

// ── company register ─────────────────────────────────────────────────

const day = (v?: string) => (isDate(v ?? "") ? v : undefined);
const badDay = (v?: string) => !!v && !isDate(v);
const slug = (v?: string) => (v ?? "").toLowerCase().replace(/\s+/g, "_");

const common = (r: Record<string, string>, source: string, importedAt: string) => ({
  id: `${source}:${r.source_id}`,
  source,
  sourceId: r.source_id,
  owner: r.owner || "To confirm",
  sourceUpdatedAt: r.updated_at,
  importedAt,
  verification: verification(r.verification ?? ""),
  evidenceUrl: https(r.evidence_url ?? ""),
});

export function toInitiatives(raw: Record<string, string>[], source: string, importedAt: string): Parsed<Initiative> {
  requireColumns(raw, ["source_id", "brand", "name", "status", "owner", "updated_at"]);
  const rows: Initiative[] = [];
  let rejected = 0;
  for (const r of raw) {
    const status = slug(r.status) as InitiativeStatus;
    if (!r.source_id || !isBrand(r.brand) || !r.name || !INITIATIVE_STATUSES.includes(status) || !isIso(r.updated_at) || badDay(r.milestone_on) || (r.link && !https(r.link))) {
      rejected++;
      continue;
    }
    rows.push({
      ...common(r, source, importedAt),
      brand: r.brand,
      name: r.name,
      status,
      market: r.target_market || undefined,
      revenueModel: r.revenue_model || undefined,
      link: https(r.link ?? ""),
      roadmap: r.roadmap || undefined,
      milestone: r.milestone || undefined,
      milestoneOn: day(r.milestone_on),
      note: r.note || undefined,
    });
  }
  return { rows, rejected };
}

const GROUPS: FigureGroup[] = ["revenue", "team", "target"];

export function toFigures(raw: Record<string, string>[], source: string, importedAt: string): Parsed<ReportedFigure> {
  requireColumns(raw, ["source_id", "brand", "figure", "group", "label", "value", "unit", "basis", "as_of", "updated_at"]);
  const rows: ReportedFigure[] = [];
  let rejected = 0;
  for (const r of raw) {
    const group = slug(r.group) as FigureGroup;
    const value = int(r.value.replace(/,/g, ""));
    if (!r.source_id || !isBrand(r.brand) || !r.figure || !GROUPS.includes(group) || !r.label || !Number.isSafeInteger(value) || value < 0 || !r.unit || !r.basis || !isDate(r.as_of) || !isIso(r.updated_at)) {
      rejected++;
      continue;
    }
    rows.push({ ...common(r, source, importedAt), brand: r.brand, figure: r.figure, group, label: r.label, value, unit: r.unit, basis: r.basis, asOf: r.as_of });
  }
  return { rows, rejected };
}

const KINDS_OPP: Opportunity["kind"][] = ["school", "partner", "deal"];
/** A file with any of these columns carries people's details and is refused whole. */
export const PRIVATE_COLUMNS = ["phone", "email", "contact_person", "address_or_landmark", "address"];

export function toOpportunities(raw: Record<string, string>[], source: string, importedAt: string): Parsed<Opportunity> {
  requireColumns(raw, ["source_id", "brand", "kind", "name", "stage", "updated_at"]);
  const personal = PRIVATE_COLUMNS.filter((c) => c in raw[0]);
  if (personal.length) throw new Error(`the file has contact details (${personal.join(", ")}). Use scripts/nexus-schools.mjs to make a clean copy`);
  const rows: Opportunity[] = [];
  let rejected = 0;
  for (const r of raw) {
    const kind = slug(r.kind) as Opportunity["kind"];
    const stage = slug(r.stage) as PipelineStage;
    const tier = (slug(r.tier) || undefined) as Tier | undefined;
    if (
      !r.source_id ||
      !isBrand(r.brand) ||
      !KINDS_OPP.includes(kind) ||
      !r.name ||
      ![...PIPELINE_STAGES, "unconfirmed", "excluded"].includes(stage) ||
      (tier && !TIERS.includes(tier)) ||
      (kind === "school" && stage === "prospect" && !tier) ||
      !isIso(r.updated_at) ||
      [r.called_on, r.proposal_sent_on, r.demo_on, r.next_on].some(badDay)
    ) {
      rejected++;
      continue;
    }
    rows.push({
      ...common(r, source, importedAt),
      brand: r.brand,
      kind,
      name: r.name,
      city: r.city || undefined,
      stage,
      tier,
      calledOn: day(r.called_on),
      namedContact: slug(r.named_contact) === "yes",
      proposalSentOn: day(r.proposal_sent_on),
      demoOn: day(r.demo_on),
      nextAction: r.next_action || undefined,
      nextOn: day(r.next_on),
      note: r.note || undefined,
    });
  }
  return { rows, rejected };
}
