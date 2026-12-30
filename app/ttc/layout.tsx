import type { Metadata } from "next";
import "../_landing/landing.css";
import "./ttc.css";
import { tight } from "../_landing/fonts";

const description = "Practical training for teachers in AI, teaching methods, assessment and school data, and partnerships for schools and institutions.";

export const metadata: Metadata = {
  metadataBase: new URL("https://ttc.parakletushub.com"),
  title: "TTC in EdTech: practical technology training for teachers",
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "TTC in EdTech", title: "Train one teacher, reach every class", description, url: "/" },
  twitter: { card: "summary_large_image" },
};

export default function TtcLayout({ children }: { children: React.ReactNode }) {
  return <div className={tight.variable} style={{ display: "contents" }}>{children}</div>;
}
