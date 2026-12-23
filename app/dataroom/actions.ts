"use server";

import { cookies } from "next/headers";
import { DATAROOM_COOKIE, inviteCookieOptions, logAccess, verifyInvite } from "@/lib/dataroom/invite";

export type RedeemResult = { ok: true } | { ok: false; reason: string };

/** Exchanges the token from the link's #fragment for a cookie that expires with the invite. */
export async function redeem(token: string): Promise<RedeemResult> {
  const check = verifyInvite(typeof token === "string" ? token.trim() : "");
  if (!check.ok) {
    logAccess("dataroom.denied", { reason: check.reason });
    return { ok: false, reason: check.reason };
  }
  (await cookies()).set(DATAROOM_COOKIE, token.trim(), inviteCookieOptions(check.invite));
  logAccess("dataroom.enter", { id: check.invite.id, org: check.invite.o, exp: check.invite.exp });
  return { ok: true };
}

export async function leave() {
  // Browsers ignore changes to a __Host- cookie that lack Secure, so expire it
  // with the same attributes it was set with.
  (await cookies()).set(DATAROOM_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
}
