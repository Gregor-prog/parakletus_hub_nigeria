import type { Metadata } from "next";

export const metadata: Metadata = { title: "Private briefing" };

const COPY: Record<string, { title: string; body: string }> = {
  expired: {
    title: "Your access window has closed",
    body: "Briefings are open for a limited time. If you'd like to continue the conversation, ask the Parakletus team for a fresh link.",
  },
  revoked: {
    title: "This invitation has been withdrawn",
    body: "If you still need access, contact the Parakletus team and we'll send a new link.",
  },
  default: {
    title: "This is a private briefing",
    body: "Access is by personal invitation only. Open the link you were sent, or contact the Parakletus team.",
  },
};

export default async function EndedPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { r } = await searchParams;
  const copy = COPY[r ?? ""] ?? COPY.default;
  return (
    <main className="gate">
      <img className="gate-dot" src="/dataroom/parakletus-logo.png" alt="Parakletus" width="110" height="110" />
      <h1>{copy.title}</h1>
      <p className="big">{copy.body}</p>
      <a className="mail" href="mailto:info@parakletushub.ng">
        info@parakletushub.ng
      </a>
    </main>
  );
}
