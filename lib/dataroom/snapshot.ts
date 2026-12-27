/**
 * The content investors see in the Data Room: one approved, dated snapshot.
 *
 * The Data Room never reads live production data. Per the Nexus brief, investors get
 * "a separate, approved, revocable set of documents or snapshots", so every
 * figure here is copied in by a person and carries an as-of date and source.
 *
 * Where the snapshot comes from (first match wins):
 *   DATAROOM_SNAPSHOT_URL (+ optional DATAROOM_SNAPSHOT_TOKEN, sent as a Bearer token)
 *     e.g. a private GitHub raw URL or a private storage object.
 *     Papers sit next to it, in a folder called files/ (see readPaper below).
 *   DATAROOM_SNAPSHOT_JSON  the whole snapshot pasted as one env value
 *   DATAROOM_LOCAL_DIR   development only: a folder with content.json and files/
 *   otherwise            SAMPLE below (public facts only), shown with a
 *                        "sample" status so nobody mistakes it for approved.
 *
 * This repo is PUBLIC: keep confidential figures, the raise and the use of
 * funds in the private snapshot, never in this file.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { readEnv } from "../admin/config.ts";
import { FILE_NAME, paperKey } from "./papers.ts";

export type Figure = {
  key?: "schools" | "students" | "teachers" | "sabinote"; // the first three drive the dots and are required
  label: string;
  value: number;
  prefix?: "about"; // for estimates
  suffix?: string;
  note: string;
  asOf: string; // e.g. "2026-11"
  source: string; // where the number comes from
};

export type ProductCard = {
  slug: string; // matches logos in /public when present
  name: string;
  short?: string; // under its circle, when the name is long
  sector: "Technology" | "Education" | "Publishing" | "Finance";
  stage: "Live" | "Launching" | "Building" | "Roadmap";
  summary: string;
  points: string[];
  facts?: [string, string][];
  url?: string;
};

export type Milestone = { when: string; title: string; detail: string; state: "done" | "now" | "next" };

/**
 * One paper in the data room index. An available paper has a `file` in the
 * private files/ folder (preferred: it opens only through a valid link) or an
 * outside `url`.
 */
export type DocItem = {
  title: string;
  note?: string;
  status: "available" | "on-request" | "preparing";
  file?: string; // e.g. "cac-certificate.pdf"
  preview?: string; // picture of the first page, for featured papers
  url?: string;
  access?: "everyone" | "locked"; // locked when left out
  issuer?: string;
  date?: string; // when it was issued
  expires?: string;
  featured?: boolean; // gets its own place on the page
};
export type DocFolder = { folder: string; items: DocItem[] };

/** Registration details, e.g. RC number and TIN. Locked unless access is "everyone". */
export type CompanyFact = { label: string; value: string; access?: "everyone" | "locked" };
export type Update = { date: string; title: string; text: string };

/** Schools in the sales pipeline: totals only. Never a school's name or a contact. */
export type Pipeline = {
  asOf: string;
  source: string;
  stages: { label: string; value: number; tone?: "strong" | "soft" }[]; // each school counted once
  note?: string; // what has not happened yet, said plainly
};
/** Income by line, each with what the number covers. The page never adds them up. */
export type Income = { asOf: string; lines: { label: string; amount: number; covers: string }[]; note: string };

export type Snapshot = {
  status: "approved" | "sample";
  asOf: string; // ISO date the snapshot was approved
  approvedBy?: string;
  hero: { eyebrow: string; headline: string; sub: string };
  figures: Figure[];
  motivation: { title: string; paragraphs: string[]; quote?: { text: string; by: string } };
  direction: { mission: string; vision: string; goals: { horizon: string; text: string }[] };
  products: ProductCard[];
  milestones: Milestone[];
  /** `image` is a picture in /public; `photo` is one in the private files/ folder. */
  team: { name: string; role: string; bio: string; image?: string; photo?: string; linkedin?: string }[];
  documents?: DocFolder[];
  company?: CompanyFact[];
  updates?: Update[];
  pipeline?: Pipeline;
  income?: Income;
  teamNote?: string; // e.g. how many people work here
  ask: {
    headline: string;
    amount?: string; // e.g. "$250,000 pre-seed"; omit to show "shared on the call"
    instrument?: string;
    useOfFunds: { label: string; pct: number; amount?: number }[]; // amount in naira
    /** How one part of the round is spent. Its lines are inside the round, not on top of it. */
    part?: { title: string; lines: { label: string; amount: number }[]; note?: string };
    note?: string;
  };
  contact: { name: string; role: string; email: string; note: string };
};

