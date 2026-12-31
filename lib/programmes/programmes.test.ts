import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { DEFAULTS } from "./defaults.ts";
import type { Catalogue } from "./model.ts";
import { feeText, publicView, readCatalogue } from "./model.ts";
import { loadForEditing, loadSite, save } from "./store.ts";

const copy = () => structuredClone(DEFAULTS) as Catalogue;

test("the built-in list is valid, all proposed, and names no facilitator", () => {
  const { catalogue, errors } = readCatalogue(DEFAULTS);
  assert.deepEqual(errors, []);
  for (const site of [catalogue.trca, catalogue.ttc]) {
    assert.equal(site.facilitators.length, 0);
    for (const p of site.programmes) {
      assert.equal(p.fee.standing, "proposed");
      assert.equal(p.registration, "interest");
      assert.ok(!p.points.some((x) => /penpal/i.test(x)), "PenPal access is planned, never promised");
    }
  }
});

test("the public view drops hidden programmes and facilitators who haven't agreed", () => {
  const c = copy();
  c.trca.programmes[0].shown = false;
  c.trca.facilitators = [
    { id: "a", name: "Not Yet", role: "", bio: "", approved: false },
    { id: "b", name: "Said Yes", role: "", bio: "", approved: true },
  ];
  const seen = JSON.stringify(publicView(c.trca));
  assert.ok(!publicView(c.trca).programmes.some((p) => p.id === "essential"));
  assert.ok(!seen.includes("Not Yet"));
  assert.ok(seen.includes("Said Yes"));
});

test("approval must be an explicit yes", () => {
  const c = copy() as unknown as { ttc: { facilitators: unknown[] } };
  c.ttc.facilitators = [{ name: "Someone", approved: "true" }];
  assert.equal(readCatalogue(c).catalogue.ttc.facilitators[0].approved, false);
});

test("fees are read and written plainly", () => {
  const f = copy().trca.programmes[0].fee;
  assert.equal(feeText(f), "₦10,000");
  assert.equal(feeText({ ...f, from: true }), "From ₦10,000");
  assert.equal(feeText({ ...f, amount: 0 }), "Free");
  assert.equal(feeText({ ...f, amount: null }), "On request");
  const c = copy() as unknown as { trca: { programmes: { fee: { amount: unknown } }[] } };
  c.trca.programmes[0].fee.amount = "ten";
  assert.equal(readCatalogue(c).errors.length, 1);
});

test("an older copy can't overwrite a newer one", async () => {
  const dir = await mkdtemp(join(tmpdir(), "programmes-"));
  process.env.PROGRAMMES_LOCAL_FILE = join(dir, "programmes.json");
  try {
    const first = await save(copy(), "", "ada");
    assert.ok(first.ok);
    assert.equal((await loadForEditing()).version, first.ok && first.version);
    const late = await save(copy(), "", "bola");
    assert.equal(late.ok, false);
    assert.equal(JSON.parse(await readFile(process.env.PROGRAMMES_LOCAL_FILE, "utf8")).edited.by, "ada");
  } finally {
    delete process.env.PROGRAMMES_LOCAL_FILE;
    await rm(dir, { recursive: true });
  }
});

test("when the saved copy can't be read, no old fee is shown", async () => {
  process.env.PROGRAMMES_REPO = "someone/private";
  process.env.PROGRAMMES_TOKEN = "x";
  process.env.GITHUB_API_URL = "http://127.0.0.1:9";
  const quiet = console.error;
  console.error = () => {};
  try {
    const site = await loadSite("ttc");
    assert.ok(site.programmes.length > 0);
    assert.ok(site.programmes.every((p) => feeText(p.fee) === "Ask us"));
  } finally {
    console.error = quiet;
    delete process.env.PROGRAMMES_REPO;
    delete process.env.PROGRAMMES_TOKEN;
    delete process.env.GITHUB_API_URL;
  }
});
