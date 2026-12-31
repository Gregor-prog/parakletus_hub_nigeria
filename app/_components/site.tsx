import type { Metadata } from "next";
import "./site.css";
import { brands, cut, hub, pen, yoruba } from "./fonts";
import SiteFooter from "./site-footer";
import SiteNav from "./site-nav";

/** Without JavaScript the scenes lie flat and read as a page. */
/** The picture and title a link to any public page shows when it is shared. */
export const share = (title: string, description: string): Metadata => ({
  metadataBase: new URL("https://parakletushub.com"), title, description,
  openGraph: { title, description, siteName: "Parakletus Hub Nigeria", images: [{ url: "/hub-share.png", width: 1200, height: 630, alt: "Nobody should do this alone. Large patterned leaves from the Parakletus tree." }] },
  twitter: { card: "summary_large_image" },
});

const PLAIN = `.st{height:auto!important}.st-view{position:static!important;height:auto!important}
.st-art,.st-index{display:none!important}.st-stop{display:grid!important;padding:60px var(--edge)!important}.st-stop .fg{display:block!important}
.st-hero,.st-say,.st-stop,.st-end,.st-stop>div{position:static!important;opacity:1!important;visibility:visible!important;width:auto!important}
.st-end{padding:60px var(--edge)!important}.st-end>div,.st-end ul,.st-end li{position:static!important;width:auto!important}`;

/** Shell of the public pages. */
export default function Site({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ph ${hub.variable} ${yoruba.variable} ${pen.variable} ${cut.variable} ${brands}`}>
      <noscript><style>{PLAIN}</style></noscript>
      <SiteNav />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
