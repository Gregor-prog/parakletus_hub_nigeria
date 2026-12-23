"use server";

import { requireDataRoomIssuer } from "@/lib/nexus/access";
import { readEnv } from "@/lib/admin/config";
import { DEFAULT_HOURS, cleanLabel, createInvite } from "@/lib/dataroom/invite";
import { loadSnapshot, mayShow } from "@/lib/dataroom/snapshot";

export type CreateLinkState =
  | undefined
  | { ok: false; error: string }
  | { ok: true; link: string; id: string; name: string; org: string; exp: number; papers: boolean };

function dataRoomBaseUrl(): string {
  const configured = readEnv("DATAROOM_PUBLIC_URL");
  if (configured) return configured.replace(/\/+$/, "");
  return process.env.NODE_ENV === "production" ? "https://dataroom.parakletushub.com" : "http://dataroom.localhost:3002";
}

export async function createInviteLink(_prev: CreateLinkState, form: FormData): Promise<CreateLinkState> {
  const issuer = await requireDataRoomIssuer();

  const test = form.get("kind") === "test";
  const name = cleanLabel(String(form.get("name") ?? "")) || (test ? issuer.user : "");
  const org = test ? "Test link" : cleanLabel(String(form.get("org") ?? ""));
  const hours = Number(form.get("hours") ?? DEFAULT_HOURS);
  if (!name) return { ok: false, error: "Add the person's name; it appears in their greeting and watermark." };
  if (!Number.isFinite(hours)) return { ok: false, error: "Pick how long the link should work." };

  if (!mayShow((await loadSnapshot()).snapshot, test)) return { ok: false, error: "Load a signed-off report first, or make a test link to check the page yourself." };

  const papers = form.get("papers") === "1";
  const made = createInvite(name, org, hours, undefined, test, papers);
  if (!made) {
    return {
      ok: false,
      error: "Investor links aren't configured. Set DATAROOM_INVITE_SECRET (32+ characters) in the environment and redeploy.",
    };
  }
  console.info(JSON.stringify({ event: "dataroom.invite.created", test, papers, at: new Date().toISOString(), by: issuer.user, id: made.invite.id, org: made.invite.o, exp: made.invite.exp }));
  return {
    ok: true,
    link: `${dataRoomBaseUrl()}/enter#${made.token}`,
    id: made.invite.id,
    name: made.invite.n,
    org: made.invite.o,
    exp: made.invite.exp,
    papers,
  };
}
