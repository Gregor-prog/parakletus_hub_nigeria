/**
 * Server-side loading for Nexus: the source register, Phase 1 manual sources
 * (CSV export URLs), last-known-good retention and freshness. Import only
 * from server code.
 *
 *   NEXUS_MILESTONES_CSV_URL  milestone register export; when empty, milestones.csv in the folder below
 *   NEXUS_FINANCE_CSV_URL     reconciled finance export
 *   NEXUS_REGISTER_URL        a private folder holding portfolio.csv, figures.csv, pipeline.csv and milestones.csv
 *   NEXUS_SOURCE_TOKEN        optional Bearer token for all of them
 *   NEXUS_LOCAL_DIR           development only: the same files in a folder
 *
 * There is no sample data. A source that isn't set up reads "Not connected" and
 * shows nothing.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { readEnv } from "../admin/config";
import type { FinanceRecord, Initiative, Milestone, Opportunity, ReportedFigure, SourceEntry } from "./model.ts";
import { parseCsv, toFigures, toFinance, toInitiatives, toMilestones, toOpportunities, type Parsed } from "./csv.ts";
import { dedupe, freshness } from "./rules.ts";

type Register = Omit<SourceEntry, "mode" | "lastEdited" | "lastSuccess" | "lastAttempt" | "status" | "records" | "rejected" | "duplicates" | "note">;

type SourceName = "milestones" | "finance" | "portfolio" | "figures" | "pipeline";

export const REGISTER: Record<SourceName, Register> = {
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
  portfolio: {
    key: "portfolio-register",
    name: "Portfolio",
    owner: "CEO",
    scope: "Every product, service and programme",
    fields: "Status, owner, market, revenue model, link, roadmap, last checked milestone",
    cadenceHours: 24,
    maxEditAgeHours: 24 * 31,
  },
  figures: {
    key: "reported-figures",
    name: "Reported figures",
    owner: "CEO",
    scope: "Gross figures reported by management, team size and targets",
    fields: "Label, value, what it measures, as-of date. Not reconciled with the bank.",
    cadenceHours: 24,
    maxEditAgeHours: 24 * 31,
  },
  pipeline: {
    key: "sales-pipeline",
    name: "Sales pipeline",
    owner: "School outreach",
    scope: "Schools, partner organisations and other deals",
    fields: "Name, city, stage, dates, next action. No phone numbers, emails or contact names.",
    cadenceHours: 24,
    maxEditAgeHours: 24 * 14,
  },
};

const newest = (rows: { sourceUpdatedAt: string }[]) =>
  rows.length ? new Date(Math.max(...rows.map((r) => Date.parse(r.sourceUpdatedAt)))).toISOString() : undefined;

type Cached<T> = { rows: T[]; at: string; rejected: number; duplicates: number };
const lastGood: Partial<Record<SourceName, Cached<unknown>>> = {};

/** Never on the live site. */
const localDir = () => (process.env.NODE_ENV === "production" ? "" : readEnv("NEXUS_LOCAL_DIR"));

/** Where one register file is: a URL inside the private folder, a file on this computer, or "" when not set up. */
function registerFile(name: string): string {
  const dir = localDir();
  if (dir) return join(dir, name);
  const folder = readEnv("NEXUS_REGISTER_URL");
  return folder ? new URL(name, folder.endsWith("/") ? folder : `${folder}/`).href : "";
}

async function fetchCsv(url: string): Promise<string> {
  if (localDir() && !/^https?:/.test(url)) return readFile(url, "utf8");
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
  which: SourceName,
  envName: string,
  url: string,
  parse: (raw: Record<string, string>[], source: string, at: string) => Parsed<T>,
): Promise<{ rows: T[]; entry: SourceEntry }> {
  const reg = REGISTER[which];
  const now = new Date().toISOString();

  if (!url) {
    return {
      rows: [],
      entry: { ...reg, mode: "off", lastAttempt: now, status: "stale", records: 0, rejected: 0, duplicates: 0, note: `Not connected. Set ${envName} to connect the approved source.` },
    };
  }

  const cache = lastGood[which] as Cached<T> | undefined;
  try {
    const parsed = parse(parseCsv(await fetchCsv(url)), reg.key, now);
    const { rows, duplicates } = dedupe(parsed.rows);
    lastGood[which] = { rows, at: now, rejected: parsed.rejected, duplicates };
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

export type Room = {
  milestones: Milestone[];
  finance: FinanceRecord[];
  portfolio: Initiative[];
  figures: ReportedFigure[];
  pipeline: Opportunity[];
  sources: SourceEntry[];
  loadedAt: string;
};

export async function loadRoom(): Promise<Room> {
  const own = (env: string) => [env, readEnv(env)] as const;
  const shared = (file: string) => ["NEXUS_REGISTER_URL", registerFile(file)] as const;
  const [ms, fin, port, figs, pipe] = await Promise.all([
    load("milestones", ...(readEnv("NEXUS_MILESTONES_CSV_URL") ? own("NEXUS_MILESTONES_CSV_URL") : shared("milestones.csv")), toMilestones),
    load("finance", ...own("NEXUS_FINANCE_CSV_URL"), toFinance),
    load("portfolio", ...shared("portfolio.csv"), toInitiatives),
    load("figures", ...shared("figures.csv"), toFigures),
    load("pipeline", ...shared("pipeline.csv"), toOpportunities),
  ]);
  const sources = [port, figs, pipe, ms, fin].map(({ entry: e }) => ({ ...e, status: e.mode === "off" ? e.status : freshness(e) }));
  return {
    milestones: ms.rows,
    finance: fin.rows,
    portfolio: port.rows,
    figures: figs.rows,
    pipeline: pipe.rows,
    sources,
    loadedAt: new Date().toISOString(),
  };
}
