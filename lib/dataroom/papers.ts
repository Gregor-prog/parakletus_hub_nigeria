/**
 * Company papers in the Data Room: which ones a given link may open.
 *
 * A paper is either for everyone with a link, or locked. A locked paper needs a
 * link made with "Can open company papers". Locked is the default, so a paper
 * nobody classified stays closed. Everything here runs on the server: the page
 * gets titles only, never the file name of something the visitor can't open.
 */
import type { DocItem, Snapshot } from "./snapshot.ts";

/** Names a paper may have in the private `files/` folder. No folders, no "..". */
export const FILE_NAME = /^[a-z0-9][a-z0-9-]*\.(pdf|jpg|png)$/;

const TYPES: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" };
export const contentType = (file: string) => TYPES[file.split(".").pop() ?? ""] ?? "application/octet-stream";

/** The address of a paper: its name without the ending (proxy.ts treats addresses with an ending as public files). */
export const paperKey = (file: string) => file.replace(/\.[a-z]+$/, "");
const href = (file: string) => `/papers/${paperKey(file)}`;

const canOpen = (d: { access?: string }, full: boolean) => full || d.access === "everyone";
/** Where a team member's picture is: a private photo opens for every valid link. */
export const portrait = (t: Snapshot["team"][number]) => (t.photo ? href(t.photo) : t.image);
const items = (s: Snapshot) => (s.documents ?? []).flatMap((f) => f.items);

export type PaperView = { title: string; note?: string; issuer?: string; date?: string; expires?: string; open?: string; preview?: string; locked: boolean; preparing: boolean };

function view(d: DocItem, full: boolean): PaperView {
  const ready = d.status === "available";
  const allowed = ready && canOpen(d, full);
  return {
    title: d.title,
    note: d.note,
    issuer: d.issuer,
    date: d.date,
    expires: d.expires,
    open: allowed ? (d.file ? href(d.file) : d.url) : undefined,
    preview: allowed && d.preview ? href(d.preview) : undefined,
    locked: ready && !allowed,
    preparing: d.status === "preparing",
  };
}

export const paperFolders = (s: Snapshot, full: boolean) =>
  (s.documents ?? []).map((f) => ({ folder: f.folder, items: f.items.map((d) => view(d, full)) }));

/** Papers with their own place on the page: only ones this visitor can open. */
export const featuredPapers = (s: Snapshot, full: boolean) =>
  items(s)
    .filter((d) => d.featured)
    .map((d) => view(d, full))
    .filter((d) => d.open);

export const companyFacts = (s: Snapshot, full: boolean) =>
  (s.company ?? []).map((c) => ({ label: c.label, value: canOpen(c, full) ? c.value : undefined }));

/** The file behind an address, or null when it doesn't exist or this visitor may not open it. */
export function findPaper(s: Snapshot, key: string, full: boolean): { file: string; title: string } | null {
  for (const t of s.team) if (t.photo && paperKey(t.photo) === key) return { file: t.photo, title: t.name };
  for (const d of items(s)) {
    if (d.status !== "available" || !canOpen(d, full)) continue;
    for (const file of [d.file, d.preview]) if (file && paperKey(file) === key) return { file, title: d.title };
  }
  return null;
}

/** For the admin page and the checker: who can open each paper, and what needs fixing. `today` is YYYY-MM-DD. */
export function paperStates(s: Snapshot, today: string): { folder: string; title: string; who: string; problem?: string }[] {
  const soon = new Date(Date.parse(today) + 30 * 86_400_000).toISOString().slice(0, 10);
  return (s.documents ?? []).flatMap((f) =>
    f.items.map((d) => {
      const ready = d.status === "available";
      // A date like 2027 or 2027-03 lasts to the end of that year or month.
      const end = d.expires?.padEnd(10, "-99");
      return {
        folder: f.folder,
        title: d.title,
        who: !ready ? "Nobody yet; they can ask for it" : d.access === "everyone" ? "Everyone with a link" : "Links that open company papers",
        problem: end && end < today ? "Expired" : end && end <= soon ? "Expires within 30 days" : ready && !d.file ? "Outside link: Parakletus can't close it or see who opened it" : !ready ? "No file yet" : undefined,
      };
    }),
  );
}
