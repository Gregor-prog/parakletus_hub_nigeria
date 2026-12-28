import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LeafForm from "./_components/leaf-form";
import LeafStory from "./_components/leaf-story";
import Site from "./_components/site";
import { TEAM } from "./_components/team";

export const metadata: Metadata = {
  title: "Parakletus Hub Nigeria",
  description: "We stand beside whoever is holding the pen: software for schools, publishing for writers and support for research, from Port Harcourt.",
};

export default function Home() {
  return (
    <Site>
      <LeafStory />
      <section className="who">
        <h2>Two schools and 300 students use ParaLearn today. We started in Port Harcourt in 2021.</h2>
        <div className="who-team">
          {TEAM.map((m) => (
            <figure key={m.name}>
              <Image src={m.image} alt={m.name} sizes="(max-width: 700px) 45vw, 24vw" style={{ objectPosition: m.focus }} />
              <figcaption><b>{m.name}</b>{m.role}</figcaption>
            </figure>
          ))}
        </div>
        <p>
          Power goes off, data is expensive and most people are on a phone. We live with that too, so it is what we
          build for. <Link href="/about" className="ph-link">Meet the people behind it</Link>
        </p>
        <small>ParaLearn figures are from November 2026: schools actively using it and the students enrolled in them.</small>
      </section>
      <LeafForm />
    </Site>
  );
}