export const SAMPLE: Snapshot = {
  status: "sample",
  asOf: "2026-12-22",
  hero: {
    eyebrow: "Parakletus Hub Nigeria · Private briefing",
    headline: "Building the *operating layer* for how Africa learns, teaches and publishes.",
    sub: "One hub, several connected products, a single engineering core. This briefing is the honest picture: what is live, what it is used for, and where it goes next.",
  },
  figures: [
    { key: "schools", label: "Schools on ParaLearn", value: 2, note: "actively using results management", asOf: "2026-11", source: "ParaLearn production records" },
    { key: "students", label: "Students on ParaLearn", value: 300, note: "enrolled in those schools", asOf: "2026-11", source: "ParaLearn production records" },
    { key: "teachers", label: "Educators on SabiNote", value: 50, suffix: "+", note: "generating lesson notes", asOf: "2026-11", source: "SabiNote accounts" },
    { label: "Live products", value: 4, note: "ParaLearn, SabiNote, IJSDS, GSI", asOf: "2026-12", source: "Parakletus product register" },
  ],
  motivation: {
    title: "Why we exist",
    paragraphs: [
      "Across Nigeria, schools still compute results by hand, teachers lose evenings to lesson notes, and good research struggles to reach a credible publisher. These are not small inconveniences; they decide how much time educators have for teaching and how visible African scholarship becomes.",
      "We build practical tools for that reality: software that works on unreliable power and connectivity, priced for local budgets, and shipped by a team that lives with the same constraints.",
    ],
    quote: {
      text: "To solve key challenges in Africa by creating and deploying innovative, accessible, and impactful solutions in technology and education.",
      by: "Our mission",
    },
  },
  direction: {
    mission:
      "To solve key challenges in Africa by creating and deploying innovative, accessible, and impactful solutions in technology and education.",
    vision:
      "To be Africa's leading architect of a future where technology and education converge to unlock the full potential of every individual and community.",
    goals: [
      { horizon: "Now", text: "Prove ParaLearn and SabiNote inside real schools and measure what changes for teachers." },
      { horizon: "2027", text: "Launch Parakletus Publishing and ParaLearn Academy on the same platform core." },
      { horizon: "Beyond", text: "Extend into payments with Ayọ̀lọ̀ and research intelligence with the Global South Index." },
    ],
  },
  products: [
    {
      slug: "paralearn",
      name: "ParaLearn",
      sector: "Technology",
      stage: "Live",
      summary: "Results management for African schools, from the score sheet to the printed card. It also runs computer-based tests.",
      points: ["Report cards per school design", "Computer-based tests", "Works offline, syncs when online"],
      url: "https://pln.ng",
    },
    {
      slug: "sabinote",
      name: "SabiNote",
      sector: "Education",
      stage: "Live",
      summary: "A teacher picks the subject, class and week. SabiNote drafts the lesson, and the teacher edits it and exports a PDF or Word file.",
      points: ["Lesson notes in minutes", "Curriculum-aligned", "Built for teachers' real schedules"],
      url: "https://sabinote.pln.ng",
    },
    {
      slug: "ijsds",
      name: "IJSDS",
      sector: "Publishing",
      stage: "Live",
      summary: "The International Journal of Social Work and Development Studies. Free for anyone to read.",
      points: ["Peer-reviewed", "Open to African scholarship"],
      facts: [["Review", "Double-blind"], ["Access", "Open, CC BY 4.0"], ["ISSN", "3115-6940 print, 3115-6932 online"]],
      url: "https://ijsds.org",
    },
    {
      slug: "publishing",
      name: "Parakletus Publishing",
      sector: "Publishing",
      stage: "Launching",
      summary: "Book and academic publishing with a client portal, from manuscript to print.",
      points: ["Client portal", "Editorial workflow", "Port Harcourt based"],
    },
    {
      slug: "gsi",
      name: "Global South Index",
      sector: "Technology",
      stage: "Live",
      summary: "A buildathon, and a research index for work from Africa and the Global South.",
      points: ["Builder programme", "Research intelligence"],
      facts: [["Finale", "22 August 2026, Port Harcourt and online"], ["Teams", "Product managers, designers, engineers"]],
      url: "https://gsi.parakletushub.com",
    },
    {
      slug: "academy",
      name: "ParaLearn Academy",
      sector: "Education",
      stage: "Building",
      summary: "Digital skills training for K-12 learners.",
      points: ["K-12 digital skills"],
    },
    {
      slug: "ayolo",
      name: "Ayọ̀lọ̀ Systems",
      sector: "Finance",
      stage: "Roadmap",
      summary: "Stablecoin rails for cross-border payments.",
      points: ["Cross-border payments"],
    },
  ],
  milestones: [
    { when: "2026", title: "ParaLearn in schools", detail: "Results, report cards and CBT running for partner schools.", state: "done" },
    { when: "Nov 2026", title: "SabiNote passes 50 educators", detail: "Teachers generating curriculum-aligned lesson notes.", state: "done" },
    { when: "Dec 2026", title: "Publishing relaunch", detail: "New Parakletus Publishing site; client platform in build.", state: "now" },
    { when: "2027", title: "Academy and Publishing platform", detail: "Two new products on the shared platform core.", state: "next" },
  ],
  team: [
    {
      name: "Evander Ikechukwu",
      role: "CEO & Founder",
      bio: "Directs the vision and operating strategy across technology, publishing and education.",
      image: "/dataroom/evander.jpg",
    },
    {
      name: "Olajide Emmanuel",
      role: "Chief Technology Officer",
      bio: "Architects the product engineering systems and the core ParaLearn infrastructure.",
      image: "/dataroom/olajide.jpg",
    },
    {
      name: "Ifunanya Udeh",
      role: "Product Manager",
      bio: "Owns the roadmap and cross-functional delivery, so every build ships on time and on spec.",
      image: "/dataroom/ifunaya.jpg",
    },
  ],
  documents: [
    {
      folder: "Company overview",
      items: [
        { title: "Pitch deck", status: "on-request" },
        { title: "One-pager", status: "on-request" },
      ],
    },
    {
      folder: "Corporate & cap table",
      items: [
        { title: "Certificate of incorporation (CAC)", status: "on-request" },
        { title: "Memorandum & articles of association", status: "on-request" },
        { title: "Capitalisation table", status: "on-request" },
        { title: "Prior financing and shareholder agreements", status: "on-request" },
      ],
    },
    {
      folder: "Financials",
      items: [
        { title: "Management accounts", status: "preparing" },
        { title: "Financial model & projections", status: "on-request" },
        { title: "Burn and runway", status: "on-request" },
      ],
    },
    {
      folder: "Product & traction",
      items: [
        { title: "Product demo", status: "on-request" },
        { title: "Monthly KPI report", status: "preparing" },
        { title: "Customer list (anonymised)", status: "on-request" },
      ],
    },
    {
      folder: "Legal & IP",
      items: [
        { title: "Material contracts", status: "on-request" },
        { title: "IP assignment and contractor agreements", status: "on-request" },
        { title: "Data protection (NDPA) posture", status: "on-request" },
      ],
    },
    {
      folder: "Team",
      items: [
        { title: "Founder bios and references", status: "on-request" },
        { title: "Organisation chart and hiring plan", status: "on-request" },
      ],
    },
  ],
  ask: {
    headline: "Where the money goes.",
    useOfFunds: [{ label: "Shared on the call", pct: 100 }],
  },
  contact: {
    name: "Evander Ikechukwu",
    role: "CEO & Founder",
    email: "info@parakletushub.ng",
    note: "Ask us anything here, or ask for a live demo of any product.",
  },
};

