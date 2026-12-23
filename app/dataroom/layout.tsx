import type { Metadata, Viewport } from "next";
import "./dataroom.css";

export const metadata: Metadata = {
  title: { default: "Data Room · Parakletus", template: "%s · Parakletus Data Room" },
  description: "Private briefing.",
  robots: { index: false, follow: false, nocache: true, noarchive: true, nosnippet: true, noimageindex: true },
  icons: { icon: "/favicon.png" },
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#EE7C24" };

export default function DataRoomLayout({ children }: { children: React.ReactNode }) {
  return <div className="dr">{children}</div>;
}
