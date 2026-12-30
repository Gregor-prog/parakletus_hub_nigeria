import type { Metadata } from "next";
import localFont from "next/font/local";
import "../_landing/landing.css";
import "./trca.css";
import { tight } from "../_landing/fonts";

/** The mentor's handwriting. SIL Open Font License. */
const hand = localFont({ src: "../_landing/fonts/kalam-latin.woff2", variable: "--ld-hand", display: "swap", preload: false });

const description = "Free monthly webinars, paid training and mentorship for researchers across Africa. Register your interest.";

export const metadata: Metadata = {
  metadataBase: new URL("https://trca.parakletushub.com"),
  title: "The Research Collective Africa: learn research with other people",
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "The Research Collective Africa", title: "Nobody should have to learn research alone", description, url: "/" },
  twitter: { card: "summary_large_image" },
};

export default function TrcaLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${tight.variable} ${hand.variable}`} style={{ display: "contents" }}>{children}</div>;
}
