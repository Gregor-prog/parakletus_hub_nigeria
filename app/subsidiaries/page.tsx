import { BRANDS } from "../_components/brands";
import Figure from "../_components/figure";
import LeafForm from "../_components/leaf-form";
import LeafRow from "../_components/leaf-row";
import Site, { share } from "../_components/site";
import { OTHERS, PRODUCTS } from "../_components/tree";

export const metadata = share(
  "What we make | Parakletus Hub Nigeria",
  "ParaLearn, SabiNote and TTC for schools, Parakletus Publishing for writers, and IJSDS, TRCA and the Global South Index for researchers.",
);

const other = (id: string) => OTHERS.find((l) => l.id === id)!;

export default function MakePage() {
  return (
    <Site>
      <section className="mk">
        <h1>What we make</h1>
        <p>Seven you can visit today. Two still growing.</p>
        <LeafRow
          leaves={[
            ...BRANDS.map((b, i) => ({ name: b.short ?? b.name, leaf: PRODUCTS[i], to: b.id })),
            { name: "Academy", leaf: other("green-high"), to: "soon", soon: "coming" },
            { name: "Ayọ̀lọ̀", leaf: other("teal-top"), to: "soon", soon: "planned", lang: "yo" },
          ]}
        />
      </section>
      <div>
        {BRANDS.map((b) => (
          <section key={b.id} id={b.id} className="mp">
            <Figure id={b.id} />
            <div>
              <h2>{b.name}</h2>
              <p>{b.line}</p>
              <ul>{b.does.map((d) => <li key={d}>{d}</li>)}</ul>
              <a href={b.href} target="_blank" rel="noopener noreferrer" className="ph-button">Visit {b.site}</a>
            </div>
          </section>
        ))}
      </div>
      <section id="soon" className="mp-soon">
        <h2>Two more are growing</h2>
        <div><h3>ParaLearn Academy</h3><p>Coming. Digital skills for primary and secondary pupils: coding, product design, graphics and video on a phone, Google tools.</p></div>
        <div><h3><span lang="yo">Ayọ̀lọ̀</span> Systems</h3><p>Planned. Stablecoin payments across borders, so money can reach Africa with lower fees.</p></div>
      </section>
      <LeafForm />
    </Site>
  );
}
