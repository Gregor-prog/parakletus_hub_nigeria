import type { Metadata } from "next";
import { BRANDS } from "@/lib/leads/brands";
import { Foot, HomeLink, Join, Top } from "../../_landing/shell";

export const metadata: Metadata = {
  title: "Ask TTC in EdTech about training",
  alternates: { canonical: "/enquire" },
};

export default async function EnquirePage({ searchParams }: { searchParams: Promise<{ as?: string | string[] }> }) {
  const { as } = await searchParams;
  const kind = BRANDS.ttc.kinds?.options.find((k) => k.value === as)?.value;
  return (
    <div className="ld cx">
      <Top brand="ttc" logo="TTC in EdTech" />
      <main>
        <Join brand="ttc" id="enquire" title="Ask us about training" solo kind={kind}>
          <p>Practical training for teachers in AI, teaching methods, assessment and school data.</p>
          <p>
            <HomeLink className="ld-link">Read about TTC first</HomeLink>
          </p>
        </Join>
      </main>
      <Foot brand="ttc" />
    </div>
  );
}
