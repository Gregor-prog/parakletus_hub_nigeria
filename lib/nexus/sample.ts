/**
 * SYNTHETIC records, used only when no source is connected. Invented
 * references and amounts, no payer or manuscript details (brief §3).
 * Every screen shows a "synthetic data" banner while these are in use.
 */
import type { FinanceRecord, Milestone } from "./model.ts";

const T = "2026-12-20T09:00:00Z";
const IMPORTED = "2026-12-22T08:00:00Z";
const m = (sourceId: string, o: Omit<Milestone, "id" | "source" | "sourceId" | "sourceUpdatedAt" | "importedAt" | "verification"> & { verification?: Milestone["verification"] }): Milestone => ({
  id: `sample-milestones:${sourceId}`,
  source: "sample-milestones",
  sourceId,
  sourceUpdatedAt: T,
  importedAt: IMPORTED,
  verification: "verified",
  ...o,
});

export const SAMPLE_MILESTONES: Milestone[] = [
  m("M-101", { brand: "paralearn", product: "RMS", title: "Offline-first result studio", owner: "CTO", targetDate: "2026-12-14", stage: "done", completedOn: "2026-12-14", evidenceUrl: "https://example.org/evidence/m-101", issueRef: "FE#40", deployRef: "deploy-1214" }),
  m("M-102", { brand: "paralearn", product: "RMS", title: "Per-school report card designs", owner: "CTO", targetDate: "2026-12-17", stage: "done", completedOn: "2026-12-17", evidenceUrl: "https://example.org/evidence/m-102" }),
  m("M-103", { brand: "paralearn", product: "CBT", title: "Workspace clean-up tools", owner: "CTO", targetDate: "2026-12-21", stage: "done" }),
  m("M-104", { brand: "paralearn", product: "SabiNote", title: "Termly lesson-note bundles", owner: "Product", targetDate: "2027-01-10", stage: "in_progress" }),
  m("M-105", { brand: "paralearn", product: "RMS", title: "WhatsApp results delivery", owner: "CTO", targetDate: "2027-01-15", stage: "blocked", blocker: "Awaiting release sign-off" }),
  m("M-201", { brand: "publishing", product: "Platform", title: "Client portal and staff desk", owner: "CTO", targetDate: "2027-01-20", stage: "in_progress" }),
  m("M-202", { brand: "publishing", product: "Website", title: "House Press site relaunch", owner: "Product", targetDate: "2026-12-01", stage: "done", completedOn: "2026-12-01", evidenceUrl: "https://example.org/evidence/m-202" }),
  m("M-203", { brand: "publishing", product: "Platform", title: "Author agreement template", owner: "Legal & Compliance", targetDate: "2026-12-15", stage: "blocked", blocker: "Awaiting legal review" }),
  m("M-301", { brand: "gsi", product: "Buildathon", title: "Cohort applications open", owner: "Programmes", targetDate: "2026-12-28", stage: "in_progress" }),
  m("M-401", { brand: "penpal-etta", product: "PenPal × Etta", title: "Pilot scope agreed", owner: "CEO", targetDate: "2027-01-31", stage: "planned" }),
  m("M-501", { brand: "trca", product: "TRCA", title: "Programme plan approved", owner: "CEO", targetDate: "2027-02-14", stage: "planned" }),
  m("M-601", { brand: "ijsds", product: "IJSDS", title: "Issue 2 production schedule", owner: "Editorial", targetDate: "2027-01-05", stage: "in_progress" }),
  m("M-901", { brand: "paralearn", product: "Nexus", title: "Internal data room baseline", owner: "CTO", targetDate: "2027-01-01", stage: "in_progress" }),
];

let n = 0;
const f = (o: Omit<FinanceRecord, "id" | "source" | "sourceId" | "sourceUpdatedAt" | "importedAt" | "entity" | "owner" | "verification"> & { verification?: FinanceRecord["verification"] }): FinanceRecord => {
  const sourceId = `SX-${String(++n).padStart(4, "0")}`;
  return {
    id: `sample-finance:${sourceId}`,
    source: "sample-finance",
    sourceId,
    sourceUpdatedAt: T,
    importedAt: IMPORTED,
    entity: "Parakletus Hub Nigeria",
    owner: "Finance",
    verification: "verified",
    ...o,
  };
};

