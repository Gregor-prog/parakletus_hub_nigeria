/**
 * proxy.ts already turns away requests without a valid invite, but every Data Room
 * page checks again here, so a routing mistake can't expose the briefing.
 */
import { cookies } from "next/headers";
import { DATAROOM_COOKIE, verifyInvite, type InviteCheck } from "./invite";

export async function currentInvite(): Promise<InviteCheck> {
  const jar = await cookies();
  return verifyInvite(jar.get(DATAROOM_COOKIE)?.value);
}
