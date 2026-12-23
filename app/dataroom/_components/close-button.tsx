"use client";

import { useTransition } from "react";
import { leave } from "../actions";

/** Ends this browser's access. A full page load, so the proxy decides what shows next. */
export function CloseButton() {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className="close"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await leave();
          window.location.replace("/");
        })
      }
    >
      {pending ? "Closing…" : "Close this briefing"}
    </button>
  );
}
