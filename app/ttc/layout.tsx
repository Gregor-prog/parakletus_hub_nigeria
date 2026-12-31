import type { Metadata, Viewport } from "next";
import "../_landing/landing.css";
import "./ttc.css";
import { andika, besley, playwrite } from "./fonts";
import { Visits } from "../_landing/visits";

const description = "Practical digital and AI training for teachers, school administrators and education leaders in Nigeria. For teachers, schools and sponsors.";

export const metadata: Metadata = {
  metadataBase: new URL("https://ttc.parakletushub.com"),
  title: "Teacher Training Course in EdTech (TTC): train one teacher, reach every class",
  description,
  icons: { icon: "/ttc-icon.svg" },
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "TTC in EdTech", title: "Train one teacher, reach every class", description, url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f6a9bc" };

export default function TtcLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${besley.variable} ${andika.variable} ${playwrite.variable}`} style={{ display: "contents" }}>{children}<Visits /></div>;
}
