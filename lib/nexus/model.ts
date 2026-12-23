/**
 * Nexus internal data room: data contract (see docs/nexus/README.md, "Data dictionary").
 * Pure types and constants. No imports, so node:test can load it directly.
 */

export type BrandKey = "paralearn" | "penpal-etta" | "publishing" | "trca" | "gsi" | "ijsds";

export const BRANDS: { key: BrandKey; name: string; includes?: string; restricted?: boolean }[] = [
  { key: "paralearn", name: "ParaLearn", includes: "CBT, RMS, SabiNote" },
  { key: "penpal-etta", name: "PenPal × Etta" },
  { key: "publishing", name: "Parakletus Publishing" },
  { key: "trca", name: "TRCA" },
  { key: "gsi", name: "Global South Index" },
  // Kept separate: excluded from company roll-ups unless explicitly approved.
  { key: "ijsds", name: "IJSDS", restricted: true },
];

export const brandName = (k: string) => BRANDS.find((b) => b.key === k)?.name ?? k;
export const isBrand = (k: string): k is BrandKey => BRANDS.some((b) => b.key === k);

export type Verification = "verified" | "unverified";

/** Fields every record carries. */
type Common = {
  /** `${source}:${sourceId}`: the idempotency key. */
  id: string;
  source: string; // source register key, e.g. "milestone-register"
  sourceId: string; // stable ID in that source
  brand: BrandKey;
  owner: string;
  sourceUpdatedAt: string; // ISO, from the source
  importedAt: string; // ISO, when Nexus read it
  verification: Verification;
  evidenceUrl?: string; // shown only to people who can already open the source
};

export const STAGES = ["planned", "in_progress", "blocked", "done", "cancelled"] as const;
export type Stage = (typeof STAGES)[number];

export type Milestone = Common & {
  product: string;
  title: string;
  targetDate: string; // YYYY-MM-DD
  stage: Stage;
  blocker?: string;
  completedOn?: string; // YYYY-MM-DD, required with evidence for "done"
  issueRef?: string; // issue and deployment are linked to ONE milestone
  deployRef?: string;
};

export type FinanceKind = "receipt" | "expense" | "opening" | "receivable" | "forecast";
export type GatewayStatus = "pending" | "success" | "failed" | "abandoned" | "reversed";
export type RefundState = "none" | "partial" | "full";

export type FinanceRecord = Common & {
  entity: string; // legal entity
  kind: FinanceKind;
  amountMinor: number; // integer, minor units (kobo, cents)
  currency: string; // ISO 4217
  reference: string; // receipt / invoice reference (no payer details)
  occurredOn: string; // YYYY-MM-DD
  gatewayStatus?: GatewayStatus; // receipts only
  feesMinor?: number;
  refundMinor?: number;
  refundState?: RefundState;
  payoutRef?: string; // gateway payout batch
  bankMatched?: boolean; // payout matched to a bank credit
  bankAmountMinor?: number; // the bank credit attributed to this receipt
  settledOn?: string; // YYYY-MM-DD bank credit date
};

/** Where a receipt is in the money journey. Only "settled" counts as cash. */
export type ReceiptState =
  | "expected" // invoiced or pending at the gateway
  | "failed" // failed or abandoned: never cash
  | "gateway" // gateway says success; no payout yet
  | "paid-out" // in a payout batch; not matched to the bank
  | "mismatch" // matched, but amounts disagree: needs review
  | "settled" // payout matched to a bank credit
  | "refunded" // fully refunded
  | "reversed"; // charged back / reversed

export type SourceMode = "manual" | "connected" | "sample";
export type SourceStatus = "ok" | "partial" | "stale" | "failed";

export type SourceEntry = {
  key: string;
  name: string;
  owner: string;
  scope: string; // canonical scope
  fields: string; // permitted fields
  cadenceHours: number; // expected refresh cadence
  maxEditAgeHours: number; // older than this with no edit means nobody is keeping it
  mode: SourceMode;
  lastSuccess?: string; // ISO
  lastAttempt: string; // ISO
  lastEdited?: string; // ISO: newest updated_at in the data itself
  status: SourceStatus;
  records: number;
  rejected: number; // rows that failed validation
  duplicates: number; // rows dropped as replays
  note?: string; // safe, non-technical message
};
