"use client";

import { useEffect, useState } from "react";

/** Time left on this link. Reloads into the closed page when it runs out. */
export function Countdown({ exp }: { exp: number }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const s = exp - Math.floor(Date.now() / 1000);
      setLeft(s);
      if (s <= 0) {
        clearInterval(t);
        window.location.reload();
      }
    };
    const t = setInterval(tick, 1000);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(t);
      clearTimeout(first);
    };
  }, [exp]);
  if (left === null) return null;
  const s = Math.max(0, left);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return <>{d ? `${d} d ${h} h left` : h ? `${h} h ${m} m left` : `${m} m ${s % 60} s left`}</>;
}
