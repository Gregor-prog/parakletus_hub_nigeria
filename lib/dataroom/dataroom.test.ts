import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanLabel, createInvite, verifyInvite } from "./invite.ts";
import { companyFacts, featuredPapers, findPaper, paperFolders, paperStates } from "./papers.ts";
import { SAMPLE, loadSnapshot, mayShow, validateSnapshot, type Snapshot } from "./snapshot.ts";

const T0 = 1_800_000_000;
beforeEach(() => {
  process.env.DATAROOM_INVITE_SECRET = "test-secret-test-secret-test-secret-1";
  delete process.env.DATAROOM_REVOKED;
  delete process.env.DATAROOM_NOT_BEFORE;
});
const reason = (token: string, now = T0) => {
  const c = verifyInvite(token, now);
  return c.ok ? "ok" : c.reason;
};

test("an invite opens until it expires, and not a second longer", () => {
  const { token } = createInvite("Ada", "Fund", 24, T0)!;
  assert.equal(reason(token), "ok");
  assert.equal(reason(token, T0 + 24 * 3600 - 1), "ok");
  assert.equal(reason(token, T0 + 24 * 3600), "expired");
});

test("altered, mangled and foreign tokens are refused", () => {
  const { token } = createInvite("Ada", "Fund", 24, T0)!;
  const [body, sig] = token.split(".");
  const longer = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(body, "base64url").toString()), exp: T0 + 1e9 })).toString("base64url");
  assert.equal(reason(`${longer}.${sig}`), "bad-signature");
  for (const bad of ["%E0%A4%A", "abc", "a.b.c", "x".repeat(3000)]) assert.notEqual(reason(bad), "ok");
  process.env.DATAROOM_INVITE_SECRET = "another-secret-another-secret-another";
  assert.equal(reason(token), "bad-signature");
});

test("one link, or every link, can be withdrawn", () => {
  const { token, invite } = createInvite("Ada", "Fund", 24, T0)!;
  process.env.DATAROOM_REVOKED = `other, ${invite.id}`;
  assert.equal(reason(token), "revoked");
  process.env.DATAROOM_REVOKED = "";
  process.env.DATAROOM_NOT_BEFORE = new Date((T0 + 60) * 1000).toISOString();
  assert.equal(reason(token), "revoked");
});

test("names are cleaned before they reach the page", () => {
  assert.equal(cleanLabel("  Ada\n\u0007 Obi "), "Ada Obi");
  assert.equal(cleanLabel("\u0000\n"), "");
});

test("a snapshot must be complete and signed off", () => {
  const good = { ...SAMPLE, approvedBy: "CEO" };
  assert.equal(validateSnapshot(good).ok, true);
  const bad: unknown[] = [
    null,
    SAMPLE, // nobody signed it
    { ...good, direction: { mission: "x" } },
    { ...good, products: [{ ...SAMPLE.products[0], url: "javascript:alert(1)" }] },
    { ...good, products: [{ ...SAMPLE.products[0], points: undefined }] },
    { ...good, ask: { ...SAMPLE.ask, useOfFunds: [{ label: "All", pct: 90 }] } },
    { ...good, contact: { email: "a@b.c" } },
  ];
  for (const b of bad) assert.equal(validateSnapshot(b).ok, false);
});

test("sample content is never shown on the live site", () => {
  const env = process.env as Record<string, string | undefined>;
  const before = env.NODE_ENV;
  env.NODE_ENV = "production";
  assert.equal(mayShow(SAMPLE), false);
  assert.equal(mayShow({ ...SAMPLE, status: "approved" }), true);
  env.NODE_ENV = before;
});

test("a test link can open the sample on the live site; an investor link can't", () => {
  const env = process.env as Record<string, string | undefined>;
  const before = env.NODE_ENV;
  env.NODE_ENV = "production";
  try {
    const made = createInvite("Ada", "", 72, T0, true)!;
    const check = verifyInvite(made.token, T0);
    assert.ok(check.ok && check.invite.t === 1);
    assert.equal(made.invite.exp - T0, 24 * 3600);
    assert.equal(mayShow(SAMPLE, true), true);
    assert.equal(createInvite("Ada", "Fund", 24, T0)!.invite.t, undefined);
    assert.equal(mayShow(SAMPLE), false);
  } finally {
    env.NODE_ENV = before;
  }
});

test("the dots need whole counts of schools, students and teachers", () => {
  const good = { ...SAMPLE, approvedBy: "CEO" };
  const without = (key: string) => ({ ...good, figures: good.figures.filter((f) => f.key !== key) });
  for (const key of ["schools", "students", "teachers"]) assert.equal(validateSnapshot(without(key)).ok, false);
  for (const value of [0, 1.5, 90_000]) assert.equal(validateSnapshot({ ...good, figures: good.figures.map((f) => (f.key === "students" ? { ...f, value } : f)) }).ok, false);
});

const PAPERS: Snapshot = {
  ...SAMPLE,
  approvedBy: "CEO",
  company: [{ label: "RC number", value: "RC 1", access: "everyone" }, { label: "TIN", value: "secret-tin" }],
  documents: [
    {
      folder: "Company",
      items: [
        { title: "Letter", status: "available", file: "letter.pdf", preview: "letter-page.jpg", access: "everyone", featured: true },
        { title: "CAC", status: "available", file: "cac.pdf", featured: true },
        { title: "Later", status: "preparing", file: "later.pdf", access: "everyone" },
      ],
    },
  ],
};

