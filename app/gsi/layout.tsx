import type { Metadata, Viewport } from "next";
import "../_landing/landing.css";
import "./home.css";
import { anek } from "./fonts";
import { Visits } from "../_landing/visits";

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

export const viewport: Viewport = { themeColor: "#f2f6f2" };

export default function GsiLayout({ children }: { children: React.ReactNode }) {
  return <div className={anek.variable} style={{ display: "contents" }}>{children}<Visits /></div>;
}