const settled = (brand: FinanceRecord["brand"], amount: number, on: string, ref: string): FinanceRecord =>
  f({ brand, kind: "receipt", amountMinor: amount, currency: "NGN", reference: ref, occurredOn: on, gatewayStatus: "success", feesMinor: Math.round(amount * 0.015), refundState: "none", payoutRef: `PO-${on}`, bankMatched: true, bankAmountMinor: amount - Math.round(amount * 0.015), settledOn: on });

export const SAMPLE_FINANCE: FinanceRecord[] = [
  f({ brand: "paralearn", kind: "opening", amountMinor: 120_000_000, currency: "NGN", reference: "Opening balance (approved snapshot)", occurredOn: "2026-12-01" }),
  settled("paralearn", 15_000_000, "2026-12-03", "SCH-INV-001"),
  settled("paralearn", 15_000_000, "2026-12-05", "SCH-INV-002"),
  settled("paralearn", 4_500_000, "2026-12-09", "SBN-SUB-014"),
  f({ brand: "paralearn", kind: "receipt", amountMinor: 15_000_000, currency: "NGN", reference: "SCH-INV-003", occurredOn: "2026-12-18", gatewayStatus: "success", feesMinor: 225_000, refundState: "none" }),
  f({ brand: "paralearn", kind: "receipt", amountMinor: 4_500_000, currency: "NGN", reference: "SBN-SUB-015", occurredOn: "2026-12-19", gatewayStatus: "success", feesMinor: 67_500, refundState: "none", payoutRef: "PO-2026-12-20" }),
  f({ brand: "paralearn", kind: "receipt", amountMinor: 4_500_000, currency: "NGN", reference: "SBN-SUB-016", occurredOn: "2026-12-19", gatewayStatus: "failed", refundState: "none" }),
  f({ brand: "paralearn", kind: "receipt", amountMinor: 4_500_000, currency: "NGN", reference: "SBN-SUB-017", occurredOn: "2026-12-20", gatewayStatus: "abandoned", refundState: "none" }),
  settled("publishing", 25_000_000, "2026-12-06", "PUB-ORD-031"),
  f({ brand: "publishing", kind: "receipt", amountMinor: 25_000_000, currency: "NGN", reference: "PUB-ORD-032", occurredOn: "2026-12-11", gatewayStatus: "success", feesMinor: 200_000, refundState: "full", refundMinor: 25_000_000, payoutRef: "PO-2026-12-12" }),
  f({ brand: "publishing", kind: "receipt", amountMinor: 18_000_000, currency: "NGN", reference: "PUB-ORD-033", occurredOn: "2026-12-14", gatewayStatus: "success", feesMinor: 200_000, refundState: "none", payoutRef: "PO-2026-12-15", bankMatched: true, bankAmountMinor: 17_750_000, settledOn: "2026-12-15" }),
  f({ brand: "publishing", kind: "receipt", amountMinor: 12_000_000, currency: "NGN", reference: "PUB-ORD-034", occurredOn: "2026-12-21", gatewayStatus: "pending", refundState: "none" }),
  f({ brand: "gsi", kind: "receipt", amountMinor: 50_000, currency: "USD", reference: "GSI-SPN-002", occurredOn: "2026-12-08", gatewayStatus: "success", feesMinor: 0, refundState: "none", payoutRef: "PO-USD-1208", bankMatched: true, bankAmountMinor: 50_000, settledOn: "2026-12-10" }),
  f({ brand: "ijsds", kind: "receipt", amountMinor: 3_000_000, currency: "NGN", reference: "APC-REDACTED-07", occurredOn: "2026-12-07", gatewayStatus: "success", feesMinor: 45_000, refundState: "none", payoutRef: "PO-2026-12-08", bankMatched: true, bankAmountMinor: 2_955_000, settledOn: "2026-12-08" }),
  f({ brand: "paralearn", kind: "expense", amountMinor: 9_800_000, currency: "NGN", reference: "Cloud hosting (Dec)", occurredOn: "2026-12-02" }),
  f({ brand: "paralearn", kind: "expense", amountMinor: 3_500_000, currency: "NGN", reference: "Messaging credits", occurredOn: "2026-12-10" }),
  f({ brand: "publishing", kind: "expense", amountMinor: 6_000_000, currency: "NGN", reference: "Print proofs", occurredOn: "2026-12-12" }),
  f({ brand: "paralearn", kind: "receivable", amountMinor: 30_000_000, currency: "NGN", reference: "Two school invoices (Jan term)", occurredOn: "2026-12-20" }),
  f({ brand: "paralearn", kind: "forecast", amountMinor: 60_000_000, currency: "NGN", reference: "Jan school renewals (forecast)", occurredOn: "2027-01-15" }),
];
