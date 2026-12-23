/**
 * Nexus access (brief §5): deny by default. Being the console admin does NOT
 * grant Nexus; a person must be listed in NEXUS_ACCESS with a role and the
 * brands they may see. Checked server-side on every Nexus page.
 *
 *   NEXUS_ACCESS="evander:executive:*;emmanuel:executive:*;cx:viewer:paralearn|publishing"
 *
 * Roles
 *   executive  milestones + finance for the listed brands; IJSDS only if
 *              NEXUS_IJSDS_APPROVED=1
 *   finance    milestones + finance for the listed brands
 *   viewer     milestones only
 */
import { notFound } from "next/navigation";
import { normalizeUsername, readEnv } from "../admin/config";
import { requireSession } from "../admin/dal";
import { BRANDS, type BrandKey, isBrand } from "./model.ts";

export type NexusRole = "executive" | "finance" | "viewer";

export type NexusAccess = {
  user: string;
  role: NexusRole;
  brands: Set<BrandKey>; // what this person may see
  canFinance: boolean;
  canRestricted: boolean; // IJSDS inside roll-ups
  devOverride: boolean;
};

function parse(user: string): Omit<NexusAccess, "user" | "devOverride"> | null {
  for (const entry of readEnv("NEXUS_ACCESS").split(";")) {
    const [u, role, brands] = entry.split(":").map((s) => s?.trim() ?? "");
    if (!u || normalizeUsername(u) !== user) continue;
    if (role !== "executive" && role !== "finance" && role !== "viewer") return null;
    const list =
      brands === "*" || !brands
        ? BRANDS.map((b) => b.key)
        : brands.split("|").map((b) => b.trim()).filter(isBrand);
    const approved = readEnv("NEXUS_IJSDS_APPROVED") === "1";
    const set = new Set<BrandKey>(list.filter((b) => b !== "ijsds" || approved || brands !== "*"));
    return { role, brands: set, canFinance: role !== "viewer", canRestricted: role === "executive" && approved };
  }
  return null;
}

/** The signed-in admin's Nexus grant, or null. Being an admin alone grants nothing. */
export async function nexusAccess(): Promise<NexusAccess | null> {
  const session = await requireSession();
  const grant = parse(session.sub);
  if (grant) return { user: session.sub, ...grant, devOverride: false };
  if (process.env.NODE_ENV !== "production" && !readEnv("NEXUS_ACCESS")) {
    // Local preview only: never in production.
    return { user: session.sub, role: "executive", brands: new Set(BRANDS.map((b) => b.key)), canFinance: true, canRestricted: false, devOverride: true };
  }
  return null;
}

/** For Nexus pages: the admin session AND a Nexus grant, or a 404. */
export async function requireNexus(): Promise<NexusAccess> {
  const access = await nexusAccess();
  if (!access) notFound();
  return access;
}

/** Investor links disclose company information: executives only. */
export async function requireDataRoomIssuer(): Promise<NexusAccess> {
  const access = await nexusAccess();
  if (!access || access.role !== "executive") notFound();
  return access;
}