// ── loading and validation ────────────────────────────────────────────

const isStr = (v: unknown): v is string => typeof v === "string" && v.length > 0;
const isArr = Array.isArray;

const isHttps = (v: unknown) => v === undefined || (typeof v === "string" && /^https:\/\//.test(v));
const isDay = (v: unknown) => v === undefined || (typeof v === "string" && /^\d{4}(-\d{2}){0,2}$/.test(v) && Number.isFinite(Date.parse(v)));
const isAccess = (v: unknown) => v === undefined || v === "everyone" || v === "locked";
const STAGES = ["Live", "Launching", "Building", "Roadmap"];
const DOC_STATES = ["available", "on-request", "preparing"];

/** Checks every field the page reads, so a bad snapshot is refused here instead of breaking for an investor. */
export function validateSnapshot(raw: unknown): { ok: true; snapshot: Snapshot } | { ok: false; error: string } {
  const s = raw as Partial<Snapshot> | null;
  const no = (error: string) => ({ ok: false as const, error });
  if (!s || typeof s !== "object") return no("not an object");
  if (!isStr(s.asOf) || !Number.isFinite(Date.parse(s.asOf))) return no("asOf must be a date");
  if (!isStr(s.approvedBy)) return no("approvedBy missing: name who signed this off");
  if (!isStr(s.hero?.eyebrow) || !isStr(s.hero?.headline) || !isStr(s.hero?.sub)) return no("hero needs eyebrow, headline and sub");
  if (isArr(s.figures) && s.figures.some((f) => f?.prefix !== undefined && f.prefix !== "about")) return no('a figure\'s prefix can only be "about"');
  if (!isArr(s.figures) || s.figures.some((f) => !isStr(f?.label) || !Number.isFinite(f?.value) || !isStr(f?.asOf) || !isStr(f?.source)))
    return no("figures need label, numeric value, asOf and source");
  for (const [key, max] of [["schools", 1e5], ["students", 2000], ["teachers", 1000]] as const) {
    const f = s.figures.find((x) => x.key === key);
    if (!f || !Number.isInteger(f.value) || f.value < 1 || f.value > max) return no(`figures need one with key "${key}", a whole number from 1 to ${max}`);
  }
  if (!isStr(s.motivation?.title) || !isArr(s.motivation?.paragraphs) || !s.motivation.paragraphs.every(isStr)) return no("motivation needs title and paragraphs");
  if (!isStr(s.direction?.mission) || !isStr(s.direction?.vision) || !isArr(s.direction?.goals) || s.direction.goals.some((g) => !isStr(g?.horizon) || !isStr(g?.text)))
    return no("direction needs mission, vision and goals");
  if (!isArr(s.products) || s.products.some((p) => !isStr(p?.name) || !isStr(p?.slug) || !isStr(p?.summary) || (p.short !== undefined && !isStr(p.short)) || !STAGES.includes(p?.stage) || !isHttps(p?.url)))
    return no("products need slug, name, summary, a known stage and an https url if any");
  if (!s.products.length || s.products.length > 12) return no("list between 1 and 12 products");
  if (s.products.some((p) => !isArr(p.points))) return no("products need points (a list, which may be empty)");
  if (s.products.some((p) => p.facts !== undefined && (!isArr(p.facts) || p.facts.some((f) => !isArr(f) || f.length !== 2 || !f.every(isStr))))) return no("product facts must be pairs of text");
  const quote = s.motivation.quote;
  if (quote !== undefined && (!isStr(quote?.text) || !isStr(quote?.by))) return no("the motivation quote needs text and by");
  if (!isArr(s.milestones) || s.milestones.some((m) => !isStr(m?.when) || !isStr(m?.title) || !["done", "now", "next"].includes(m?.state)))
    return no("milestones need when, title and state");
  if (!isArr(s.team) || s.team.some((t) => !isStr(t?.name) || !isStr(t?.role))) return no("team needs name and role");
  if (s.team.some((t) => t.linkedin !== undefined && (typeof t.linkedin !== "string" || !/^https:\/\/(www\.)?linkedin\.com\/in\/[\w%-]+\/?$/.test(t.linkedin)))) return no("a team linkedin is a https://www.linkedin.com/in/... address");
  if (s.team.some((t) => t.photo !== undefined && (typeof t.photo !== "string" || !/^[a-z0-9][a-z0-9-]*\.(jpg|png)$/.test(t.photo)))) return no("a team photo is a .jpg or .png in files/");
  if (s.documents !== undefined) {
    if (!isArr(s.documents) || s.documents.some((f) => !isStr(f?.folder) || !isArr(f?.items))) return no("documents must be folders with items");
    if (s.documents.some((f) => f.items.some((d) => !isStr(d?.title) || !DOC_STATES.includes(d?.status) || !isHttps(d?.url))))
      return no("documents need a title, a known status and https links");
    const seen = new Set<string>(s.team.flatMap((t) => (t.photo ? [paperKey(t.photo)] : [])));
    for (const d of s.documents.flatMap((f) => f.items)) {
      if (!isAccess(d.access)) return no(`"${d.title}": access is "everyone" or "locked"`);
      if (!isDay(d.date) || !isDay(d.expires)) return no(`"${d.title}": dates look like 2026, 2026-12 or 2026-12-24`);
      if (d.status === "available" && !d.file && !d.url) return no(`"${d.title}" is marked available but has no file`);
      for (const file of [d.file, d.preview]) {
        if (file === undefined) continue;
        if (typeof file !== "string" || !FILE_NAME.test(file)) return no(`"${d.title}": file names use small letters, numbers and dashes, ending in .pdf, .jpg or .png`);
        if (seen.has(paperKey(file))) return no(`two files are called "${paperKey(file)}"`);
        seen.add(paperKey(file));
      }
    }
  }
  if (s.company !== undefined && (!isArr(s.company) || s.company.some((c) => !isStr(c?.label) || !isStr(c?.value) || !isAccess(c?.access))))
    return no("company needs label and value pairs");
  if (s.updates !== undefined && (!isArr(s.updates) || s.updates.some((u) => !isStr(u?.date) || !isDay(u.date) || !isStr(u?.title) || !isStr(u?.text))))
    return no("updates need a date, a title and text");
  const p = s.pipeline;
  if (p !== undefined) {
    if (!p || !isStr(p.asOf) || !isDay(p.asOf) || !isStr(p.source) || !isArr(p.stages) || !p.stages.length || p.stages.length > 6) return no("pipeline needs asOf, source and 1 to 6 stages");
    if (p.stages.some((x) => !isStr(x?.label) || !Number.isInteger(x?.value) || x.value < 0 || (x.tone !== undefined && x.tone !== "strong" && x.tone !== "soft"))) return no("pipeline stages need a label and a whole number");
    const total = p.stages.reduce((t, x) => t + x.value, 0);
    if (total < 1 || total > 400) return no("the pipeline must hold 1 to 400 schools");
    if (p.note !== undefined && !isStr(p.note)) return no("the pipeline note must be text");
  }
  const inc = s.income;
  if (inc !== undefined && (!inc || !isStr(inc.asOf) || !isDay(inc.asOf) || !isStr(inc.note) || !isArr(inc.lines) || !inc.lines.length || inc.lines.some((x) => !isStr(x?.label) || !isStr(x?.covers) || !Number.isFinite(x?.amount) || x.amount < 0)))
    return no("income needs asOf, a note, and lines with a label, an amount in naira and what it covers");
  if (s.teamNote !== undefined && !isStr(s.teamNote)) return no("teamNote must be text");
  if (!isStr(s.ask?.headline) || !isArr(s.ask?.useOfFunds) || !s.ask.useOfFunds.length || s.ask.useOfFunds.some((u) => !isStr(u?.label) || !Number.isFinite(u?.pct) || u.pct <= 0))
    return no("ask needs headline and useOfFunds");
  if (Math.round(s.ask.useOfFunds.reduce((t, u) => t + u.pct, 0)) !== 100) return no("useOfFunds must add up to 100");
  if (s.ask.useOfFunds.some((u) => u.amount !== undefined && (!Number.isFinite(u.amount) || u.amount <= 0))) return no("useOfFunds amounts are in naira");
  const part = s.ask.part;
  if (part !== undefined && (!isStr(part?.title) || !isArr(part?.lines) || !part.lines.length || part.lines.some((l) => !isStr(l?.label) || !Number.isFinite(l?.amount) || l.amount <= 0))) return no("ask.part needs a title and lines with a label and an amount in naira");
  if (!isStr(s.contact?.name) || !isStr(s.contact?.email)) return no("contact needs name and email");
  return { ok: true, snapshot: { ...s, status: "approved" } as Snapshot };
}

/**
 * Investors never see sample content on the live site. A test link (made by an
 * executive to check the page) may open it, and the page says it is a test copy.
 */
export function mayShow(s: Snapshot, testLink = false): boolean {
  return s.status === "approved" || testLink || process.env.NODE_ENV !== "production";
}

export type SnapshotResult = { snapshot: Snapshot; source: "url" | "env" | "local" | "sample"; error?: string };

/** Never set on the live site, where only the approved sources count. */
const localDir = () => (process.env.NODE_ENV === "production" ? "" : readEnv("DATAROOM_LOCAL_DIR"));
const authHeader = (): Record<string, string> => {
  const token = readEnv("DATAROOM_SNAPSHOT_TOKEN");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * The last approved snapshot this server read. Used for up to a day when the
 * source can't be reached, never when it answers "gone" or sends a bad snapshot:
 * removing the snapshot must take it away from investors.
 */
let lastGood: { snapshot: Snapshot; at: number } | undefined;
class Unreachable extends Error {}

/** Reads one paper from beside the snapshot. The caller has already checked who is asking. */
export async function readPaper(file: string): Promise<BodyInit | null> {
  if (!FILE_NAME.test(file)) return null;
  const dir = localDir();
  if (dir) return readFile(join(dir, "files", file)).then((b) => new Uint8Array(b), () => null);
  const url = readEnv("DATAROOM_SNAPSHOT_URL");
  if (!url) return null;
  const res = await fetch(new URL(`files/${file}`, url), { headers: authHeader(), cache: "no-store", signal: AbortSignal.timeout(25000) }).catch(() => null);
  return res?.ok ? res.body : null;
}

export async function loadSnapshot(): Promise<SnapshotResult> {
  const url = readEnv("DATAROOM_SNAPSHOT_URL");
  const inline = readEnv("DATAROOM_SNAPSHOT_JSON");
  const dir = localDir();

  if (dir) {
    try {
      const raw = JSON.parse(await readFile(join(dir, "content.json"), "utf8")) as Snapshot;
      const v = validateSnapshot({ ...raw, approvedBy: raw.approvedBy || "nobody yet" });
      if (!v.ok) throw new Error(v.error);
      // An unsigned draft can be previewed here, and still says "test copy".
      return { snapshot: { ...v.snapshot, approvedBy: raw.approvedBy, status: raw.approvedBy ? "approved" : "sample" }, source: "local" };
    } catch (e) {
      return { snapshot: SAMPLE, source: "sample", error: `DATAROOM_LOCAL_DIR: ${(e as Error).message}` };
    }
  }

  if (url) {
    try {
      const res = await fetch(url, {
        headers: { ...authHeader(), Accept: "application/json" },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(8000),
      }).catch((e: Error) => {
        throw new Unreachable(e.message);
      });
      if (res.status >= 500) throw new Unreachable(`HTTP ${res.status}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const v = validateSnapshot(await res.json());
      if (v.ok) {
        lastGood = { snapshot: v.snapshot, at: Date.now() };
        return { snapshot: v.snapshot, source: "url" };
      }
      return { snapshot: SAMPLE, source: "sample", error: `Snapshot at DATAROOM_SNAPSHOT_URL is invalid: ${v.error}` };
    } catch (e) {
      if (e instanceof Unreachable && lastGood && Date.now() - lastGood.at < 24 * 3600_000)
        return { snapshot: lastGood.snapshot, source: "url", error: `Couldn't reach DATAROOM_SNAPSHOT_URL (${e.message}). Showing the last approved copy` };
      return { snapshot: SAMPLE, source: "sample", error: `Couldn't fetch DATAROOM_SNAPSHOT_URL (${(e as Error).message})` };
    }
  }
  if (inline) {
    try {
      const v = validateSnapshot(JSON.parse(inline));
      if (v.ok) return { snapshot: v.snapshot, source: "env" };
      return { snapshot: SAMPLE, source: "sample", error: `DATAROOM_SNAPSHOT_JSON is invalid: ${v.error}` };
    } catch {
      return { snapshot: SAMPLE, source: "sample", error: "DATAROOM_SNAPSHOT_JSON is not valid JSON" };
    }
  }
  return { snapshot: SAMPLE, source: "sample" };
}
