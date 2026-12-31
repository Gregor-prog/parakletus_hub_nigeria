import type { Metadata } from "next";
import { requireSession } from "@/lib/admin/dal";
import { loadForEditing, storeReady } from "@/lib/programmes/store";
import { PageHead } from "../../_components/ui";
import { Editor } from "./editor";

export const metadata: Metadata = { title: "TRCA and TTC programmes" };
export const dynamic = "force-dynamic";

export default async function ProgrammesPage() {
  await requireSession();
  const { catalogue, version, problem } = await loadForEditing();
  const { edited } = catalogue;
  return (
    <>
      <PageHead
        eyebrow="Public sites"
        title="TRCA and TTC"
        lede={
          edited
            ? `Programmes, fees, dates and facilitators on the two public sites. Last saved by ${edited.by} on ${new Date(edited.at).toLocaleString("en-GB", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" })}.`
            : "Programmes, fees, dates and facilitators on the two public sites. Anything marked proposed says so on the page."
        }
      />
      {!storeReady() && <p className="notice">Saving isn&rsquo;t set up yet. Add PROGRAMMES_REPO and PROGRAMMES_TOKEN in Vercel; until then the sites show the built-in list.</p>}
      {storeReady() && problem && <p className="notice">{problem}</p>}
      <Editor start={catalogue} version={version} canSave={storeReady()} />
    </>
  );
}
