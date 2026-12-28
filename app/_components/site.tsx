import "./site.css";
import { hub, pen, yoruba } from "./fonts";
import SiteFooter from "./site-footer";
import SiteNav from "./site-nav";

/** Without JavaScript the scenes lie flat and read as a page. */
const PLAIN = `.st,.lf{height:auto!important}.st-view,.lf-view{position:static!important;height:auto!important}
.nd,.st-art,.st-index,.lf-art,.lf-line{display:none!important}
.st-hero,.st-say,.st-stop,.st-end,.lf-form{position:static!important;opacity:1!important;visibility:visible!important;width:auto!important}
.st-hero,.st-say{color:var(--ink)!important}.st-stop{background:var(--leaf)}.lf-form{background:#ffbf2f}
.st-end>div,.st-end ul,.st-end li{position:static!important;width:auto!important}
.lt,.lt-view,.sk-panel{height:auto!important}.lt-view,.sk-panel{position:relative!important}
.sk-panel{margin-bottom:0!important}.lt-pen{display:none}`;

/** Shell of the public pages. */
export default function Site({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ph ${hub.variable} ${yoruba.variable} ${pen.variable}`}>
      <noscript><style>{PLAIN}</style></noscript>
      <SiteNav />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
