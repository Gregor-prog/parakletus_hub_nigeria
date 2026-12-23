/**
 * Acceptance tests from the Nexus brief §6, on synthetic data.
 * Run: pnpm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { FinanceRecord, Milestone } from "./model.ts";
import { parseCsv, toFinance, toMilestones } from "./csv.ts";
import { dedupe, effectiveStage, freshness, inScope, milestoneFlags, receiptState, summarise, upcoming } from "./rules.ts";

const base = {
  source: "paystack-export",
  brand: "paralearn" as const,
  owner: "Finance",
  importedAt: "2026-12-20T10:00:00Z",
  verification: "verified" as const,
  entity: "Parakletus Hub Nigeria Ltd",
  kind: "receipt" as const,
  currency: "NGN",
  occurredOn: "2026-12-10",
};

function receipt(sourceId: string, over: Partial<FinanceRecord> = {}): FinanceRecord {
  return {
    ...base,
    id: `${base.source}:${sourceId}`,
    sourceId,
    reference: `INV-${sourceId}`,
    amountMinor: 5_000_000, // ₦50,000.00
    feesMinor: 75_000,
    gatewayStatus: "success",
    payoutRef: "PO-1",
    bankMatched: true,
    bankAmountMinor: 4_925_000,
    settledOn: "2026-12-12",
    sourceUpdatedAt: "2026-12-12T09:00:00Z",
    ...over,
  };
}

test("2. two receipts from the same payer with different IDs each appear once", () => {
  const a = receipt("T1");
  const b = receipt("T2");
  const { rows, duplicates } = dedupe([a, b]);
  assert.equal(rows.length, 2);
  assert.equal(duplicates, 0);
});

test("2. replaying a receipt does not change totals", () => {
  const once = summarise(dedupe([receipt("T1"), receipt("T2")]).rows);
  const replayed = dedupe([receipt("T1"), receipt("T2"), receipt("T1"), receipt("T2")]);
  assert.equal(replayed.duplicates, 2);
  assert.deepEqual(summarise(replayed.rows), once);
  assert.equal(once.settled.NGN, 2 * 4_925_000);
});

test("2. only a receipt matched through payout to bank credit counts as settled", () => {
  const settled = receipt("S");
  const atGateway = receipt("G", { payoutRef: undefined, bankMatched: false, settledOn: undefined, bankAmountMinor: undefined });
  const paidOut = receipt("P", { bankMatched: false, settledOn: undefined, bankAmountMinor: undefined });
  assert.equal(receiptState(settled), "settled");
  assert.equal(receiptState(atGateway), "gateway");
  assert.equal(receiptState(paidOut), "paid-out"); // unmatched payout
  const s = summarise([settled, atGateway, paidOut]);
  assert.equal(s.settled.NGN, 4_925_000);
  assert.equal(s.unreconciled.count, 2);
});

test("2. failed, abandoned and reversed payments are never cash", () => {
  const s = summarise([
    receipt("F", { gatewayStatus: "failed" }),
    receipt("A", { gatewayStatus: "abandoned" }),
    receipt("R", { gatewayStatus: "reversed" }),
  ]);
  assert.equal(s.settled.NGN, undefined);
  assert.equal(s.states.failed, 2);
  assert.equal(s.states.reversed, 1);
});

test("2. refunds: full refund leaves settled cash, partial refund nets off", () => {
  const full = receipt("RF", { refundState: "full", refundMinor: 5_000_000 });
  const partial = receipt("RP", { refundState: "partial", refundMinor: 1_000_000, bankAmountMinor: 3_925_000 });
  assert.equal(receiptState(full), "refunded");
  assert.equal(receiptState(partial), "settled");
  const s = summarise([full, partial]);
  assert.equal(s.settled.NGN, 3_925_000);
  assert.equal(s.refunded.NGN, 5_000_000);
});

test("2. amount mismatch between expected net and bank credit is held for review", () => {
  const r = receipt("M", { bankAmountMinor: 4_900_000 });
  assert.equal(receiptState(r), "mismatch");
  const s = summarise([r]);
  assert.equal(s.settled.NGN, undefined);
  assert.equal(s.needsReview, 1);
});

test("2. currencies are totalled separately, never mixed", () => {
  const usd = receipt("U", { currency: "USD", amountMinor: 10_000, feesMinor: 0, bankAmountMinor: 10_000 });
  const s = summarise([receipt("N"), usd]);
  assert.equal(s.settled.NGN, 4_925_000);
  assert.equal(s.settled.USD, 10_000);
});

test("4. company roll-up excludes restricted IJSDS records unless approved", () => {
  const rows = [receipt("P1"), receipt("J1", { brand: "ijsds" })];
  assert.equal(inScope(rows, { brand: "all" }).length, 1);
  assert.equal(inScope(rows, { brand: "all", includeRestricted: true }).length, 2);
  assert.equal(inScope(rows, { brand: "ijsds" }).length, 1); // explicit drill-down by someone allowed
  assert.equal(inScope(rows, { brand: "all" }, new Set(["publishing"])).length, 0); // brand visibility
});

const ms = (over: Partial<Milestone>): Milestone => ({
  id: "milestone-register:M1",
  source: "milestone-register",
  sourceId: "M1",
  brand: "paralearn",
  owner: "CTO",
  sourceUpdatedAt: "2026-12-20T08:00:00Z",
  importedAt: "2026-12-20T10:00:00Z",
  verification: "verified",
  product: "RMS",
  title: "Offline result studio",
  targetDate: "2026-12-30",
  stage: "in_progress",
  ...over,
});

test("1. a changed milestone appears once with its latest owner and status", () => {
  const before = ms({ stage: "in_progress", owner: "CTO" });
  const after = ms({ stage: "blocked", owner: "PM", blocker: "Awaiting school data", sourceUpdatedAt: "2026-12-21T08:00:00Z" });
  const { rows } = dedupe([before, after]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].stage, "blocked");
  assert.equal(rows[0].owner, "PM");
});

test("done needs evidence; overdue and blocked are flagged", () => {
  assert.equal(effectiveStage(ms({ stage: "done" })), "done-unverified");
  assert.equal(effectiveStage(ms({ stage: "done", completedOn: "2026-12-19", evidenceUrl: "https://github.com/x/y/pull/1" })), "done");
  assert.deepEqual(milestoneFlags(ms({ targetDate: "2026-12-01" }), "2026-12-20"), ["overdue"]);
  assert.deepEqual(upcoming([ms({}), ms({ id: "b", targetDate: "2027-03-01" })], "2026-12-20").length, 1);
});

test("3. a failed feed keeps its last good run but shows stale/failed", () => {
  const now = Date.parse("2026-12-22T12:00:00Z");
  assert.equal(freshness({ lastSuccess: "2026-12-22T06:00:00Z", cadenceHours: 24, status: "ok" }, now), "ok");
  assert.equal(freshness({ lastSuccess: "2026-12-19T06:00:00Z", cadenceHours: 24, status: "ok" }, now), "stale");
  assert.equal(freshness({ lastSuccess: "2026-12-19T06:00:00Z", cadenceHours: 24, status: "failed" }, now), "failed");
  assert.equal(freshness({ lastSuccess: undefined, cadenceHours: 24, status: "failed" }, now), "failed");
});

test("a settled receipt needs a bank amount that agrees", () => {
  const row = "f1,paralearn,receipt,10000,NGN,2026-12-01,success,PO-1,yes,2026-12-02,2026-12-02T09:00:00Z";
  const head = "source_id,brand,kind,amount_minor,currency,occurred_on,gateway_status,payout_ref,bank_matched,settled_on,updated_at";
  const [noAmount] = toFinance(parseCsv(`${head}\n${row}`), "t", "2026-12-03T00:00:00Z").rows;
  assert.equal(receiptState(noAmount), "mismatch");
  assert.equal(receiptState({ ...noAmount, bankAmountMinor: 10000 }), "settled");
});

test("a sign-in page or empty file is refused, never read as zero records", () => {
  assert.throws(() => toFinance(parseCsv("<!doctype html><html>Sign in</html>"), "t", "2026-12-03T00:00:00Z"), /the file/);
  assert.throws(() => toFinance(parseCsv("<!doctype html>\n<html>Sign in</html>"), "t", "2026-12-03T00:00:00Z"), /the file/);
  assert.throws(() => toMilestones(parseCsv(""), "t", "2026-12-03T00:00:00Z"), /the file/);
});

test("a sheet nobody has edited is stale even when it was read just now", () => {
  const now = Date.parse("2026-12-23T12:00:00Z");
  const src = { lastSuccess: "2026-12-23T12:00:00Z", cadenceHours: 24, maxEditAgeHours: 168, status: "ok" as const };
  assert.equal(freshness({ ...src, lastEdited: "2026-12-20T12:00:00Z" }, now), "ok");
  assert.equal(freshness({ ...src, lastEdited: "2026-11-01T12:00:00Z" }, now), "stale");
});
