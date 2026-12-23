/**
 * Data Room investor access: signed, time-limited invites.
 *
 * An invite is `base64url(payload).base64url(HMAC-SHA256(payload))`, signed with
 * DATAROOM_INVITE_SECRET (separate from the admin session secret, so an admin
 * cookie can never open the Data Room and a Data Room link can never open the console).
 *
 * The link carries the token in the URL fragment (#...), which browsers never
 * send to the server, so it stays out of server logs and Referer headers. The
 * /enter page posts it once; the server checks it and stores it in a
 * host-only HttpOnly cookie that expires with the invite.
 *
 * Revocation without a database:
 *   DATAROOM_REVOKED     comma-separated invite IDs that no longer work
 *   DATAROOM_NOT_BEFORE  ISO time; every invite issued before it stops working
 *                     (the "revoke all" switch)
 *   rotating DATAROOM_INVITE_SECRET also voids everything.
 *
 * Server-only: never import from a client component.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { readEnv } from "../admin/config.ts";

export const DATAROOM_COOKIE = process.env.NODE_ENV === "production" ? "__Host-phn_dataroom" : "phn_dataroom";

export const MIN_HOURS = 1;
export const MAX_HOURS = 24 * 7;
export const DEFAULT_HOURS = 24;

export type Invite = {
  v: 1;
  id: string; // short random ID, used for revocation and access logs
  n: string; // viewer name, shown in the greeting and watermark
  o: string; // organisation
  iat: number; // issued at (unix seconds)
  exp: number; // expires at (unix seconds)
  t?: 1; // test link: may open the sample page on the live site
  p?: 1; // may open locked company papers
};

export type InviteCheck =
  | { ok: true; invite: Invite }
  | { ok: false; reason: "missing" | "malformed" | "bad-signature" | "expired" | "revoked" | "unconfigured" };

function secret(): string | null {
  const s = readEnv("DATAROOM_INVITE_SECRET");
  return s.length >= 32 ? s : null;
}

export function isDataRoomConfigured(): boolean {
  return secret() !== null;
}

function sign(data: string, key: string): string {
  return createHmac("sha256", key).update(data).digest("base64url");
}

/** Strip control characters and cap length, so names render safely in the watermark. */
export function cleanLabel(raw: string, max = 80): string {
  return raw
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function createInvite(
  name: string,
  org: string,
  hours: number,
  now = Math.floor(Date.now() / 1000),
  test = false,
  papers = false,
): { token: string; invite: Invite } | null {
  const key = secret();
  if (!key) return null;
  const h = Math.min(test ? DEFAULT_HOURS : MAX_HOURS, Math.max(MIN_HOURS, Math.round(hours)));
  const invite: Invite = {
    v: 1,
    id: randomBytes(6).toString("base64url"),
    n: cleanLabel(name),
    o: cleanLabel(org),
    iat: now,
    exp: now + h * 3600,
    ...(test ? { t: 1 as const } : {}),
    ...(papers ? { p: 1 as const } : {}),
  };
  const body = Buffer.from(JSON.stringify(invite)).toString("base64url");
  return { token: `${body}.${sign(body, key)}`, invite };
}

function revokedIds(): Set<string> {
  return new Set(
    readEnv("DATAROOM_REVOKED")
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

function notBefore(): number {
  const raw = readEnv("DATAROOM_NOT_BEFORE");
  if (!raw) return 0;
  const t = Date.parse(raw);
  return Number.isFinite(t) ? Math.floor(t / 1000) : 0;
}

export function verifyInvite(token: string | undefined | null, now = Math.floor(Date.now() / 1000)): InviteCheck {
  const key = secret();
  if (!key) return { ok: false, reason: "unconfigured" };
  if (!token) return { ok: false, reason: "missing" };
  if (token.length > 2048) return { ok: false, reason: "malformed" };

  const dot = token.indexOf(".");
  if (dot <= 0 || dot !== token.lastIndexOf(".")) return { ok: false, reason: "malformed" };
  const body = token.slice(0, dot);
  const given = Buffer.from(token.slice(dot + 1), "base64url");
  const expected = Buffer.from(sign(body, key), "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return { ok: false, reason: "bad-signature" };

  let invite: Invite;
  try {
    invite = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Invite;
  } catch {
    return { ok: false, reason: "malformed" };
  }
  if (
    invite?.v !== 1 ||
    typeof invite.id !== "string" ||
    typeof invite.n !== "string" ||
    typeof invite.o !== "string" ||
    typeof invite.iat !== "number" ||
    typeof invite.exp !== "number"
  ) {
    return { ok: false, reason: "malformed" };
  }
  if (invite.exp <= now) return { ok: false, reason: "expired" };
  if (invite.iat < notBefore() || revokedIds().has(invite.id)) return { ok: false, reason: "revoked" };
  return { ok: true, invite };
}

/** Cookie lives exactly as long as the invite. */
export function inviteCookieOptions(invite: Invite, now = Math.floor(Date.now() / 1000)) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: Math.max(0, invite.exp - now),
  };
}

/** Minimal access log line (Vercel/host logs). No token, no IP, no email. */
export function logAccess(event: "dataroom.enter" | "dataroom.denied" | "dataroom.paper", detail: Record<string, string | number>) {
  console.info(JSON.stringify({ event, at: new Date().toISOString(), ...detail }));
}
