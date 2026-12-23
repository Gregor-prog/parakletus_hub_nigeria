/**
 * Server-side loading for Nexus: the source register, Phase 1 manual sources
 * (CSV export URLs), last-known-good retention and freshness. Import only
 * from server code.
 *
 *   NEXUS_MILESTONES_CSV_URL  milestone register export (one approved register)
 *   NEXUS_FINANCE_CSV_URL     reconciled finance export
 *   NEXUS_SOURCE_TOKEN        optional Bearer token for both URLs
 *
 * With neither set, Nexus shows SYNTHETIC sample records and says so.
 */
import { readEnv } from "../admin/config";
import type { FinanceRecord, Milestone, SourceEntry } from "./model.ts";
import { parseCsv, toFinance, toMilestones, type Parsed } from "./csv.ts";
import { dedupe, freshness } from "./rules.ts";
import { SAMPLE_FINANCE, SAMPLE_MILESTONES } from "./sample.ts";

type Register = Omit<SourceEntry, "mode" | "lastEdited" | "lastSuccess" | "lastAttempt" | "status" | "records" | "rejected" | "duplicates" | "note">;

export const REGISTER: Record<"milestones" | "finance", Register> = {
  milestones: {
    key: "milestone-register",
    name: "Milestone register",
    owner: "CTO (Admin/CX keeps it complete)",
    scope: "Dated product milestones for every brand",
    fields: "ID, brand, product, title, owner, target date, stage, blocker, completion date, evidence link",
    cadenceHours: 24,
    maxEditAgeHours: 24 * 7,
  },
  finance: {
    key: "finance-reconciliation",
    name: "Finance reconciliation",
    owner: "Named finance reconciler (to confirm)",
    scope: "Receipts, expenses, opening balance, receivables, forecasts",
    fields: "Amounts in minor units, gateway status, fees, refunds, payout ref, bank match, settlement date. No payer details.",
    cadenceHours: 24 * 7,
    maxEditAgeHours: 24 * 14,
  },
};

const newest = (rows: { sourceUpdatedAt: string }[]) =>
  rows.length ? new Date(Math.max(...rows.map((r) => Date.parse(r.sourceUpdatedAt)))).toISOString() : undefined;

type Cached<T> = { rows: T[]; at: string; rejected: number; duplicates: number };
const lastGood: { milestones?: Cached<Milestone>; finance?: Cached<FinanceRecord> } = {};

async function fetchCsv(url: string): Promise<string> {
  const token = readEnv("NEXUS_SOURCE_TOKEN");
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`the source answered HTTP ${res.status}`);
  return res.text();
}

async function load<T extends { id: string; sourceUpdatedAt: string }>(
  which: "milestones" | "finance",
  envName: string,
  parse: (raw: Record<string, string>[], source: string, at: string) => Parsed<T>,
  sample: T[],
): Promise<{ rows: T[]; entry: SourceEntry }> {
  const reg = REGISTER[which];
  const now = new Date().toISOString();
  const url = readEnv(envName);

  if (!url) {
    return {
      rows: sample,
      entry: { ...reg, mode: "sample", lastSuccess: now, lastAttempt: now, status: "ok", records: sample.length, rejected: 0, duplicates: 0, note: `Synthetic sample. Set ${envName} to connect the approved source.` },
    };
  }

  const cache = lastGood[which] as Cached<T> | undefined;
  try {
    const parsed = parse(parseCsv(await fetchCsv(url)), reg.key, now);
    const { rows, duplicates } = dedupe(parsed.rows);
    (lastGood as Record<string, Cached<T>>)[which] = { rows, at: now, rejected: parsed.rejected, duplicates };
    const status = parsed.rejected > 0 ? "partial" : "ok";
    return {
      rows,
      entry: {
        ...reg,
        mode: "manual",
        lastSuccess: now,
        lastAttempt: now,
        lastEdited: newest(rows),
        status,
        records: rows.length,
        rejected: parsed.rejected,
        duplicates,
        note: parsed.rejected ? `${parsed.rejected} row(s) failed validation and were left out.` : undefined,
      },
    };
  } catch (e) {
    // Keep last-known-good figures; surface the failure without secrets.
    const note = `Last refresh failed (${(e as Error).message}). ${cache ? "Showing the last good import." : "No earlier import on this server."}`;
    const entry: SourceEntry = {
      ...reg,
      mode: "manual",
      lastSuccess: cache?.at,
      lastEdited: cache && newest(cache.rows),
      lastAttempt: now,
      status: "failed",
      records: cache?.rows.length ?? 0,
      rejected: cache?.rejected ?? 0,
      duplicates: cache?.duplicates ?? 0,
      note,
    };
    return { rows: cache?.rows ?? [], entry };
  }
}

export type Room = { milestones: Milestone[]; finance: FinanceRecord[]; sources: SourceEntry[]; synthetic: boolean; loadedAt: string };

export async function loadRoom(): Promise<Room> {
  const [ms, fin] = await Promise.all([
    load("milestones", "NEXUS_MILESTONES_CSV_URL", toMilestones, SAMPLE_MILESTONES),
    load("finance", "NEXUS_FINANCE_CSV_URL", toFinance, SAMPLE_FINANCE),
  ]);
  const sources = [ms.entry, fin.entry].map((e) => ({ ...e, status: freshness(e) }));
  return {
    milestones: ms.rows,
    finance: fin.rows,
    sources,
    synthetic: sources.some((s) => s.mode === "sample"),
    loadedAt: new Date().toISOString(),
  };
}
