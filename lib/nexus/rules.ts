/**
 * Business rules for the Nexus data room (brief §3). Pure functions with
 * relative imports only, so `node --test` can run them without Next.
 */
import type { BrandKey, FinanceRecord, Milestone, ReceiptState, SourceEntry, Stage } from "./model.ts";
import { BRANDS } from "./model.ts";

/** Idempotent upsert: one record per `${source}:${sourceId}`, latest source update wins. */
export function dedupe<T extends { id: string; sourceUpdatedAt: string }>(rows: T[]): { rows: T[]; duplicates: number } {
  const byId = new Map<string, T>();
  for (const r of rows) {
    const prev = byId.get(r.id);
    if (!prev || Date.parse(r.sourceUpdatedAt) >= Date.parse(prev.sourceUpdatedAt)) byId.set(r.id, r);
  }
  return { rows: [...byId.values()], duplicates: rows.length - byId.size };
}

/** Net amount the bank should receive for a receipt. */
export function expectedNetMinor(r: FinanceRecord): number {
  return r.amountMinor - (r.feesMinor ?? 0) - (r.refundMinor ?? 0);
}

export function receiptState(r: FinanceRecord): ReceiptState {
  switch (r.gatewayStatus) {
    case "failed":
    case "abandoned":
      return "failed";
    case "reversed":
      return "reversed";
    case undefined:
    case "pending":
      return "expected";
  }
  if (r.refundState === "full") return "refunded";
  if (!r.payoutRef) return "gateway";
  if (!r.bankMatched || !r.settledOn) return "paid-out";
  // Matched, but no bank amount recorded: there is nothing to check it against, so review it.
  if (r.bankAmountMinor !== expectedNetMinor(r)) return "mismatch";
  return "settled";
}

/** A mismatch, or money counted as settled that nobody has verified. */
export function needsReview(r: FinanceRecord): boolean {
  if (r.kind !== "receipt") return false;
  const st = receiptState(r);
  return st === "mismatch" || (st === "settled" && r.verification !== "verified");
}

export const RECEIPT_STATE_LABEL: Record<ReceiptState, string> = {
  expected: "Expected",
  failed: "Failed",
  gateway: "Paid at gateway",
  "paid-out": "Paid out, not in bank",
  mismatch: "Amount mismatch",
  settled: "Settled to bank",
  refunded: "Refunded",
  reversed: "Reversed",
};

export type Filters = { brand?: BrandKey | "all"; period?: string /* YYYY-MM or "all" */; includeRestricted?: boolean };

/** Restricted brands (IJSDS) never enter roll-ups unless approved; brand filter narrows further. */
export function inScope<T extends { brand: BrandKey }>(rows: T[], f: Filters, allowedBrands?: Set<BrandKey>): T[] {
  const restricted = new Set(BRANDS.filter((b) => b.restricted).map((b) => b.key));
  return rows.filter((r) => {
    if (allowedBrands && !allowedBrands.has(r.brand)) return false;
    if (f.brand && f.brand !== "all") return r.brand === f.brand;
    return f.includeRestricted || !restricted.has(r.brand);
  });
}

export function inPeriod<T extends { occurredOn: string }>(rows: T[], period?: string): T[] {
  if (!period || period === "all") return rows;
  return rows.filter((r) => r.occurredOn.startsWith(period));
}

export type MoneyByCurrency = Record<string, number>;
const add = (m: MoneyByCurrency, cur: string, v: number) => {
  m[cur] = (m[cur] ?? 0) + v;
};

export type FinanceSummary = {
  settled: MoneyByCurrency; // cash actually in the bank (net)
  gateway: MoneyByCurrency; // paid at gateway, not yet settled
  expected: MoneyByCurrency;
  refunded: MoneyByCurrency;
  expenses: MoneyByCurrency;
  opening: MoneyByCurrency;
  receivables: MoneyByCurrency;
  forecast: MoneyByCurrency;
  unreconciled: { count: number; amount: MoneyByCurrency }; // gateway + paid-out + mismatch
  needsReview: number; // mismatches and unverified receipts
  states: Record<ReceiptState, number>;
};

