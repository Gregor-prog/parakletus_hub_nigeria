import type { Metadata } from "next";
import { requireNexus } from "@/lib/nexus/access";
import { loadRoom } from "@/lib/nexus/data";
import { PageHead } from "../../../_components/ui";
import { Banners, MODE_LABEL, NexusTabs, STATUS_LABEL, readFilters, visibleSources } from "../_ui";

export const metadata: Metadata = { title: "Sources & sync · Nexus" };
export const dynamic = "force-dynamic";

const WHEN = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Lagos" });
const when = (iso?: string) => (iso ? `${WHEN.format(new Date(iso))} WAT` : "Never");
const cadence = (h: number) => (h % 24 === 0 ? (h === 24 ? "Daily" : h === 168 ? "Weekly" : `Every ${h / 24} days`) : `Every ${h}h`);

export default async function SourcesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requireNexus();
  const f = readFilters(await searchParams, access);
  const room = await loadRoom();
  const sources = visibleSources(room.sources, access);

  return (
    <>
      <PageHead
        eyebrow="Nexus · Internal data room"
        title="Sources & sync"
        lede="Every figure comes from one named source. A failed import keeps the last good data and says so here."
      />
      <NexusTabs active="/nexus/sources" f={f} access={access} />
      <Banners devOverride={access.devOverride} sources={sources} />

      <div className="table-wrap">
        <table className="table nxr-table">
          <caption className="sr-only">Source register</caption>
          <thead>
            <tr>
              <th scope="col">Source</th>
              <th scope="col">Owner</th>
              <th scope="col">Mode</th>
              <th scope="col">Last success</th>
              <th scope="col">Cadence</th>
              <th scope="col">Status</th>
              <th scope="col" className="num">
                Records
              </th>
              <th scope="col" className="num">
                Rejected
              </th>
              <th scope="col" className="num">
                Duplicates
              </th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.key}>
                <td>
                  <b>{s.name}</b>
                  <div className="muted">{s.scope}</div>
                </td>
                <td>{s.owner}</td>
                <td>{MODE_LABEL[s.mode]}</td>
                <td className="mono">
                  {when(s.lastSuccess)}
                  {s.lastEdited && <div className="muted">edited {when(s.lastEdited)}</div>}
                  {s.lastAttempt !== s.lastSuccess && <div className="muted">tried {when(s.lastAttempt)}</div>}
                </td>
                <td>{cadence(s.cadenceHours)}</td>
                <td>
                  <span className={`nxr-state nxr-state--${s.mode === "off" ? "" : s.status}`}>{s.mode === "off" ? "Off" : STATUS_LABEL[s.status]}</span>
                  {s.note && <div className="muted">{s.note}</div>}
                </td>
                <td className="num mono">{s.records}</td>
                <td className={`num mono ${s.rejected ? "danger" : ""}`}>{s.rejected}</td>
                <td className="num mono">{s.duplicates}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="block">
        <h2 className="block-title">Permitted fields</h2>
        <dl className="nxr-fields">
          {sources.map((s) => (
            <div key={s.key}>
              <dt>{s.name}</dt>
              <dd>{s.fields}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="block">
        <h2 className="block-title">Phase 1: manual imports</h2>
        <ol className="howto__steps">
          <li>The register owner exports the approved sheet as CSV (columns listed in docs/nexus/README.md).</li>
          <li>For milestones and finance, publish it at a private URL and set NEXUS_MILESTONES_CSV_URL or NEXUS_FINANCE_CSV_URL (with NEXUS_SOURCE_TOKEN if the URL needs one).</li>
          <li>
            Portfolio, reported figures and the pipeline live together in one private folder, set with NEXUS_REGISTER_URL: portfolio.csv, figures.csv and pipeline.csv.
          </li>
          <li>To update a figure, add a row to figures.csv with the new value and date. The old row stays as its history.</li>
          <li>Nexus reads it on each visit. Rows that fail checks are counted as rejected; repeats of the same source ID count once.</li>
        </ol>
      </section>
    </>
  );
}