test("a locked paper opens only for a link that may open company papers", () => {
  assert.equal(validateSnapshot(PAPERS).ok, true);
  assert.equal(findPaper(PAPERS, "letter", false)?.file, "letter.pdf");
  assert.equal(findPaper(PAPERS, "letter-page", false)?.file, "letter-page.jpg");
  assert.equal(findPaper(PAPERS, "cac", false), null);
  assert.equal(findPaper(PAPERS, "cac", true)?.file, "cac.pdf");
  for (const key of ["later", "cac.pdf", "../content", ""]) assert.equal(findPaper(PAPERS, key, true), null);
});

test("the page never receives what a link can't open", () => {
  const sent = JSON.stringify([paperFolders(PAPERS, false), companyFacts(PAPERS, false), featuredPapers(PAPERS, false)]);
  assert.ok(!sent.includes("secret-tin") && !sent.includes("/papers/cac"));
  assert.equal(featuredPapers(PAPERS, false).length, 1);
  assert.equal(companyFacts(PAPERS, true)[1].value, "secret-tin");
});

test("only links made for it carry the company papers permission", () => {
  assert.equal(createInvite("Ada", "Fund", 24, T0)!.invite.p, undefined);
  const check = verifyInvite(createInvite("Ada", "Fund", 24, T0, false, true)!.token, T0);
  assert.ok(check.ok && check.invite.p === 1);
});

test("unsafe or unclear paper entries are refused", () => {
  const withItem = (d: object) => validateSnapshot({ ...PAPERS, documents: [{ folder: "X", items: [{ title: "A", status: "available", ...d }] }] }).ok;
  assert.equal(withItem({ file: "a.pdf" }), true);
  for (const bad of [{}, { file: "../a.pdf" }, { file: "a/b.pdf" }, { file: "A.pdf" }, { file: "a.html" }, { file: "a.pdf", access: "public" }, { file: "a.pdf", preview: "a.jpg" }, { file: "a.pdf", expires: "soon" }]) assert.equal(withItem(bad), false, JSON.stringify(bad));
});

test("expired papers are flagged", () => {
  const at = (expires: string) => paperStates({ ...PAPERS, documents: [{ folder: "X", items: [{ title: "A", status: "available", file: "a.pdf", expires }] }] }, "2026-12-24")[0].problem;
  assert.deepEqual([at("2026-12-01"), at("2026"), at("2027-01-10"), at("2028")], ["Expired", "Expires within 30 days", "Expires within 30 days", undefined]);
});

test("an outage keeps the last approved copy; a removed snapshot does not", async () => {
  const real = globalThis.fetch;
  process.env.DATAROOM_SNAPSHOT_URL = "https://store.test/content.json";
  const answer = (f: () => Promise<Response>) => ((globalThis.fetch as unknown) = f);
  try {
    answer(async () => Response.json(PAPERS));
    assert.equal((await loadSnapshot()).snapshot.status, "approved");
    for (const down of [async () => new Response("", { status: 503 }), async () => Promise.reject(new Error("offline"))]) {
      answer(down);
      const r = await loadSnapshot();
      assert.ok(r.snapshot.status === "approved" && r.error);
    }
    for (const gone of [async () => new Response("", { status: 404 }), async () => Response.json({ ...PAPERS, approvedBy: "" })]) {
      answer(gone);
      assert.equal((await loadSnapshot()).snapshot.status, "sample");
    }
  } finally {
    globalThis.fetch = real;
    delete process.env.DATAROOM_SNAPSHOT_URL;
  }
});

test("sales figures must be whole counts, and income must say what it covers", () => {
  const ok = (over: object) => validateSnapshot({ ...SAMPLE, approvedBy: "CEO", ...over }).ok;
  const pipeline = { asOf: "2026-12-01", source: "Example list", stages: [{ label: "asked for a proposal", value: 3, tone: "strong" }] };
  const income = { asOf: "2026-12-01", note: "Not audited.", lines: [{ label: "Example", amount: 100, covers: "Gross, 2026" }] };
  assert.ok(ok({ pipeline, income, teamNote: "Six people." }));
  assert.ok(!ok({ pipeline: { ...pipeline, stages: [{ label: "x", value: 1.5 }] } }));
  assert.ok(!ok({ pipeline: { ...pipeline, stages: [{ label: "x", value: 0 }] } }));
  assert.ok(!ok({ income: { ...income, note: undefined } }));
  assert.ok(!ok({ income: { ...income, lines: [{ label: "Example", amount: 100 }] } }));
});

test("a private team photo opens for any valid link, and the round's amounts are checked", () => {
  const team = [{ ...SAMPLE.team[0], image: undefined, photo: "someone.jpg" }];
  const s = { ...SAMPLE, team } as Snapshot;
  assert.equal(findPaper(s, "someone", false)?.file, "someone.jpg");
  const ok = (over: object) => validateSnapshot({ ...SAMPLE, approvedBy: "CEO", ...over }).ok;
  assert.ok(ok({ team }));
  assert.ok(!ok({ team: [{ ...team[0], photo: "../secret.jpg" }] }));
  assert.ok(ok({ team: [{ ...team[0], linkedin: "https://www.linkedin.com/in/some-one-123/" }] }));
  for (const linkedin of ["javascript:alert(1)", "https://linkedin.com.example.com/in/x", "http://www.linkedin.com/in/x"]) assert.ok(!ok({ team: [{ ...team[0], linkedin }] }));
  const half = { label: "A", pct: 50, amount: 5 };
  assert.ok(ok({ ask: { ...SAMPLE.ask, useOfFunds: [half, half], part: { title: "Inside A", lines: [{ label: "x", amount: 5 }] } } }));
  assert.ok(!ok({ ask: { ...SAMPLE.ask, useOfFunds: [half, { ...half, amount: -1 }] } }));
  assert.ok(!ok({ ask: { ...SAMPLE.ask, part: { title: "Inside A", lines: [] } } }));
});
