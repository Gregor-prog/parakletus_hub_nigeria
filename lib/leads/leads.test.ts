import { test } from "node:test";
import assert from "node:assert/strict";
import { alertParams } from "./alert.ts";
import { BRANDS } from "./brands.ts";
import { confirmationMail, selfMailto, teamMail } from "./mail.ts";
import { tooMany } from "./throttle.ts";
import { greetingName, readLead, validEmail } from "./validate.ts";

const base = { kind: "researcher", name: "Ada Obi", email: " Ada@Uni.edu.ng ", picks: ["webinars"] };

test("a good lead is tidied and accepted", () => {
  const { lead, errors } = readLead(BRANDS.gsi, base);
  assert.deepEqual(errors, {});
  assert.equal(lead.email, "ada@uni.edu.ng");
});

test("each form asks for what it needs", () => {
  assert.ok(readLead(BRANDS.gsi, { ...base, kind: "journal" }).errors.organisation);
  assert.ok(readLead(BRANDS.gsi, { ...base, kind: "admin" }).errors.kind);
  assert.ok(readLead(BRANDS.trca, { ...base, kind: "institution" }).errors.organisation);
  for (const kind of ["webinar", "training", "community"]) assert.deepEqual(readLead(BRANDS.trca, { ...base, kind }).errors, {});
  assert.deepEqual(readLead(BRANDS.trca, { ...base, kind: "webinar", picks: "methods" }).lead.picks, ["methods"]);
  assert.deepEqual(readLead(BRANDS.trca, { ...base, kind: "webinar", picks: ["other"] }).lead.picks, []);
  assert.deepEqual(readLead(BRANDS.ttc, { ...base, kind: "teacher", picks: [] }).errors, {});
});

test("consent is only ever an explicit tick", () => {
  for (const consent of [undefined, false, "", "no", "on", 1, "true"]) assert.equal(readLead(BRANDS.gsi, { ...base, consent }).lead.consent, false);
  assert.equal(readLead(BRANDS.gsi, { ...base, consent: "yes" }).lead.consent, true);
});

test("bad addresses and odd types are refused, not crashed on", () => {
  for (const e of ["", "a", "a@b", "a@b.c", "a b@c.com", "a@b.com,c@d.com", "<a@b.com>"]) assert.equal(validEmail(e), false, e);
  assert.ok(readLead(BRANDS.gsi, { name: {}, email: [], kind: 4 }).errors.email);
  assert.equal(readLead(BRANDS.gsi, { ...base, name: "A\r\nBcc: x@y.com" }).lead.name.includes("\n"), false);
  assert.equal(readLead(BRANDS.gsi, { ...base, notes: "x".repeat(5000) }).lead.notes.length, 1000);
});

test("the confirmation never repeats a stranger's words", () => {
  assert.equal(greetingName("Ọláídé Bello"), "Ọláídé");
  for (const n of ["http://bad.example", "Win-$500 now", "<b>hi</b>"]) assert.equal(greetingName(n), "", n);
  const { lead } = readLead(BRANDS.trca, { ...base, name: "http://bad.example x", notes: "visit bad.example", organisation: "bad.example" });
  const mail = confirmationMail(BRANDS.trca, lead);
  assert.ok(!mail.html.includes("bad.example") && !mail.text.includes("bad.example"));
});

test("the team email carries every answer, escaped", () => {
  const { lead } = readLead(BRANDS.ttc, { ...base, picks: ["ai"], notes: "<script>x</script>\nline 2", phone: "0800" });
  const mail = teamMail(BRANDS.ttc, lead, "2026-12-30T00:00:00Z");
  assert.ok(!mail.html.includes("<script>"));
  for (const want of ["Ada Obi", "ada@uni.edu.ng", "Using AI", "0800", "line 2", "don't add them"]) assert.ok(mail.text.includes(want), want);
});

test("repeat posts are slowed, then allowed again", () => {
  assert.equal(tooMany("k", 2, 1000, 0), false);
  assert.equal(tooMany("k", 2, 1000, 1), false);
  assert.equal(tooMany("k", 2, 1000, 2), true);
  assert.equal(tooMany("k", 2, 1000, 1001), false);
});

test("answers can be sent by email when the form can't save them", () => {
  const { lead } = readLead(BRANDS.gsi, { ...base, notes: "", organisation: "A & B = ?" });
  const link = selfMailto(BRANDS.gsi, lead, "team@example.org");
  const q = new URLSearchParams(link.split("?")[1]);
  assert.ok(link.startsWith("mailto:team@example.org?"));
  assert.match(q.get("body") ?? "", /Name: Ada Obi\r\nEmail: ada@uni\.edu\.ng\r\nType: Researcher\r\nOrganisation: A & B = \?/);
  assert.match(q.get("body") ?? "", /News by email: No/);
});

test("the stand-in alert fills the template it borrows", () => {
  const { lead } = readLead(BRANDS.ttc, { ...base, kind: "teacher", picks: ["ai"], phone: "0800" });
  const params = alertParams(BRANDS.ttc, lead, "2026-12-31T00:00:00Z", true);
  assert.deepEqual(Object.keys(params), ["username", "Email", "message"]);
  assert.equal(params.username, "Ada Obi (TTC signup)");
  assert.equal(params.Email, "ada@uni.edu.ng");
  for (const want of ["New TTC signup", "Using AI", "0800", "don't add them"]) assert.ok(params.message.includes(want), want);
  assert.ok(!params.message.includes("NOT SAVED"));
  const lost = alertParams(BRANDS.ttc, lead, "2026-12-31T00:00:00Z", false);
  assert.equal(lost.username, "Ada Obi (TTC signup, not saved)");
  assert.match(lost.message, /^NOT SAVED IN BREVO\. Please add this person to "TTC enquiries" by hand\.\n\nNew TTC signup/);
});
