import Link from "next/link";
import type { Metadata } from "next";
import { requireNexus } from "@/lib/nexus/access";
import { loadRoom } from "@/lib/nexus/data";
import { brandName } from "@/lib/nexus/model";
import { effectiveStatus, inPeriod, inScope, latestFigures, milestoneFlags, pipelineSummary, stageCounts, summarise, upcoming } from "@/lib/nexus/rules";
import { PageHead } from "../../_components/ui";
import { Banners, FilterBar, MoneyPath, NexusTabs, ReportedIncome, SourceStamp, figureValue, fmtDay, isOff, qs, readFilters, todayWAT, visibleSources } from "./_ui";

export const metadata: Metadata = { title: "Nexus" };
export const dynamic = "force-dynamic";

export default async function NexusOverview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requireNexus();
  const f = readFilters(await searchParams, access);
  const room = await loadRoom();
  const today = todayWAT();
  const sources = visibleSources(room.sources, access);

  const scope = { brand: f.brand, period: f.period, includeRestricted: access.canRestricted };
  const ms = inScope(room.milestones, scope, access.brands);
  const fin = inPeriod(inScope(room.finance, scope, access.brands), f.period);
  const sum = summarise(fin);
  const stages = stageCounts(ms);
  const next = upcoming(ms, today, 30);
  const blockers = ms.filter((m) => m.stage === "blocked");
  const overdue = ms.filter((m) => milestoneFlags(m, today).includes("overdue"));
  const periods = [...new Set(room.finance.map((r) => r.occurredOn.slice(0, 7)))].sort().reverse();
  // A list of what exists, not a money roll-up, so it matches the Portfolio page.
  const portfolio = inScope(room.portfolio, { ...scope, includeRestricted: true }, access.brands);
  const live = portfolio.filter((i) => effectiveStatus(i) === "live").length;
  const figures = inScope(room.figures, scope, access.brands);
  const people = latestFigures(figures.filter((x) => x.group === "team")).map((v) => v.now);
  const pipe = pipelineSummary(inScope(room.pipeline, scope, access.brands));
  const cashOff = isOff(room.sources, "finance-reconciliation");
  const workOff = isOff(room.sources, "milestone-register");
  const finLink = (status?: string) => `/nexus/finance${qs({ brand: f.brand, period: f.period, status })}`;
  const msLink = (status?: string) => `/nexus/milestones${qs({ brand: f.brand, status })}`;

  return (
    <>
      <PageHead
        eyebrow="Nexus · Internal data room"
        title="Company overview"
        lede={`${f.brand === "all" ? "All brands" : brandName(f.brand)}${f.period === "all" ? "" : `, ${f.period}`}. Each figure opens the records behind it.`}
      />
      <NexusTabs active="/nexus" f={f} access={access} />
      <Banners devOverride={access.devOverride} sources={sources} />
      <FilterBar action="/nexus" f={f} access={access} periods={periods} />

      {access.canFinance && (
        <section className="block">
          <h2 className="block-title">Money</h2>
          <ReportedIncome rows={figures} withoutIjsds={f.brand === "all" && !access.canRestricted} />
          {latestFigures(figures.filter((x) => x.group === "target" && x.unit === "NGN")).map(({ now }) => (
            <p key={now.id} className="nxr-line">
              {now.label}: <b>{figureValue(now)}</b>. {now.basis}.
            </p>
          ))}
          {cashOff ? <p className="muted">Cash in the bank isn&rsquo;t shown yet: the finance export is not connected.</p> : <MoneyPath sum={sum} link={finLink} />}
        </section>
      )}

      <section className="block">
        <h2 className="block-title">Company</h2>
        <ul className="nxr-tally">
          <li>
            <Link href={`/nexus/portfolio${qs({ brand: f.brand })}`}>
              <b>{portfolio.length}</b> products, services and programmes
            </Link>
          </li>
          <li>
            <Link href={`/nexus/portfolio${qs({ brand: f.brand, status: "live" })}`}>
              <b>{live}</b> checked live
            </Link>
          </li>
          {people.map((p) => (
            <li key={p.id}>
              <span title={`As of ${fmtDay(p.asOf)}`}>
                <b>{p.value}</b> {p.label.toLowerCase()}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {access.canFinance && pipe.total > 0 && (
        <section className="block">
          <h2 className="block-title">School pipeline</h2>
          <ul className="nxr-tally">
            {[
              { status: "all", n: pipe.total, label: "schools listed" },
              { status: "hot", n: pipe.hot, label: "asked for a proposal", due: pipe.hot > pipe.proposalsSent },
              { status: "sent", n: pipe.proposalsSent, label: "proposals sent" },
              { status: "demo", n: pipe.demosBooked, label: "demos booked" },
              { status: "paying", n: pipe.paying, label: "paying, with evidence" },
            ].map((t) => (
              <li key={t.label}>
                <Link href={`/nexus/pipeline${qs({ brand: f.brand, status: t.status })}`} className={t.due ? "is-due" : undefined}>
                  <b>{t.n}</b> {t.label}
                </Link>
              </li>
            ))}
            {latestFigures(figures.filter((x) => x.group === "target" && x.unit === "schools")).map(({ now }) => (
              <li key={now.id}>
                <span>
                  Target: <b>{now.value}</b> {now.label.charAt(0).toLowerCase() + now.label.slice(1)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {workOff && <p className="muted">Product milestones aren&rsquo;t shown yet: the milestone register is not connected.</p>}
      {!workOff && (
      <>
      <section className="block">
        <h2 className="block-title">Product delivery</h2>
        <ul className="nxr-tally">
          {[
            { status: "blocked", n: stages.blocked, label: "blocked", due: stages.blocked > 0 },
            { status: "overdue", n: overdue.length, label: "overdue", due: overdue.length > 0 },
            { status: "in_progress", n: stages.in_progress, label: "in progress" },
            { status: "planned", n: stages.planned, label: "planned" },
            { status: "done", n: stages.done, label: "done, with evidence" },
            { status: "done-unverified", n: stages["done-unverified"], label: "marked done, no evidence", due: stages["done-unverified"] > 0 },
          ].map((t) => (
            <li key={t.status}>
              <Link href={msLink(t.status)} className={t.due ? "is-due" : undefined}>
                <b>{t.n}</b> {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="nxr-split">
        <section className="block">
          <h2 className="block-title">Next 30 days</h2>
          {next.length ? (
            <ul className="nxr-list">
              {next.map((m) => (
                <li key={m.id}>
                  <span className="nxr-list__when mono">{fmtDay(m.targetDate)}</span>
                  <span>
                    <b>{m.title}</b>
                    <span className="muted">
                      {" "}
                      · {brandName(m.brand)} / {m.product} · {m.owner}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Nothing due in the next 30 days.</p>
          )}
        </section>
        <section className="block">
          <h2 className="block-title">Blockers</h2>
          {blockers.length ? (
            <ul className="nxr-list">
              {blockers.map((m) => (
                <li key={m.id}>
                  <span className="nxr-state nxr-state--failed">Blocked</span>
                  <span>
                    <b>{m.title}</b>
                    <span className="muted"> · {m.blocker ?? "No reason recorded"}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No blocked milestones.</p>
          )}
        </section>
      </div>
      </>
      )}

      <SourceStamp sources={sources} />
    </>
  );
}
