import type { Metadata } from "next";
import "../_landing/landing.css";
import "./home.css";
import { tight, tightExt } from "../_landing/fonts";

const description = "An open index of journals and papers from Africa and the wider Global South, in the languages they were written in. We're building it now. Join the waitlist.";

export const metadata: Metadata = {
  metadataBase: new URL("https://gsi.parakletushub.com"),
  title: "Global South Index: a permanent home for research the world overlooks",
  description,
  icons: { icon: "/gsi-logo.png" },
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Global South Index", title: "Research the world overlooks deserves a permanent home", description, url: "/" },
  twitter: { card: "summary_large_image" },
};

export default function GsiLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${tight.variable} ${tightExt.variable}`} style={{ display: "contents" }}>{children}</div>;
}
