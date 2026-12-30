import type { Metadata } from "next";
import { BRANDS } from "@/lib/leads/brands";
import { Foot, HomeLink, Join, Top } from "../../_landing/shell";
import { Logo } from "../logo";

export const metadata: Metadata = {
  title: "Join the Global South Index waitlist",
  alternates: { canonical: "/waitlist" },
};

export default async function WaitlistPage({ searchParams }: { searchParams: Promise<{ as?: string | string[] }> }) {
  const { as } = await searchParams;
  const kind = BRANDS.gsi.kinds?.options.find((k) => k.value === as)?.value;
  return (
    <div className="ld gx">
      <Top brand="gsi" logo={<Logo />} />
      <main>
        <Join brand="gsi" id="waitlist" title="Join the waitlist" solo kind={kind}>
          <p>The Global South Index is an open index of journals and papers from Africa and the wider Global South. We&rsquo;re building it now.</p>
          <p>
            <HomeLink className="ld-link">Read about GSI first</HomeLink>
          </p>
        </Join>
      </main>
      <Foot brand="gsi" />
    </div>
  );
}
