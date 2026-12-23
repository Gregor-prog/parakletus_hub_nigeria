import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanLabel, createInvite, verifyInvite } from "./invite.ts";
import { SAMPLE, mayShow, validateSnapshot } from "./snapshot.ts";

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
