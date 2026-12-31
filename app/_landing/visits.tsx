import { Analytics } from "@vercel/analytics/next";

/** Off until NEXT_PUBLIC_ANALYTICS=1. No cookies; it counts visits, not people. */
export const COUNTING = process.env.NEXT_PUBLIC_ANALYTICS === "1";
export const Visits = () => (COUNTING ? <Analytics /> : null);
