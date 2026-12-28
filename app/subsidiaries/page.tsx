import type { Metadata } from "next";
import LeafForm from "../_components/leaf-form";
import LeafRow from "../_components/leaf-row";
import { GsiSheet, IjsdsSheet, ParaLearnSheet, PublishingSheet, SabiNoteSheet } from "../_components/sheets";
import Site from "../_components/site";
import Stack from "../_components/stack";

export const metadata: Metadata = {
  title: "What we make | Parakletus Hub Nigeria",
  description: "ParaLearn, SabiNote, Parakletus Publishing, the IJSDS journal and the GSI Buildathon, with ParaLearn Academy and Ayọ̀lọ̀ Systems on the way.",
};

const MAKE = [
  {
    name: "ParaLearn", colour: "#641bc4", site: "pln.ng", href: "https://pln.ng", art: <ParaLearnSheet />,
    line: "Results and report cards for schools.",
    does: ["Adds up every score and ranks the class", "Makes the whole class’s report cards at once", "Runs computer-based tests", "Lets teachers enter scores with no internet"],
  },
  {
    name: "SabiNote", colour: "#0b5cc2", site: "sabinote.pln.ng", href: "https://sabinote.pln.ng", art: <SabiNoteSheet />,
    line: "Lesson notes for Nigerian teachers, drafted by AI.",
    does: ["Starts from each state’s scheme of work", "Leaves the teacher free to change every word", "Downloads as PDF or Word"],
  },
  {
    name: "Parakletus Publishing", short: "Publishing", colour: "#bd4508", site: "parakletuspublishing.com.ng", href: "https://www.parakletuspublishing.com.ng", art: <PublishingSheet />,
    line: "From manuscript to printed book.",
    does: ["Editing and proofreading", "Cover design", "Ghostwriting", "Reports and statements of purpose"],
  },
  {
    name: "IJSDS", colour: "#c8182b", site: "ijsds.org", href: "https://ijsds.org", art: <IjsdsSheet />,
    line: "The International Journal of Social Work and Development Studies.",
    does: ["Social work, community development and policy", "Double-blind peer review", "Free for anyone to read"],
  },
  {
    name: "GSI Buildathon", short: "GSI", colour: "#13793a", site: "gsi.parakletushub.com", href: "https://gsi.parakletushub.com", art: <GsiSheet />,
    line: "African builders making research tools for the Global South.",
    does: ["Designers, developers and product people in teams", "Built remotely, with a finale in person", "The first finale was in Port Harcourt in August 2026"],
  },
];
const TEAL = "#0fa7bd", YELLOW = "#ffbf2f";

export default function MakePage() {
  return (
    <Site>
      <section className="mk">
        <h1>What we make</h1>
        <p>Five you can use now. Two still growing.</p>
        <LeafRow
          leaves={[
            ...MAKE.map((m, i) => ({ name: m.short ?? m.name, colour: m.colour, panel: i })),
            { name: "Academy", colour: TEAL, panel: MAKE.length, soon: "coming" },
            { name: "Ayọ̀lọ̀", colour: YELLOW, panel: MAKE.length, soon: "planned", lang: "yo" },
          ]}
        />
      </section>
      <Stack
        panels={[
          ...MAKE.map((m) => ({
            id: m.name, colour: m.colour,
            body: (
              <>
                <div className="pn-text">
                  <h2>{m.name}</h2>
                  <p>{m.line}</p>
                  <ul>{m.does.map((d) => <li key={d}>{d}</li>)}</ul>
                  <a href={m.href} target="_blank" rel="noopener noreferrer" className="ph-button">Visit {m.site}</a>
                </div>
                {m.art}
              </>
            ),
          })),
          {
            id: "soon", colour: TEAL, bright: true,
            body: (
              <div className="pn-soon">
                <h2>Two more are growing</h2>
                <div><h3>ParaLearn Academy</h3><p>Coming. Digital skills for primary and secondary pupils: coding, product design, graphics and video on a phone, Google tools.</p></div>
                <div><h3><span lang="yo">Ayọ̀lọ̀</span> Systems</h3><p>Planned. Stablecoin payments across borders, so money can reach Africa with lower fees.</p></div>
              </div>
            ),
          },
        ]}
      />
      <LeafForm />
    </Site>
  );
}
