/**
 * Where the programme catalogue lives: one JSON file in a private GitHub repo, so every change has
 * a name, a date and a way back. Server only.
 *
 *   PROGRAMMES_REPO    owner/name of the private repo (the file is programmes.json at its root)
 *   PROGRAMMES_TOKEN   a fine-grained token for that one repo, Contents: read and write
 *   PROGRAMMES_LOCAL_FILE  development only: the same file on this computer
 *
 * With none of them set, the pages show DEFAULTS and the console can look but not save.
 */
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { readEnv } from "../admin/config.ts";
import { DEFAULTS } from "./defaults.ts";
import type { Catalogue, PublicSite, SiteKey } from "./model.ts";
import { publicView, readCatalogue } from "./model.ts";

export const PROGRAMMES_TAG = "programmes";
const FILE = "programmes.json";

const localFile = () => (process.env.NODE_ENV === "production" ? "" : readEnv("PROGRAMMES_LOCAL_FILE"));
const repo = () => {
  const r = readEnv("PROGRAMMES_REPO");
  return /^[\w.-]+\/[\w.-]+$/.test(r) ? r : "";
};
const token = () => readEnv("PROGRAMMES_TOKEN");
const api = () => `${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${repo()}/contents/${FILE}`;
const headers = () => ({ Authorization: `Bearer ${token()}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "parakletus-hub" });

export const storeReady = () => Boolean(localFile() || (repo() && token()));

/** `version` is what was read; saving over a newer one is refused. Empty when there is no file yet. */
export type Stored = { catalogue: Catalogue; version: string; from: "store" | "defaults"; problem?: string };

function parse(json: string, version: string): Stored {
  const { catalogue, errors } = readCatalogue(JSON.parse(json));
  if (errors.length) throw new Error(errors[0]);
  return { catalogue, version, from: "store" };
}

const localVersion = (json: string) => createHash("sha1").update(json).digest("hex");

async function read(fresh: boolean): Promise<Stored> {
  const file = localFile();
  if (file) {
    const json = await readFile(file, "utf8").catch(() => null);
    return json === null ? { catalogue: DEFAULTS, version: "", from: "defaults" } : parse(json, localVersion(json));
  }
  if (!storeReady()) return { catalogue: DEFAULTS, version: "", from: "defaults" };
  const res = await fetch(api(), { headers: headers(), signal: AbortSignal.timeout(8_000), ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: 300, tags: [PROGRAMMES_TAG] } }) });
  if (res.status === 404) {
    // The repo is there and the token works, but nothing has been saved yet. A wrong name looks the
    // same to GitHub, so the console says which repo it tried.
    return { catalogue: DEFAULTS, version: "", from: "defaults", problem: `Nothing saved in ${repo()} yet.` };
  }
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const { content, sha } = (await res.json()) as { content: string; sha: string };
  return parse(Buffer.from(content, "base64").toString("utf8"), sha);
}

/** For the console: always the latest, and says what went wrong. */
export async function loadForEditing(): Promise<Stored> {
  try {
    return await read(true);
  } catch (e) {
    return { catalogue: DEFAULTS, version: "", from: "defaults", problem: `Couldn't read the saved copy: ${(e as Error).message}` };
  }
}

const withoutFees = (c: Catalogue): Catalogue => {
  const quiet = (s: Catalogue["trca"]) => ({ ...s, programmes: s.programmes.map((p) => ({ ...p, fee: { ...p.fee, amount: null, text: "Ask us", from: false, per: "" } })) });
  return { ...c, trca: quiet(c.trca), ttc: quiet(c.ttc) };
};

/** For the public pages. When the saved copy can't be read, old fees must not stand in for it. */
export async function loadSite(site: SiteKey): Promise<PublicSite> {
  try {
    return publicView((await read(false)).catalogue[site]);
  } catch (e) {
    console.error("[programmes] showing the built-in copy without fees:", (e as Error).message);
    return publicView(withoutFees(DEFAULTS)[site]);
  }
}

/** A save hands back the new version, so the same page can go on editing. */
export type Saved = { ok: true; version: string } | { ok: false; error: string };

export async function save(catalogue: Catalogue, version: string, by: string): Promise<Saved> {
  const next: Catalogue = { ...catalogue, edited: { by, at: new Date().toISOString() } };
  const json = `${JSON.stringify(next, null, 2)}\n`;
  const file = localFile();
  if (file) {
    const now = await loadForEditing();
    if (now.version !== version) return { ok: false, error: STALE };
    await writeFile(file, json);
    return { ok: true, version: localVersion(json) };
  }
  if (!storeReady()) return { ok: false, error: "Nowhere to save yet: PROGRAMMES_REPO and PROGRAMMES_TOKEN are not set." };
  const res = await fetch(api(), {
    method: "PUT",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({ message: `Programmes edited by ${by}`, content: Buffer.from(json).toString("base64"), ...(version ? { sha: version } : {}) }),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  }).catch(() => null);
  if (!res) return { ok: false, error: "GitHub didn't answer. Nothing was saved; try again in a minute." };
  if (res.status === 409 || res.status === 422) return { ok: false, error: STALE };
  if (!res.ok) return { ok: false, error: `GitHub refused to save (${res.status}). Check that the token can write to the repo.` };
  const { content } = (await res.json().catch(() => ({}))) as { content?: { sha?: string } };
  return { ok: true, version: content?.sha ?? "" };
}

const STALE = "Somebody else saved a change while this page was open. Reload to see it, then make yours again.";
