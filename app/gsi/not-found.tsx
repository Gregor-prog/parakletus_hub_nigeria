import { Logo } from "./logo";
import { Nav } from "../_landing/nav";
import { Foot, HomeLink } from "../_landing/shell";

export default function GsiNotFound() {
  return (
    <div className="ld gx">
      <Nav name="Global South Index" logo={<Logo />} links={[]} cta={{ href: "/", label: "About GSI" }} />
      <main id="main" className="gx-none">
        <h1>This page isn&rsquo;t in the index.</h1>
        <p className="ld-lede">The address may have changed, or it was never here.</p>
        <p>
          <HomeLink className="ld-btn">Go to the front page</HomeLink>
        </p>
      </main>
      <Foot brand="gsi" links={[{ href: "/buildathon", label: "Buildathon 2026" }]} />
    </div>
  );
}
