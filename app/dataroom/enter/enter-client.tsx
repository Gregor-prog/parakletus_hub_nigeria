"use client";

import { useEffect, useRef, useState } from "react";
import { redeem } from "../actions";

const MESSAGES: Record<string, string> = {
  missing: "This page needs the private link you were sent. Open it again from the original message.",
  malformed: "That link looks incomplete. Open it again from the original message, without editing it.",
  "bad-signature": "That link isn't valid. Ask the Parakletus team for a new one.",
  expired: "This invitation has expired. Ask the Parakletus team for a fresh link.",
  revoked: "This invitation has been withdrawn. Ask the Parakletus team if you still need access.",
  unconfigured: "Briefings aren't available right now. Please try again later.",
};

export function EnterClient() {
  const [state, setState] = useState<"checking" | "welcome" | "error">("checking");
  const [reason, setReason] = useState("missing");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // Tokens are base64url, so the hash is used as is (decoding throws on a mangled link).
    const token = window.location.hash.slice(1);
    // Drop the token from the address bar and history straight away.
    window.history.replaceState(null, "", window.location.pathname);
    if (!token) {
      queueMicrotask(() => setState("error"));
      return;
    }
    redeem(token)
      .then((r) => {
        if (r.ok) {
          setState("welcome");
          setTimeout(() => window.location.replace("/"), 1100);
        } else {
          setReason(r.reason);
          setState("error");
        }
      })
      .catch(() => {
        setReason("unconfigured");
        setState("error");
      });
  }, []);

  return (
    <div role="status" aria-live="polite">
      <img className={`gate-dot is-${state}`} src="/dataroom/parakletus-logo.png" alt="Parakletus" width="110" height="110" />
      {state === "checking" && <h1>Opening your private briefing…</h1>}
      {state === "welcome" && <h1>Welcome. Your briefing is ready.</h1>}
      {state === "error" && (
        <>
          <h1>We couldn&rsquo;t open this briefing</h1>
          <p className="big">{MESSAGES[reason] ?? MESSAGES.malformed}</p>
        </>
      )}
    </div>
  );
}
