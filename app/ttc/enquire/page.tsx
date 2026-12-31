import type { Metadata } from "next";
import { BRANDS } from "@/lib/leads/brands";
import { Nav } from "../../_landing/nav";
import { Foot, HomeLink, Join } from "../../_landing/shell";
import { Mark } from "../mark";

export const metadata: Metadata = {
  title: "Ask TTC in EdTech about training",
  alternates: { canonical: "/enquire" },
};

export default async function EnquirePage({ searchParams }: { searchParams: Promise<{ as?: string | string[] }> }) {
  const { as } = await searchParams;
  const kind = BRANDS.ttc.kinds?.options.find((k) => k.value === as)?.value;
  return (
    <div className="ld cx">
      <Nav name="Teacher Training Course in EdTech" logo={<Mark />} links={[]} cta={{ href: "/", label: "About TTC" }} />
      <main id="main">
        <Join brand="ttc" id="enquire" title="Put your name on it" solo kind={kind}>
          <p>Practical digital and AI training for teachers and school leaders. Register your interest, ask for training at your school, or ask about sponsoring teachers.</p>
          <p>
            <HomeLink className="ld-link">Read about TTC first</HomeLink>
          </p>
        </Join>
      </main>
      <Foot brand="ttc" by="The Teacher Training Course in EdTech is part of the ParaLearn ecosystem, from Parakletus Hub Nigeria." />
    </div>
  );
}
