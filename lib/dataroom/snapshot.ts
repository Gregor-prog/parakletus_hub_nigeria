/**
 * The content investors see in the Data Room: one approved, dated snapshot.
 *
 * The Data Room never reads live production data. Per the Nexus brief, investors get
 * "a separate, approved, revocable set of documents or snapshots", so every
 * figure here is copied in by a person and carries an as-of date and source.
 *
 * Where the snapshot comes from (first match wins):
 *   DATAROOM_SNAPSHOT_URL (+ optional DATAROOM_SNAPSHOT_TOKEN, sent as a Bearer token)
 *     e.g. a private GitHub raw URL or a private storage object
 *   DATAROOM_SNAPSHOT_JSON  the whole snapshot pasted as one env value
 *   otherwise            SAMPLE below (public facts only), shown with a
 *                        "sample" status so nobody mistakes it for approved.
 *
 * This repo is PUBLIC: keep confidential figures, the raise and the use of
 * funds in the private snapshot, never in this file.
 */
import { readEnv } from "../admin/config.ts";

export type Figure = {
  key?: "schools" | "students" | "teachers"; // drives the dots; all three are required
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  note: string;
  asOf: string; // e.g. "2026-11"
  source: string; // where the number comes from
};

export type ProductCard = {
  slug: string; // matches logos in /public when present
  name: string;
  sector: "Technology" | "Education" | "Publishing" | "Finance";
  stage: "Live" | "Launching" | "Building" | "Roadmap";
  summary: string;
  points: string[];
  facts?: [string, string][];
  url?: string;
};

export type Milestone = { when: string; title: string; detail: string; state: "done" | "now" | "next" };

/** The data room index. `url` should be a view-only link (e.g. a restricted Drive file). */
export type DocItem = { title: string; note?: string; status: "available" | "on-request" | "preparing"; url?: string };
export type DocFolder = { folder: string; items: DocItem[] };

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
  team: { name: string; role: string; bio: string; image?: string }[];
  documents?: DocFolder[];
  ask: {
    headline: string;
    amount?: string; // e.g. "$250,000 pre-seed"; omit to show "shared on the call"
    instrument?: string;
    useOfFunds: { label: string; pct: number }[];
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
      name: "Ifunaya Udeh",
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
    useOfFunds: [
      { label: "Product & engineering", pct: 45 },
      { label: "School growth & sales", pct: 30 },
      { label: "Operations & compliance", pct: 15 },
      { label: "Reserve", pct: 10 },
    ],
    note: "Example split. The approved figures replace it before anyone is invited.",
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
  if (!isArr(s.figures) || s.figures.some((f) => !isStr(f?.label) || !Number.isFinite(f?.value) || !isStr(f?.asOf) || !isStr(f?.source)))
    return no("figures need label, numeric value, asOf and source");
  for (const [key, max] of [["schools", 1e5], ["students", 2000], ["teachers", 1000]] as const) {
    const f = s.figures.find((x) => x.key === key);
    if (!f || !Number.isInteger(f.value) || f.value < 1 || f.value > max) return no(`figures need one with key "${key}", a whole number from 1 to ${max}`);
  }
  if (!isStr(s.motivation?.title) || !isArr(s.motivation?.paragraphs) || !s.motivation.paragraphs.every(isStr)) return no("motivation needs title and paragraphs");
  if (!isStr(s.direction?.mission) || !isStr(s.direction?.vision) || !isArr(s.direction?.goals) || s.direction.goals.some((g) => !isStr(g?.horizon) || !isStr(g?.text)))
    return no("direction needs mission, vision and goals");
  if (!isArr(s.products) || s.products.some((p) => !isStr(p?.name) || !isStr(p?.slug) || !isStr(p?.summary) || !STAGES.includes(p?.stage) || !isHttps(p?.url)))
    return no("products need slug, name, summary, a known stage and an https url if any");
  if (!s.products.length || s.products.length > 12) return no("list between 1 and 12 products");
  if (s.products.some((p) => !isArr(p.points))) return no("products need points (a list, which may be empty)");
  if (s.products.some((p) => p.facts !== undefined && (!isArr(p.facts) || p.facts.some((f) => !isArr(f) || f.length !== 2 || !f.every(isStr))))) return no("product facts must be pairs of text");
  const quote = s.motivation.quote;
  if (quote !== undefined && (!isStr(quote?.text) || !isStr(quote?.by))) return no("the motivation quote needs text and by");
  if (!isArr(s.milestones) || s.milestones.some((m) => !isStr(m?.when) || !isStr(m?.title) || !["done", "now", "next"].includes(m?.state)))
    return no("milestones need when, title and state");
  if (!isArr(s.team) || s.team.some((t) => !isStr(t?.name) || !isStr(t?.role))) return no("team needs name and role");
  if (s.documents !== undefined) {
    if (!isArr(s.documents) || s.documents.some((f) => !isStr(f?.folder) || !isArr(f?.items))) return no("documents must be folders with items");
    if (s.documents.some((f) => f.items.some((d) => !isStr(d?.title) || !DOC_STATES.includes(d?.status) || !isHttps(d?.url))))
      return no("documents need a title, a known status and https links");
  }
  if (!isStr(s.ask?.headline) || !isArr(s.ask?.useOfFunds) || !s.ask.useOfFunds.length || s.ask.useOfFunds.some((u) => !isStr(u?.label) || !Number.isFinite(u?.pct) || u.pct <= 0))
    return no("ask needs headline and useOfFunds");
  if (Math.round(s.ask.useOfFunds.reduce((t, u) => t + u.pct, 0)) !== 100) return no("useOfFunds must add up to 100");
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

export type SnapshotResult = { snapshot: Snapshot; source: "url" | "env" | "sample"; error?: string };

export async function loadSnapshot(): Promise<SnapshotResult> {
  const url = readEnv("DATAROOM_SNAPSHOT_URL");
  const inline = readEnv("DATAROOM_SNAPSHOT_JSON");

  if (url) {
    try {
      const token = readEnv("DATAROOM_SNAPSHOT_TOKEN");
      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}`, Accept: "application/json" } : { Accept: "application/json" },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const v = validateSnapshot(await res.json());
      if (v.ok) return { snapshot: v.snapshot, source: "url" };
      return { snapshot: SAMPLE, source: "sample", error: `Snapshot at DATAROOM_SNAPSHOT_URL is invalid: ${v.error}` };
    } catch (e) {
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
