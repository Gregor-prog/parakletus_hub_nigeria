import Link from "next/link";
import { BRANDS, type BrandKey, type ReportedFigure, type SourceEntry } from "@/lib/nexus/model";
import { latestFigures, type FinanceSummary, type MoneyByCurrency } from "@/lib/nexus/rules";
import type { NexusAccess } from "@/lib/nexus/access";

export type NexusFilters = { brand: BrandKey | "all"; period: string; status: string };

export function readFilters(sp: Record<string, string | string[] | undefined>, access: NexusAccess): NexusFilters {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const b = one("brand");
  const brand = b && access.brands.has(b as BrandKey) ? (b as BrandKey) : "all";
  const p = one("period");
  const period = /^\d{4}-\d{2}$/.test(p) ? p : "all";
  const status = /^[a-z_-]{1,24}$/.test(one("status")) ? one("status") : "all";
  return { brand, period, status };
}

export function qs(f: Partial<NexusFilters>, extra?: Record<string, string>): string {
  const p = new URLSearchParams();
  if (f.brand && f.brand !== "all") p.set("brand", f.brand);
  if (f.period && f.period !== "all") p.set("period", f.period);
  if (f.status && f.status !== "all") p.set("status", f.status);
  for (const [k, v] of Object.entries(extra ?? {})) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
}

const TABS = [
  { href: "/nexus", label: "Overview", finance: false },
  { href: "/nexus/portfolio", label: "Portfolio", finance: false },
  { href: "/nexus/pipeline", label: "Pipeline", finance: true },
  { href: "/nexus/milestones", label: "Product milestones", finance: false },
  { href: "/nexus/finance", label: "Finance", finance: true },
  { href: "/nexus/sources", label: "Sources & sync", finance: false },
];

