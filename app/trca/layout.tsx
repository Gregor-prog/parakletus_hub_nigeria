import type { Metadata, Viewport } from "next";
import "../_landing/landing.css";
import "./trca.css";
import { ojuju, schibsted } from "./fonts";
import { Visits } from "../_landing/visits";

const description = "Free monthly webinars, a 10-day research course, mentorship and a community for students, researchers and academics across Africa.";

export const metadata: Metadata = {
  metadataBase: new URL("https://trca.parakletushub.com"),
  title: "The Research Collective Africa: better research, together",
  description,
  icons: { icon: "/trca/icon.svg" },
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "The Research Collective Africa", title: "Better research, together", description, url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffc42e" };

export default function TrcaLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${ojuju.variable} ${schibsted.variable}`} style={{ display: "contents" }}>{children}<Visits /></div>;
}