export function summarise(records: FinanceRecord[]): FinanceSummary {
  const s: FinanceSummary = {
    settled: {},
    gateway: {},
    expected: {},
    refunded: {},
    expenses: {},
    opening: {},
    receivables: {},
    forecast: {},
    unreconciled: { count: 0, amount: {} },
    needsReview: 0,
    states: { expected: 0, failed: 0, gateway: 0, "paid-out": 0, mismatch: 0, settled: 0, refunded: 0, reversed: 0 },
  };
  for (const r of records) {
    if (r.kind === "expense") add(s.expenses, r.currency, r.amountMinor);
    else if (r.kind === "opening") add(s.opening, r.currency, r.amountMinor);
    else if (r.kind === "receivable") add(s.receivables, r.currency, r.amountMinor);
    else if (r.kind === "forecast") add(s.forecast, r.currency, r.amountMinor);
    else {
      const st = receiptState(r);
      s.states[st] += 1;
      if (st === "settled") add(s.settled, r.currency, expectedNetMinor(r));
      else if (st === "expected") add(s.expected, r.currency, r.amountMinor);
      else if (st === "refunded") add(s.refunded, r.currency, r.refundMinor ?? r.amountMinor);
      if (st === "gateway" || st === "paid-out" || st === "mismatch") {
        s.unreconciled.count += 1;
        add(s.unreconciled.amount, r.currency, r.amountMinor);
        if (st !== "mismatch") add(s.gateway, r.currency, r.amountMinor);
      }
      if (needsReview(r)) s.needsReview += 1;
    }
  }
  return s;
}

// ── milestones ───────────────────────────────────────────────────────

export type MilestoneFlag = "done-without-evidence" | "overdue" | "blocked";

export function milestoneFlags(m: Milestone, today: string): MilestoneFlag[] {
  const flags: MilestoneFlag[] = [];
  if (m.stage === "done" && (!m.evidenceUrl || !m.completedOn)) flags.push("done-without-evidence");
  if (m.stage === "blocked") flags.push("blocked");
  if (m.stage !== "done" && m.stage !== "cancelled" && m.targetDate < today) flags.push("overdue");
  return flags;
}

/** "Done" only counts when evidence and a completion date are recorded. */
export function effectiveStage(m: Milestone): Stage | "done-unverified" {
  return m.stage === "done" && (!m.evidenceUrl || !m.completedOn) ? "done-unverified" : m.stage;
}

export function stageCounts(ms: Milestone[]): Record<Stage | "done-unverified", number> {
  const c = { planned: 0, in_progress: 0, blocked: 0, done: 0, cancelled: 0, "done-unverified": 0 };
  for (const m of ms) c[effectiveStage(m)] += 1;
  return c;
}

export function upcoming(ms: Milestone[], today: string, days = 30): Milestone[] {
  const end = new Date(Date.parse(today) + days * 86400000).toISOString().slice(0, 10);
  return ms
    .filter((m) => m.stage !== "done" && m.stage !== "cancelled" && m.targetDate >= today && m.targetDate <= end)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));
}

// ── sources ──────────────────────────────────────────────────────────

/**
 * Stale once an import has missed 1.5× its cadence, or once the data itself has gone
 * unedited too long: reading an abandoned sheet today does not make it current.
 */
export function freshness(src: Pick<SourceEntry, "lastSuccess" | "cadenceHours" | "status"> & Partial<Pick<SourceEntry, "lastEdited" | "maxEditAgeHours">>, now = Date.now()): SourceEntry["status"] {
  if (src.status === "failed" && !src.lastSuccess) return "failed";
  if (!src.lastSuccess) return "stale";
  const ageH = (now - Date.parse(src.lastSuccess)) / 3600000;
  if (ageH > src.cadenceHours * 1.5) return src.status === "failed" ? "failed" : "stale";
  if (src.status !== "failed" && src.lastEdited && src.maxEditAgeHours && now - Date.parse(src.lastEdited) > src.maxEditAgeHours * 3600000) return "stale";
  return src.status;
}
