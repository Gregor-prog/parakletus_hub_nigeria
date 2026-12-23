import { currentInvite } from "@/lib/dataroom/dal";
import { logAccess } from "@/lib/dataroom/invite";
import { contentType, findPaper } from "@/lib/dataroom/papers";
import { loadSnapshot, mayShow, readPaper } from "@/lib/dataroom/snapshot";

export const dynamic = "force-dynamic";

const plain = (text: string, status: number) => new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" } });

/** Opens one company paper. The invite is checked here as well as in proxy.ts, on every request. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const access = await currentInvite();
  if (!access.ok) return plain("This link has ended. Ask the Parakletus team for a new one.", 401);
  const { invite } = access;
  const { snapshot } = await loadSnapshot();
  // The same answer for "locked" and "doesn't exist", so addresses can't be guessed.
  const paper = mayShow(snapshot, invite.t === 1) ? findPaper(snapshot, (await params).key, invite.p === 1) : null;
  if (!paper) return plain("This paper isn't open to your link. You can ask for it from the Documents section.", 404);

  const body = await readPaper(paper.file);
  if (!body) return plain("We couldn't open this paper just now. Please try again in a few minutes.", 502);
  logAccess("dataroom.paper", { id: invite.id, org: invite.o, paper: paper.file });
  return new Response(body, {
    headers: {
      "Content-Type": contentType(paper.file),
      "Content-Disposition": `inline; filename="${paper.file}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
