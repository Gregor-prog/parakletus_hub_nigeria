import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadSnapshot } from "@/lib/dataroom/snapshot";
import { requireNexus } from "@/lib/nexus/access";
import { loadRoom } from "@/lib/nexus/data";
import { PIPELINE_STAGES, type Opportunity } from "@/lib/nexus/model";
import { effectivePipelineStage, inScope, latestFigures, pipelineSummary } from "@/lib/nexus/rules";
import { PageHead } from "../../../_components/ui";
import { Banners, FilterBar, NexusTabs, SourceStamp, fmtDay, qs, readFilters, todayWAT } from "../_ui";

export const metadata: Metadata = { title: "Pipeline · Nexus" };
export const dynamic = "force-dynamic";

const STAGE: Record<string, string> = {
  prospect: "Prospect",
  qualification: "Qualification",
  proposal: "Proposal",
  demo: "Demo",
  negotiation: "Negotiation",
  signed: "Signed",
  onboarding: "Onboarding",
  paying: "Paying",
  unconfirmed: "Stage to confirm",
  excluded: "Not pursuing",
  unproven: "Closed, no evidence",
};
const TIER: Record<string, string> = { hot: "Asked for a proposal", warm: "Called, some interest", new: "Not contacted yet", check: "Contact details to confirm" };

function matches(o: Opportunity, status: string): boolean {
  if (status === "all") return true;
  if (status === "sent") return !!o.proposalSentOn;
  if (status === "demo") return !!o.demoOn;
  if (status in TIER) return o.tier === status && o.stage !== "excluded";
  return effectivePipelineStage(o) === status;
}