/** Tabs keep brand and period filters as you move between views. */
export function NexusTabs({ active, f, access }: { active: string; f: NexusFilters; access: NexusAccess }) {
  return (
    <nav className="tabs" aria-label="Nexus views">
      {TABS.filter((t) => !t.finance || access.canFinance).map((t) => (
        <Link key={t.href} href={`${t.href}${qs({ brand: f.brand, period: f.period })}`} className={`tabs__link ${active === t.href ? "is-active" : ""}`} aria-current={active === t.href ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function FilterBar({
  action,
  f,
  access,
  periods,
  statuses,
}: {
  action: string;
  f: NexusFilters;
  access: NexusAccess;
  periods?: string[];
  statuses?: { value: string; label: string }[];
}) {
  const brands = BRANDS.filter((b) => access.brands.has(b.key));
  return (
    <form action={action} method="get" className="nxr-filters" aria-label="Filters">
      <label className="nxr-filter">
        <span>Brand</span>
        <select name="brand" defaultValue={f.brand}>
          <option value="all">All brands (company roll-up)</option>
          {brands.map((b) => (
            <option key={b.key} value={b.key}>
              {b.name}
              {b.restricted ? " (restricted)" : ""}
            </option>
          ))}
        </select>
      </label>
      {periods && (
        <label className="nxr-filter">
          <span>Period</span>
          <select name="period" defaultValue={f.period}>
            <option value="all">All periods</option>
            {periods.map((p) => (
              <option key={p} value={p}>
                {MONTH.format(new Date(`${p}-01T00:00:00Z`))}
              </option>
            ))}
          </select>
        </label>
      )}
      {statuses && (
        <label className="nxr-filter">
          <span>Status</span>
          <select name="status" defaultValue={f.status}>
            <option value="all">Any status</option>
            {statuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      )}
      <button type="submit" className="adm-btn adm-btn--ghost">
        Apply
      </button>
    </form>
  );
}

const STAMP = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Lagos" });

export const MODE_LABEL: Record<SourceEntry["mode"], string> = { manual: "Manual import", connected: "Connected", off: "Not connected" };
export const STATUS_LABEL: Record<SourceEntry["status"], string> = { ok: "Fresh", partial: "Partial", stale: "Stale", failed: "Failed" };

/** "Source · as-of" line every view carries. */
export function SourceStamp({ sources }: { sources: SourceEntry[] }) {
  return (
    <p className="nxr-stamp">
      {sources.map((s, i) => (
        <span key={s.key}>
          {i > 0 && " "}
          <b>{s.name}</b>: {MODE_LABEL[s.mode]}, {s.lastSuccess ? `read ${STAMP.format(new Date(s.lastSuccess))} WAT${s.lastEdited ? `, last edited ${STAMP.format(new Date(s.lastEdited))}` : ""}` : "no successful import yet"}
          {s.mode !== "off" && <span className={`nxr-state nxr-state--${s.status}`}>{STATUS_LABEL[s.status]}</span>}
        </span>
      ))}
    </p>
  );
}

/** One line, not a stack of boxes: the figures below matter more than the caveats. */
export function Banners({ devOverride, sources }: { devOverride: boolean; sources: SourceEntry[] }) {
  const bad = sources.filter((s) => s.mode !== "off" && (s.status === "failed" || s.status === "stale"));
  if (!devOverride && !bad.length) return null;
  return (
    <div className={`nxr-banner ${bad.length ? "is-bad" : ""}`} role={bad.length ? "alert" : "note"}>
      {bad.length > 0 && (
        <p>
          <b>{bad.map((s) => s.name).join(" and ")} may be out of date.</b> See Sources &amp; sync.
        </p>
      )}
      {devOverride && <p>Local preview: this machine has executive access because NEXUS_ACCESS is not set.</p>}
    </div>
  );
}

const CASH_SOURCES = new Set(["finance-reconciliation", "reported-figures", "sales-pipeline"]);

/** Sources this person may know about. */
export function visibleSources(sources: SourceEntry[], access: NexusAccess): SourceEntry[] {
  return access.canFinance ? sources : sources.filter((s) => !CASH_SOURCES.has(s.key));
}

/** The route money takes, left to right. Only the last step is cash. */
export function MoneyPath({ sum, link }: { sum: FinanceSummary; link: (status: string) => string }) {
  const steps = [
    { status: "expected", label: "Expected", m: sum.expected, note: `${sum.states.expected} invoiced or pending` },
    { status: "unreconciled", label: "On its way", m: sum.unreconciled.amount, note: `${sum.unreconciled.count} not yet matched in the bank` },
    { status: "settled", label: "In the bank", m: sum.settled, note: `${sum.states.settled} settled, after fees and refunds` },
  ];
  return (
    <div className="nxr-path">
      <ol>
        {steps.map((s) => (
          <li key={s.status}>
            <Link href={link(s.status)}>
              <span>{s.label}</span>
              <strong>
                <Money m={s.m} empty="₦0" />
              </strong>
              <span>{s.note}</span>
            </Link>
          </li>
        ))}
      </ol>
      <p>
        <Link href={link("expense")}>
          Spent: <b><Money m={sum.expenses} empty="₦0" /></b>
        </Link>
        <Link href={link("review")} className={sum.needsReview ? "is-due" : undefined}>
          To review: <b>{sum.needsReview}</b>
        </Link>
      </p>
    </div>
  );
}

export function money(minor: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 2 }).format(minor / 100);
  } catch {
    return `${currency} ${(minor / 100).toFixed(2)}`;
  }
}

/** Shows each currency separately; never converts or adds across currencies. */
export function Money({ m, empty = "—" }: { m: MoneyByCurrency; empty?: string }) {
  const entries = Object.entries(m).filter(([, v]) => v !== 0);
  if (!entries.length) return <>{empty}</>;
  return (
    <>
      {entries.map(([cur, v], i) => (
        <span key={cur} className="nxr-money">
          {i > 0 && " + "}
          {money(v, cur)}
        </span>
      ))}
    </>
  );
}

export const fmtDay = (d: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

export function todayWAT(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

/** True when this source has no real data, while others do. */
export const isOff = (sources: SourceEntry[], key: string) => sources.some((s) => s.key === key && s.mode === "off");

const COUNT = new Intl.NumberFormat("en-NG");
const NAIRA = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
export const figureValue = (f: Pick<ReportedFigure, "value" | "unit">) => (f.unit === "NGN" ? NAIRA.format(f.value) : `${COUNT.format(f.value)} ${f.unit}`);

/** Income as management reports it. Kept apart from reconciled cash, and never called revenue for a year. */
export function ReportedIncome({ rows, withoutIjsds }: { rows: ReportedFigure[]; withoutIjsds: boolean }) {
  const views = latestFigures(rows.filter((r) => r.group === "revenue" && r.unit === "NGN"));
  if (!views.length) return <p className="muted">No reported income for this brand.</p>;
  const total = views.reduce((t, v) => t + v.now.value, 0);
  return (
    <div className="nxr-income">
      <dl>
        {views.map(({ now, before }) => (
          <div key={now.figure}>
            <dt>
              {now.label}
              <span className="muted">
                {now.basis}, as of {fmtDay(now.asOf)}
                {now.verification !== "verified" && ". Not verified"}
              </span>
              {before.length > 0 && (
                <details>
                  <summary>Earlier figures</summary>
                  {before.map((b) => (
                    <span key={b.id} className="muted">
                      {fmtDay(b.asOf)}: {figureValue(b)}
                    </span>
                  ))}
                </details>
              )}
            </dt>
            <dd>{figureValue(now)}</dd>
          </div>
        ))}
        {views.length > 1 && (
          <div className="is-total">
            <dt>
              Combined gross activity{withoutIjsds ? ", without IJSDS" : ""}
              <span className="muted">These cover different periods, so this is not a yearly total. It is not profit, and it has not been matched to the bank.</span>
            </dt>
            <dd>{NAIRA.format(total)}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
