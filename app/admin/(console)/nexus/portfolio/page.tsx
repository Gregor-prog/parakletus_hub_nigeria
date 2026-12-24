import type { Metadata } from "next";
import { requireNexus } from "@/lib/nexus/access";
import { loadRoom } from "@/lib/nexus/data";
import { INITIATIVE_STATUSES, brandName, type InitiativeStatus } from "@/lib/nexus/model";
import { effectiveStatus, inScope, initiativeGaps } from "@/lib/nexus/rules";
import { PageHead } from "../../../_components/ui";
import { Banners, FilterBar, NexusTabs, SourceStamp, fmtDay, readFilters } from "../_ui";

export const metadata: Metadata = { title: "Portfolio · Nexus" };
export const dynamic = "force-dynamic";

const LABEL: Record<InitiativeStatus | "live-unchecked", string> = {
  live: "Live",
  "live-unchecked": "Live, not checked",
  pilot: "Pilot",
  building: "In development",
  proposed: "Proposed",
  internal: "Internal service",
  unconfirmed: "To confirm",
};
const ORDER = ["live", "live-unchecked", "pilot", "building", "proposed", "unconfirmed", "internal"];

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requireNexus();
  const f = readFilters(await searchParams, access);
  const room = await loadRoom();
  const src = room.sources.filter((s) => s.key === "portfolio-register");
  // Listing a restricted brand is not a roll-up: anyone granted the brand sees its row.
  const all = inScope(room.portfolio, { brand: f.brand, includeRestricted: true }, access.brands);
  const rows = all
    .filter((i) => f.status === "all" || effectiveStatus(i) === f.status)
    .sort((a, b) => ORDER.indexOf(effectiveStatus(a)) - ORDER.indexOf(effectiveStatus(b)));

  return (
    <>
      <PageHead eyebrow="Nexus · Internal data room" title="Portfolio" lede="Every product, service and programme. Something counts as live only after a person has opened it and recorded that." />
      <NexusTabs active="/nexus/portfolio" f={f} access={access} />
      <Banners devOverride={access.devOverride} sources={src} />
      <FilterBar action="/nexus/portfolio" f={f} access={access} statuses={[...INITIATIVE_STATUSES, "live-unchecked" as const].map((s) => ({ value: s, label: LABEL[s] }))} />

      <div className="nxr-port">
        {rows.length === 0 && <p className="table-empty">Nothing matches these filters.</p>}
        {rows.map((i) => {
          const st = effectiveStatus(i);
          const gaps = initiativeGaps(i);
          return (
            <article key={i.id}>
              <header>
                <h2>{i.name}</h2>
                <span className={`nxr-chip nxr-chip--${st}`}>{LABEL[st]}</span>
                {i.link && (
                  <a className="table__link" href={i.link} target="_blank" rel="noopener noreferrer">
                    {i.link.replace(/^https:\/\//, "").replace(/\/$/, "")} ↗
                  </a>
                )}
                {brandName(i.brand) !== i.name && <span className="muted">{brandName(i.brand)}</span>}
              </header>
              <dl>
                {[
                  ["Owner", i.owner === "To confirm" ? undefined : i.owner],
                  ["For", i.market],
                  ["Earns from", i.revenueModel],
                  ["Next", i.roadmap],
                  [i.verification === "verified" ? "Last verified milestone" : "Latest milestone, not verified", i.milestone && `${i.milestone}${i.milestoneOn ? `, ${fmtDay(i.milestoneOn)}` : ""}`],
                ].map(
                  ([k, v]) =>
                    v && (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ),
                )}
              </dl>
              {i.note && <p>{i.note}</p>}
              {gaps.length > 0 && <p className="nxr-gap">Still needed: {gaps.join(", ")}.</p>}
            </article>
          );
        })}
      </div>
      <SourceStamp sources={src} />
    </>
  );
}