export default async function PipelinePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requireNexus();
  if (!access.canFinance) notFound();
  const f = readFilters(await searchParams, access);
  const [room, { snapshot }] = await Promise.all([loadRoom(), loadSnapshot()]);
  const src = room.sources.filter((s) => s.key === "sales-pipeline");
  const today = todayWAT();

  // Listing a restricted brand is not a roll-up: anyone granted the brand sees its rows.
  const all = inScope(room.pipeline, { brand: f.brand, includeRestricted: true }, access.brands);
  const sum = pipelineSummary(all);
  const schools = all
    .filter((o) => o.kind === "school" && matches(o, f.status))
    .sort((a, b) => (b.tier === "hot" ? 1 : 0) - (a.tier === "hot" ? 1 : 0) || (a.nextOn ?? "9999").localeCompare(b.nextOn ?? "9999") || a.name.localeCompare(b.name));
  const deals = all.filter((o) => o.kind === "deal");
  const partners = all.filter((o) => o.kind === "partner");
  const target = latestFigures(inScope(room.figures, { brand: f.brand }, access.brands).filter((x) => x.group === "target" && x.unit === "schools"))[0]?.now;
  const link = (status: string) => `/nexus/pipeline${qs({ brand: f.brand, status })}`;
  const shown = snapshot.status === "approved" ? snapshot.pipeline : undefined;

  return (
    <>
      <PageHead
        eyebrow="Nexus · Internal data room"
        title="Pipeline"
        lede="Who might buy, and how far each has gone. A deal counts as signed or paying only with evidence. Contact details stay in the outreach spreadsheet."
      />
      <NexusTabs active="/nexus/pipeline" f={f} access={access} />
      <Banners devOverride={access.devOverride} sources={src} />

      <section className="block">
        <h2 className="block-title">Schools</h2>
        <ol className="nxr-stages">
          {PIPELINE_STAGES.map((s) => (
            <li key={s} className={sum.reached[s] ? undefined : "is-empty"}>
              <Link href={link(s)} aria-current={f.status === s ? "true" : undefined}>
                <b>{sum.reached[s]}</b>
                <span>{STAGE[s]}</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="nxr-line">
          {sum.total} schools: {sum.byCity.map(([c, n]) => `${n} in ${c}`).join(", ")}. {sum.called} called, {sum.namedContacts} with a named contact, {sum.excluded} left out. {sum.proposalsSent} proposals sent and{" "}
          {sum.demosBooked} demos booked.
          {target && ` Target: ${target.value} ${target.label.toLowerCase()}.`}
        </p>
        <div className="nxr-chips" aria-label="Schools by interest">
          {(["hot", "warm", "new", "check"] as const).map((t) => (
            <Link key={t} href={link(t)} className={`nxr-chip nxr-chip--${t} ${f.status === t ? "is-active" : ""}`}>
              {TIER[t]} <b>{{ hot: sum.hot, warm: sum.warm, new: sum.fresh, check: sum.check }[t]}</b>
            </Link>
          ))}
          {f.status !== "all" && (
            <Link href={link("all")} className="nxr-chip">
              Show all
            </Link>
          )}
        </div>
      </section>

      <FilterBar
        action="/nexus/pipeline"
        f={f}
        access={access}
        statuses={[...Object.entries(TIER), ...Object.entries(STAGE), ["sent", "Proposal sent"], ["demo", "Demo booked"]].filter(([k], i, l) => l.findIndex(([x]) => x === k) === i).map(([value, label]) => ({ value, label }))}
      />

      <div className="table-wrap">
        <table className="table nxr-table">
          <caption className="sr-only">Schools in the pipeline</caption>
          <thead>
            <tr>
              <th scope="col">School</th>
              <th scope="col">Stage</th>
              <th scope="col">Last call</th>
              <th scope="col">Next step</th>
              <th scope="col">Planned for</th>
            </tr>
          </thead>
          <tbody>
            {schools.length === 0 && (
              <tr>
                <td colSpan={5} className="table-empty">
                  No schools match these filters.
                </td>
              </tr>
            )}
            {schools.map((o) => (
              <tr key={o.id}>
                <td>
                  <b>{o.name}</b>
                  <div className="muted">
                    {o.city}, <span className="mono">{o.sourceId}</span>
                  </div>
                </td>
                <td>
                  {STAGE[effectivePipelineStage(o)]}
                  {o.tier && o.stage !== "excluded" && <div className="muted">{TIER[o.tier]}</div>}
                </td>
                <td className="mono">{o.calledOn ? fmtDay(o.calledOn) : <span className="muted">None</span>}</td>
                <td>{o.nextAction ?? <span className="muted">None</span>}</td>
                <td className="mono">
                  {o.nextOn ? fmtDay(o.nextOn) : <span className="muted">Not set</span>}
                  {o.nextOn && o.nextOn < today && <div className="danger">Overdue</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="nxr-split">
        <section className="block">
          <h2 className="block-title">Other deals</h2>
          <p className="muted">None of these is closed or counted as income.</p>
          <ul className="nxr-list nxr-list--deals">
            {deals.map((o) => (
              <li key={o.id}>
                <span>
                  <b>{o.name}</b>
                  {o.note && <span className="muted">{o.note}</span>}
                </span>
                <span className={`nxr-chip nxr-chip--${effectivePipelineStage(o)}`}>{STAGE[effectivePipelineStage(o)]}</span>
              </li>
            ))}
            {!deals.length && <li>None recorded.</li>}
          </ul>
        </section>
        <section className="block">
          <h2 className="block-title">Partner organisations</h2>
          <p className="muted">Approached separately from schools.</p>
          <ul className="nxr-list nxr-list--deals">
            {partners.map((o) => (
              <li key={o.id}>
                <span>
                  <b>{o.name}</b>
                  <span className="muted">{o.city}</span>
                </span>
                <span className="nxr-chip">{STAGE[effectivePipelineStage(o)]}</span>
              </li>
            ))}
            {!partners.length && <li>None recorded.</li>}
          </ul>
        </section>
      </div>

      <section className="block">
        <h2 className="block-title">What investors see</h2>
        <p className="nxr-line">
          {shown
            ? `Totals only, approved as of ${fmtDay(shown.asOf)}: ${shown.stages.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(", ")}. If the numbers above have moved on, approve a new snapshot.`
            : "Nothing about the pipeline yet. It appears after the next approved snapshot, as totals with no school names."}
        </p>
      </section>

      <SourceStamp sources={src} />
    </>
  );
}
