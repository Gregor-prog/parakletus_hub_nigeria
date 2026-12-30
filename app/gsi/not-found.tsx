import { Logo } from "./logo";
import { Foot, HomeLink, Top } from "../_landing/shell";

export default function GsiNotFound() {
  return (
    <div className="ld gx">
      <Top brand="gsi" logo={<Logo />} />
      <main className="ld-wrap gx-lost">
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
