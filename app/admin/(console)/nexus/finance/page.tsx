import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireNexus } from "@/lib/nexus/access";
import { loadRoom } from "@/lib/nexus/data";
import { brandName, type FinanceRecord, type ReceiptState } from "@/lib/nexus/model";
import { RECEIPT_STATE_LABEL, expectedNetMinor, inPeriod, inScope, needsReview, receiptState, summarise } from "@/lib/nexus/rules";
import { PageHead } from "../../../_components/ui";
import { Banners, FilterBar, MoneyPath, NexusTabs, ReportedIncome, SourceStamp, fmtDay, isOff, money, qs, readFilters } from "../_ui";

export const metadata: Metadata = { title: "Finance · Nexus" };
export const dynamic = "force-dynamic";

const KIND_LABEL: Record<FinanceRecord["kind"], string> = {
  receipt: "Receipt",
  expense: "Expense",
  opening: "Opening balance",
  receivable: "Receivable",
  forecast: "Forecast",
};

const UNRECONCILED = new Set<ReceiptState>(["gateway", "paid-out", "mismatch"]);

function rowStatus(r: FinanceRecord): string {
  return r.kind === "receipt" ? receiptState(r) : r.kind;
}

function matches(r: FinanceRecord, status: string): boolean {
  if (status === "all") return true;
  if (status === "review") return needsReview(r);
  const s = rowStatus(r);
  if (status === "unreconciled") return r.kind === "receipt" && UNRECONCILED.has(s as ReceiptState);
  return s === status;
}

export default async function FinancePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requireNexus();
  if (!access.canFinance) notFound();
  const f = readFilters(await searchParams, access);
  const room = await loadRoom();

  const scoped = inScope(room.finance, { brand: f.brand, includeRestricted: access.canRestricted }, access.brands);
  const periods = [...new Set(scoped.map((r) => r.occurredOn.slice(0, 7)))].sort().reverse();
  const inP = inPeriod(scoped, f.period);
  const sum = summarise(inP);
  const rows = inP.filter((r) => matches(r, f.status)).sort((a, b) => b.occurredOn.localeCompare(a.occurredOn));
  const manyEntities = new Set(scoped.map((r) => r.entity)).size > 1;
  const link = (status: string) => `/nexus/finance${qs({ brand: f.brand, period: f.period, status })}`;
  const src = room.sources.filter((s) => s.key === "finance-reconciliation" || s.key === "reported-figures");
  const off = isOff(room.sources, "finance-reconciliation");
  const reported = inScope(room.figures, { brand: f.brand, includeRestricted: access.canRestricted }, access.brands);

  const statuses = [
    { value: "unreconciled", label: "On its way (any)" },
    { value: "review", label: "To review" },
    ...(Object.keys(RECEIPT_STATE_LABEL) as ReceiptState[]).map((s) => ({ value: s, label: RECEIPT_STATE_LABEL[s] })),
    ...(["expense", "opening", "receivable", "forecast"] as const).map((k) => ({ value: k, label: KIND_LABEL[k] })),
  ];

  return (
    <>
      <PageHead
        eyebrow="Nexus · Internal data room"
        title="Finance"
        lede="Cash counts only when a payout is matched to a bank credit. Failed, abandoned and duplicate payments never count. Currencies are never added together."
      />
      <NexusTabs active="/nexus/finance" f={f} access={access} />
      <Banners devOverride={access.devOverride} sources={src} />
      <FilterBar action="/nexus/finance" f={f} access={access} periods={off ? undefined : periods} statuses={off ? undefined : statuses} />

      <section className="block">
        <h2 className="block-title">Reported by management</h2>
        <ReportedIncome rows={reported} withoutIjsds={f.brand === "all" && !access.canRestricted} />
      </section>

      <h2 className="block-title">Matched to the bank</h2>
      {off ? (
        <p className="muted">The finance export is not connected yet, so there is nothing to compare the reported figures with. See Sources &amp; sync.</p>
      ) : (
      <>
      <MoneyPath sum={sum} link={link} />

      <div className="nxr-chips" aria-label="Receipts by state">
        {(Object.keys(RECEIPT_STATE_LABEL) as ReceiptState[]).map((s) => (
          <Link key={s} href={link(s)} className={`nxr-chip nxr-chip--${s} ${f.status === s ? "is-active" : ""}`}>
            {RECEIPT_STATE_LABEL[s]} <b>{sum.states[s]}</b>
          </Link>
        ))}
      </div>

      <div className="table-wrap">
        <table className="table nxr-table">
          <caption className="sr-only">Finance records</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Brand</th>
              <th scope="col">Reference</th>
              <th scope="col">Type / state</th>
              <th scope="col" className="num">
                Amount
              </th>
              <th scope="col" className="num">
                Net
              </th>
              <th scope="col">Bank match</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="table-empty">
                  No records match these filters.
                </td>
              </tr>
            )}
            {rows.map((r) => {
              const st = rowStatus(r);
              const isReceipt = r.kind === "receipt";
              return (
                <tr key={r.id}>
                  <td className="mono">{fmtDay(r.occurredOn)}</td>
                  <td>
                    {brandName(r.brand)}
                    {manyEntities && <div className="muted">{r.entity}</div>}
                  </td>
                  <td className="mono nxr-ref">
                    {r.reference}
                    {r.verification !== "verified" && <div className="danger">Unverified</div>}
                  </td>
                  <td>{isReceipt ? <span className={`nxr-chip nxr-chip--${st}`}>{RECEIPT_STATE_LABEL[st as ReceiptState]}</span> : KIND_LABEL[r.kind]}</td>
                  <td className="num mono">{money(r.amountMinor, r.currency)}</td>
                  <td className="num mono">
                    {isReceipt && (r.feesMinor || r.refundMinor) ? money(expectedNetMinor(r), r.currency) : <span className="muted">—</span>}
                    {isReceipt && r.refundMinor ? <div className="muted">refund {money(r.refundMinor, r.currency)}</div> : null}
                  </td>
                  <td className="mono">
                    {r.payoutRef ?? <span className="muted">—</span>}
                    {r.settledOn && <div className="muted">{fmtDay(r.settledOn)}</div>}
                    {st === "mismatch" && r.bankAmountMinor !== undefined && <div className="danger">bank {money(r.bankAmountMinor, r.currency)}</div>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </>
      )}
      <SourceStamp sources={src} />
    </>
  );
}
