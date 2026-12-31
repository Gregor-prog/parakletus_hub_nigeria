import type { Metadata } from "next";
import { BRANDS } from "@/lib/leads/brands";
import { Nav } from "../../_landing/nav";
import { Foot, HomeLink, Join } from "../../_landing/shell";
import { Mark } from "../tally";

export const metadata: Metadata = {
  title: "Register with The Research Collective Africa",
  alternates: { canonical: "/register" },
};

/** The link to share. ?as=webinar (or training, community, institution) picks the answer for them. */
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ as?: string | string[] }> }) {
  const { as } = await searchParams;
  const kind = BRANDS.trca.kinds?.options.find((k) => k.value === as)?.value;
  return (
    <div className="ld tx">
      <Nav name="The Research Collective Africa" logo={<Mark />} links={[]} cta={{ href: "/", label: "About TRCA" }} />
      <main id="main">
        <Join brand="trca" id="register" title="Add your stroke" solo kind={kind}>
          <p>Free monthly webinars, a 10-day course, mentorship and a community for researchers across Africa. Tell us what you&rsquo;re here for.</p>
          <p>
            <HomeLink className="ld-link">Read about TRCA first</HomeLink>
          </p>
        </Join>
      </main>
      <Foot brand="trca" by="The Research Collective Africa is an initiative of Parakletus Publishing, part of Parakletus Hub Nigeria." />
    </div>
  );
}
