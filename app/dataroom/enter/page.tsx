import type { Metadata } from "next";
import { EnterClient } from "./enter-client";

export const metadata: Metadata = { title: "Opening your briefing" };

export default function EnterPage() {
  return (
    <main className="gate">
      <EnterClient />
    </main>
  );
}
