import type { Metadata } from "next";

export const metadata: Metadata = { title: "GSI Buildathon terms", alternates: { canonical: "/terms" } };

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
