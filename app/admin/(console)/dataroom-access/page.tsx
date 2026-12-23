import type { Metadata } from "next";
import { requireDataRoomIssuer } from "@/lib/nexus/access";
import { isDataRoomConfigured } from "@/lib/dataroom/invite";
import { loadSnapshot, mayShow } from "@/lib/dataroom/snapshot";
import { paperStates } from "@/lib/dataroom/papers";
import { PageHead } from "../../_components/ui";
import { LinkForm } from "./link-form";

export const metadata: Metadata = { title: "Investor access" };
export const dynamic = "force-dynamic";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });

export default async function InvestorAccessPage() {
  await requireDataRoomIssuer();
  const configured = isDataRoomConfigured();
  const { snapshot, source, error } = await loadSnapshot();
  const papers = paperStates(snapshot, new Date().toISOString().slice(0, 10));

  return (
    <>
      <PageHead
        eyebrow="Data Room · Investor access"
        title="Private briefing links"
        lede="Create a personal link to the investor briefing at dataroom.parakletushub.com. Each link shows an approved snapshot, never live data, carries the person's name as a watermark, and stops working when its time is up."
      />

      {!configured && (
        <div className="notice notice--bad" role="alert">
          <p className="notice__title">Not configured</p>
          <p className="notice__body">
            Set <code>DATAROOM_INVITE_SECRET</code> (32+ random characters, different from the admin secret) and redeploy before creating links.
          </p>
        </div>
      )}

      <div className={`notice ${source === "sample" ? "notice--bad" : ""}`}>
        <p className="notice__title">
          {source === "sample" ? "Showing sample content" : snapshot.status === "sample" ? "Draft loaded, not approved yet" : `Approved snapshot loaded (${source === "url" ? "private URL" : source === "local" ? "folder on this computer" : "environment"})`}
        </p>
        <p className="notice__body">
          {source === "sample"
            ? "On the live site investors can't open sample content, so only test links can be made. Load the signed-off report with DATAROOM_SNAPSHOT_URL or DATAROOM_SNAPSHOT_JSON."
            : `Snapshot dated ${DAY.format(new Date(snapshot.asOf))}${snapshot.approvedBy ? `, approved by ${snapshot.approvedBy}` : ""}.`}
          {error && <> {error}.</>}
        </p>
      </div>

      <section className="block">
        <h2 className="block-title">New link</h2>
        <LinkForm disabled={!configured} approved={mayShow(snapshot)} />
      </section>

      <section className="block">
        <h2 className="block-title">What a link opens</h2>
        <div className="table-wrap">
          <table className="table">
            <caption className="sr-only">Company papers and who can open them</caption>
            <thead>
              <tr>
                <th scope="col">Paper</th>
                <th scope="col">Folder</th>
                <th scope="col">Who can open it</th>
                <th scope="col">Needs attention</th>
              </tr>
            </thead>
            <tbody>
              {papers.map((p) => (
                <tr key={`${p.folder}/${p.title}`}>
                  <td>
                    <b>{p.title}</b>
                  </td>
                  <td>{p.folder}</td>
                  <td>{p.who}</td>
                  <td className={p.problem ? "danger" : ""}>{p.problem ?? "Nothing"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="block">
        <h2 className="block-title">Ending access early</h2>
        <ul className="howto__steps">
          <li>
            <b>One link:</b> add its link ID to <code>DATAROOM_REVOKED</code> (comma-separated) and redeploy.
          </li>
          <li>
            <b>Every link issued so far:</b> set <code>DATAROOM_NOT_BEFORE</code> to the current time (e.g. <code>2027-01-05T09:00:00+01:00</code>) and redeploy.
          </li>
          <li>Each opening is logged in the hosting logs as <code>dataroom.enter</code>, and each paper opened as <code>dataroom.paper</code>, with the link ID and organisation.</li>
        </ul>
        <p className="muted">
          Only send links once the CEO has approved the disclosure. The Data Room never shows Nexus (the internal dashboard), student records or bank details.
        </p>
      </section>
    </>
  );
}
