import type { Metadata } from "next";
import { requireNexus } from "@/lib/nexus/access";
import { loadRoom } from "@/lib/nexus/data";
import { STAGES, brandName } from "@/lib/nexus/model";
import { effectiveStage, inScope, milestoneFlags, stageCounts } from "@/lib/nexus/rules";
import { PageHead } from "../../../_components/ui";
import { Banners, FilterBar, NexusTabs, SourceStamp, fmtDay, isOff, readFilters, todayWAT } from "../_ui";

export const metadata: Metadata = { title: "Product milestones · Nexus" };
export const dynamic = "force-dynamic";

const STAGE_LABEL: Record<string, string> = {
  planned: "Planned",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Done",
  cancelled: "Cancelled",
  "done-unverified": "Done (no evidence)",
};

export default async function MilestonesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requireNexus();
  const f = readFilters(await searchParams, access);
  const room = await loadRoom();
  const today = todayWAT();

  const all = inScope(room.milestones, { brand: f.brand, includeRestricted: access.canRestricted }, access.brands);
  const counts = stageCounts(all);
  const rows = all
    .filter((m) => f.status === "all" || (f.status === "overdue" ? milestoneFlags(m, today).includes("overdue") : effectiveStage(m) === f.status))
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  return (
    <>
      <PageHead eyebrow="Nexus · Internal data room" title="Product milestones" lede="One approved register. Done means done with evidence; an issue and its deployment count as one milestone." />
      <NexusTabs active="/nexus/milestones" f={f} access={access} />
      <Banners devOverride={access.devOverride} sources={room.sources.filter((s) => s.key === "milestone-register")} />
      <FilterBar
        action="/nexus/milestones"
        f={f}
        access={access}
        statuses={[...STAGES.map((s) => ({ value: s, label: STAGE_LABEL[s] })), { value: "done-unverified", label: STAGE_LABEL["done-unverified"] }, { value: "overdue", label: "Overdue" }]}
      />

      <div className="nxr-chips" aria-label="Status summary">
        {(["planned", "in_progress", "blocked", "done", "done-unverified", "cancelled"] as const).map((s) => (
          <span key={s} className={`nxr-chip nxr-chip--${s}`}>
            {STAGE_LABEL[s]} <b>{counts[s]}</b>
          </span>
        ))}
      </div>

      <div className="table-wrap">
        <table className="table nxr-table">
          <caption className="sr-only">Milestones</caption>
          <thead>
            <tr>
              <th scope="col">Brand / product</th>
              <th scope="col">Milestone</th>
              <th scope="col">Owner</th>
              <th scope="col">Target</th>
              <th scope="col">Status</th>
              <th scope="col">Blocker</th>
              <th scope="col">Evidence</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="table-empty">
                  {isOff(room.sources, "milestone-register") ? "The milestone register is not connected yet." : "No milestones match these filters."}
                </td>
              </tr>
            )}
            {rows.map((m) => {
              const st = effectiveStage(m);
              const flags = milestoneFlags(m, today);
              return (
                <tr key={m.id}>
                  <td>
                    {brandName(m.brand)}
                    <div className="muted">{m.product}</div>
                  </td>
                  <td>
                    <b>{m.title}</b>
                    <div className="muted mono">{m.sourceId}</div>
                  </td>
                  <td>{m.owner}</td>
                  <td className="mono">
                    {fmtDay(m.targetDate)}
                    {flags.includes("overdue") && <div className="danger">Overdue</div>}
                  </td>
                  <td>
                    <span className={`nxr-chip nxr-chip--${st}`}>{STAGE_LABEL[st]}</span>
                    {m.completedOn && <div className="muted mono">{fmtDay(m.completedOn)}</div>}
                  </td>
                  <td>{m.blocker ?? <span className="muted">—</span>}</td>
                  <td>
                    {m.evidenceUrl ? (
                      <a className="table__link" href={m.evidenceUrl} target="_blank" rel="noopener noreferrer">
                        Open ↗
                      </a>
                    ) : (
                      <span className="muted">—</span>
                    )}
                    {(m.issueRef || m.deployRef) && <div className="muted mono">{[m.issueRef, m.deployRef].filter(Boolean).join(" → ")}</div>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <SourceStamp sources={room.sources.filter((s) => s.key === "milestone-register")} />
    </>
  );
}
