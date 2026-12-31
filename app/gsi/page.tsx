import { KindLink } from "../_landing/lead-form";
import { Nav } from "../_landing/nav";
import { Scene, Seen } from "../_landing/scene";
import { Foot, Join } from "../_landing/shell";
import { Logo } from "./logo";
import { Turn } from "./turn";

/** An imagined record. Each line turns the right way up as its promise is explained. */
const RECORD = [
  { field: "Found", value: "Early rains and yam planting in the Benue valley", h: "Make it easy to find", p: "One search across journals that today sit on hundreds of separate websites. A student in Accra should be able to find a study from Port Harcourt without knowing where it was published." },
  { field: "Linked", value: "DOI, ISSN, ORCID, OAI-PMH", h: "Connect it to everything else", p: "Journals keep the systems they already use. GSI is planned around the open standards that libraries and indexes share, so a record can travel between them without being typed again." },
  { field: "Kept", value: "Copies in more than one place", h: "Keep it safe", p: "Papers are lost when a server fails or a website is rebuilt. With the journal’s permission, GSI will keep lasting copies, so a paper outlives the site it first appeared on." },
  { field: "Language", value: "Hausa, as it was written", h: "Welcome it in its own language", p: "Nobody should have to write in English to be found. The record keeps the language the paper was written in, and people can search in it." },
];

const WALL = [
  [["yo", "Ìwádìí"], ["pt", "Pesquisa"], ["hi", "अनुसंधान"], ["zu", "Ucwaningo"]],
  [["am", "ምርምር"], ["sw", "Utafiti"], ["es", "Investigación"], ["bn", "গবেষণা"]],
  [["ha", "Bincike"], ["ar", "بحث"], ["fr", "Recherche"], ["ig", "Nchọcha"], ["id", "Penelitian"]],
];

const WHO = [
  { kind: "researcher", h: "Researchers", p: "Have your work found and credited, whichever journal it appeared in.", cta: "Join as a researcher" },
  { kind: "journal", h: "Journals", p: "Ask to be a pilot journal. Pilots get in first and help shape how GSI works.", cta: "Join as a journal" },
  { kind: "institution", h: "Institutions", p: "Talk to us about indexing the journals your university publishes.", cta: "Join as an institution" },
];

const FAQ = [
  { q: "Can I search GSI today?", a: "Not yet. We’re building the first version now. Everyone on the waitlist hears when search opens." },
  { q: "What does the waitlist cost?", a: "Nothing, for researchers, journals and institutions. Eligible local-language journals will also be indexed free." },
  { q: "Can a journal pay to be accepted?", a: "No. Paying for a service will never decide whether a journal is accepted. Every journal is held to the same quality standards." },
  { q: "Would our journal have to change its website?", a: "No. Journals keep the systems they already use. GSI is planned to read them through open standards such as OAI-PMH." },
];

export default function GsiPage() {
  return (
    <div className="ld gx">
      <Nav
        name="Global South Index"
        logo={<Logo />}
        links={[
          { href: "#record", label: "What it will do" },
          { href: "#languages", label: "Languages" },
          { href: "#who", label: "Who it’s for" },
          { href: "#now", label: "Where we are" },
          { href: "/buildathon", label: "Buildathon" },
        ]}
        cta={{ href: "#waitlist", label: "Join the waitlist" }}
      />
      <main id="main">
        <Scene steps={3} screens={1.1} className="tm" label="The world, turned over">
          <Turn>
            <div className="tm-a">
              <h1>A permanent home for research the world overlooks</h1>
              <div>
                <p className="ld-lede">The Global South Index is an open index of journals and papers from Africa and the wider Global South, in the languages they were written in. We&rsquo;re building it now.</p>
                <a className="ld-btn" href="#waitlist">
                  Join the waitlist
                </a>
              </div>
            </div>
            <div className="tm-b">
              <h2>Same world, turned over.</h2>
              <p className="ld-lede">North at the top is a habit of mapmakers, not a fact about the planet. Put the South on top and it can be read. Every word up there says &ldquo;research&rdquo;.</p>
            </div>
          </Turn>
        </Scene>

        <section className="gx-lost">
          <h2>If it isn&rsquo;t indexed, it may as well not exist.</h2>
          <p className="ld-lede">Nobody can cite what they can&rsquo;t find. And when a journal&rsquo;s website goes down, years of fieldwork, data and writing can go with it.</p>
        </section>

        <Scene steps={4} screens={0.7} className="rc" id="record" label="What GSI will do for a paper">
          <h2>What GSI will do for a paper</h2>
          <ol>
            {RECORD.map((r, i) => (
              <li key={r.field} className={`l${i}`}>
                <div className="rc-line">
                  <span>{r.field}</span>
                  <b>{r.value}</b>
                </div>
                <div className="rc-why">
                  <h3>{r.h}</h3>
                  <p>{r.p}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="rc-note">The paper is imagined. The record shows what we&rsquo;re planning.</p>
        </Scene>

        <section id="languages" className="wl">
          <Seen className="wl-rows" aria-hidden="true">
            {WALL.map((row, i) => (
              <p key={i}>
                {row.map(([lang, w]) => (
                  <span key={lang} lang={lang}>
                    {w}
                  </span>
                ))}
              </p>
            ))}
          </Seen>
          <div className="wl-text">
            <h2>Research written in Yorùbá, Kiswahili or Hausa is research.</h2>
            <div>
              <p className="ld-lede">Eligible local-language journals will be indexed free, and held to the same quality standards as everyone else.</p>
              <p className="ld-lede">Paying for a service will never decide whether a journal is accepted.</p>
            </div>
          </div>
        </section>

        <section id="who" className="wo">
          <h2>Who the waitlist is for</h2>
          <ul>
            {WHO.map((w) => (
              <li key={w.kind}>
                <h3>{w.h}</h3>
                <p>{w.p}</p>
                <KindLink kind={w.kind} href="#waitlist" className="ld-link">
                  {w.cta}
                </KindLink>
              </li>
            ))}
          </ul>
        </section>

        <section id="now" className="nw">
          <h2>Where we are</h2>
          <ol>
            <li>
              <h3>Done</h3>
              <p>
                The founding team was chosen at the <a href="/buildathon">GSI Buildathon</a> in Port Harcourt in August 2026.
              </p>
            </li>
            <li className="is-now" aria-current="step">
              <h3>Now</h3>
              <p>We&rsquo;re building the first version of the index and listening to the people who will use it.</p>
            </li>
            <li>
              <h3>Next</h3>
              <p>Pilot journals come in first. Everyone on the waitlist hears when search opens.</p>
            </li>
          </ol>
        </section>

        <section className="fq">
          <h2>Questions</h2>
          <div className="ld-faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <Join brand="gsi" id="waitlist" title="Join the waitlist">
          <p>It takes a minute. We&rsquo;ll write when there is something to try, and pilot journals hear first.</p>
        </Join>
      </main>
      <Foot
        brand="gsi"
        links={[{ href: "/buildathon", label: "Buildathon 2026" }]}
        credit="The map uses the Equal Earth projection, which keeps every place its true size, with outlines from Natural Earth. The areas made of words follow UNCTAD’s grouping of developing economies. Each shows only one or a few of the languages used there. Type is Anek, by Ek Type."
      />
    </div>
  );
}
