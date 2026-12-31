import Image from "next/image";
import Figure from "../_components/figure";
import LeafForm from "../_components/leaf-form";
import Site, { share } from "../_components/site";
import { TEAM } from "../_components/team";

export const metadata = share(
  "About Parakletus Hub Nigeria",
  "A Port Harcourt company making software for schools and publishing books since 2021. Meet the three people behind it.",
);

const PRINCIPLES = [
  ["Built for here", "Power cuts, expensive data, everybody on a phone. We design for that first, not for somewhere else."],
  ["Trust comes first", "Schools and families hand us children’s records. Every product has to earn that."],
  ["African words in African hands", "Our curricula, our voices, our publishing. The Global South should write its own record."],
  ["Made to last", "A school keeps records for decades, so we make decisions with decades in mind."],
];

export default function AboutPage() {
  return (
    <Site>
      <section className="lt">
        <div>
          <h1>A letter from Port Harcourt</h1>
          <p>We started here in 2021. Around us, teachers were adding up report cards by hand at midnight, and writers were keeping finished books in drawers.</p>
          <p>So we make the thing that sits beside them: software and training for schools, a publishing house for writers, and a place for research to be found.</p>
          <p>Two schools and 300 students use ParaLearn today. We are three people, and we are just getting started.</p>
          <p>Evander, Emmanuel and Ifunanya</p>
        </div>
        <Figure id="tree" />
      </section>
      <section id="team" className="tm">
        <h2 className="sr">The team</h2>
        {TEAM.map((m) => (
          <article key={m.name}>
            <div className="tm-photo">
              <Figure id="canopy" />
              <Image src={m.image} alt={m.name} sizes="(max-width: 819px) 66vw, 540px" style={{ objectPosition: m.focus }} />
            </div>
            <div>
              <h3>{m.name}</h3>
              <p>{m.role}</p>
              <p>{m.does}</p>
              <p className="ph-actions">
                {m.links.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="ph-link" aria-label={`${m.name} on ${label}`}>{label}</a>)}
              </p>
            </div>
          </article>
        ))}
      </section>
      <section className="why">
        <h2>We want e-learning that lasts in African schools, and a better story about technology in them.</h2>
        <dl>{PRINCIPLES.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        <p>Parakletus Hub Nigeria is registered with the Corporate Affairs Commission, business number 1909664. School and student numbers are from November 2026.</p>
      </section>
      <LeafForm />
    </Site>
  );
}
