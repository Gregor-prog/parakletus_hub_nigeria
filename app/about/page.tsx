import type { Metadata } from "next";
import Image from "next/image";
import LeafForm from "../_components/leaf-form";
import Letter from "../_components/letter";
import Site from "../_components/site";
import Stack from "../_components/stack";
import { TEAM } from "../_components/team";

export const metadata: Metadata = {
  title: "About Parakletus Hub Nigeria",
  description: "A Port Harcourt company making software for schools and publishing books since 2021. Meet the three people behind it.",
};

const COLOURS = ["#13793a", "#bd4508", "#0b5cc2"];
const PRINCIPLES = [
  ["Built for here", "Power cuts, expensive data, everybody on a phone. We design for that first, not for somewhere else."],
  ["Trust comes first", "Schools and families hand us children’s records. Every product has to earn that."],
  ["African words in African hands", "Our curricula, our voices, our publishing. The Global South should write its own record."],
  ["Made to last", "A school keeps records for decades, so we make decisions with decades in mind."],
];

export default function AboutPage() {
  return (
    <Site>
      <Letter />
      <span id="team" className="anchor" />
      <h2 className="sr">The team</h2>
      <Stack
        panels={TEAM.map((m, i) => ({
          id: m.name, colour: COLOURS[i],
          body: (
            <>
              <div className="pn-photo"><Image src={m.image} alt={m.name} fill sizes="(max-width: 819px) 100vw, 50vw" style={{ objectPosition: m.focus }} /></div>
              <div className="pn-text pn-person">
                <h3>{m.name}</h3>
                <p className="pn-role">{m.role}</p>
                <p>{m.does}</p>
                <p className="ph-actions">
                  {m.links.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="ph-link" aria-label={`${m.name} on ${label}`}>{label}</a>)}
                </p>
              </div>
            </>
          ),
        }))}
      />
      <section className="why">
        <h2>We want e-learning that lasts in African schools, and a better story about technology in them.</h2>
        <dl>{PRINCIPLES.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        <p>Parakletus Hub Nigeria is registered with the Corporate Affairs Commission, business number 1909664. School and student numbers are from November 2026.</p>
      </section>
      <LeafForm />
    </Site>
  );
}
