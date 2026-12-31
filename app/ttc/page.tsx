import { KindLink } from "../_landing/lead-form";
import { Nav } from "../_landing/nav";
import { Scene, Seen } from "../_landing/scene";
import { Foot, Join, Proposed } from "../_landing/shell";
import { REGISTRATION, feeText } from "@/lib/programmes/model";
import { loadSite } from "@/lib/programmes/store";
import { Label } from "./label";
import { Mark } from "./mark";
import { Multiply, Rosette } from "./rosette";
import { Compass, Protractor, Ruler, SetSquare } from "./tin";

export const revalidate = 300;

/** The curriculum's five parts, set out as a school week. */
const WEEK = [
  { day: "Mon", part: "Start", before: ["EdTech foundations", "Digital literacy"], after: ["Productivity"] },
  { day: "Tue", part: "Teach", before: ["AI for educators", "Digital pedagogy"], after: ["Instructional design", "Lesson preparation"] },
  { day: "Wed", part: "Assess and run", before: ["Digital assessment", "Computer-based tests", "Result management"], after: ["Learning analytics", "School administration"] },
  { day: "Thu", part: "Include and protect", before: ["Blended and offline-first learning", "Creating digital content", "Inclusive education"], after: ["Data protection", "Cybersecurity", "Responsible AI"] },
  { day: "Fri", part: "Show it", before: ["Technology integration", "Professional development"], after: ["Practical assessment"] },
];

const CORRECTIONS = [
  { h: "Asking an AI tool", from: "Write a lesson note on photosynthesis.", to: "Write it for JSS2, one period, no lab, and give me three questions to check they followed." },
  { h: "Teaching", from: "Copy the note on the board.", to: "Try it in pairs first. Then we write the note together." },
  { h: "Testing", from: "Define osmosis.", to: "Salt is sprinkled on sliced cucumber. Why does water come out?" },
  { h: "Reading results", from: "The class average is 54.", to: "Thirty of them missed question 6. I’ll teach that part again on Monday." },
];

const TOOLS = [
  { name: "ParaLearn", href: "https://pln.ng", Tool: Ruler, p: "Keep registers, scores and report cards in one place." },
  { name: "SabiNote", href: "https://sabinote.pln.ng", Tool: Compass, p: "Draft a lesson note from the scheme of work, then correct it yourself." },
  { name: "ParaLearn CBT", href: "https://cbt.pln.ng", Tool: Protractor, p: "Set a computer-based test, and watch the class sit it." },
  { name: "ParaLearn Results", href: "https://rms.pln.ng", Tool: SetSquare, p: "Turn scores into report cards, even with no internet." },
];

/** Level names and core skills: Nigeria National EdTech Strategy (2026–2030), Table 3. */
const LEVELS = [
  { name: "Foundational", p: "Basic digital literacy and using digital content" },
  { name: "Intermediate", p: "Digital lesson design and assessments" },
  { name: "Advanced", p: "Teaching from data, and mentoring others" },
  { name: "Leader or innovator", p: "AI in teaching, leadership and innovation" },
];

const FAQ = [
  { q: "Do I need to be good with computers?", a: "No. The introduction and the Foundation course start from the beginning. If you can send a WhatsApp message, you can start." },
  { q: "Are these fees final?", a: "Not where the page says “proposed”. We’ll send you the final fee and dates before you commit to anything, and nothing is charged on this website." },
  { q: "What does the certificate say?", a: "That you completed the course, and which competencies you were assessed on. It isn’t an external accreditation." },
  { q: "Does my school have to use ParaLearn?", a: "No. The skills work with whatever your school uses. We practise on ParaLearn’s tools because we know them well." },
  { q: "What if we have no steady power or internet?", a: "Plan for it with us. Offline-first teaching is part of the course, and school training is built around the equipment you really have." },
  { q: "Can someone sponsor teachers?", a: "Yes. Government, companies, NGOs and individuals can sponsor places or a whole school. Terms are agreed in writing first." },
];

const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default async function TtcPage() {
  const { programmes, facilitators } = await loadSite("ttc");

  return (
    <div className="ld cx">
      <Nav
        name="Teacher Training Course in EdTech"
        logo={<Mark />}
        links={[
          { href: "#curriculum", label: "Curriculum" },
          { href: "#programmes", label: "Programmes" },
          { href: "#schools", label: "For schools" },
          { href: "#sponsors", label: "For sponsors" },
          { href: "#questions", label: "Questions" },
        ]}
        cta={{ href: "#register", label: "Register interest" }}
      />
      <main id="main">
        <section className="cv">
          <div className="cv-print">
            <Rosette times={2} opens weight={1.15} className="cv-rosette" />
            <h1>Train one teacher, reach every class.</h1>
            <p className="ld-lede">Practical digital and AI training for teachers, school administrators and education leaders. Less paperwork, better lessons, and technology used with care.</p>
            <Label />
          </div>
        </section>

        <Scene steps={4} className="mu" label="How far one trained teacher reaches">
          <Multiply />
          <div className="mu-says">
            <div>
              <h2>One teacher</h2>
              <p>Somebody shows them a better way to set a test, or how to check what an AI tool wrote.</p>
            </div>
            <div>
              <h2>1 &times; 40</h2>
              <p>One class, the next morning. Every line is a student.</p>
            </div>
            <div>
              <h2>5 &times; 40 = 200</h2>
              <p>A normal week: five classes of forty. A new set comes next year.</p>
            </div>
            <div>
              <h2>2,000 &times; 200</h2>
              <p>Our target for 2027 is 2,000 teachers. At five classes each, that would reach 400,000 students.</p>
            </div>
          </div>
        </Scene>

        <section id="curriculum" className="wk">
          <div className="ld-wrap">
            <div className="wk-head">
              <h2>What&rsquo;s on the timetable</h2>
              <p>The curriculum has five parts. Here they are as a school week. How long you spend on each depends on the programme you choose.</p>
            </div>
            <Seen as="ol" className="wk-grid">
              {WEEK.map((d) => (
                <li key={d.day}>
                  <h3>
                    {d.day} <span>{d.part}</span>
                  </h3>
                  {[d.before, d.after].map((half, i) => (
                    <ul key={i}>
                      {half.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  ))}
                </li>
              ))}
              <li className="wk-break" aria-hidden="true">
                Break
              </li>
            </Seen>
          </div>
        </section>

        <section className="co">
          <div className="ld-wrap">
            <h2>Corrections</h2>
            <ul>
              {CORRECTIONS.map((c) => (
                <li key={c.h}>
                  <h3>{c.h}</h3>
                  <p className="co-from">
                    <span className="sr-only">Before: </span>
                    {c.from}
                  </p>
                  <p className="co-to">
                    <span className="sr-only">After: </span>
                    {c.to}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="programmes" className="bk">
          <div className="ld-wrap">
            <div className="wk-head">
              <h2>Pick up a book</h2>
              <p>Start where you are. Nothing is charged here: tell us which one interests you and we&rsquo;ll write to you before anything starts.</p>
            </div>
            <ul className="bk-set">
              {programmes.map((p, i) => (
                <li key={p.id}>
                  <Rosette times={i + 2} weight={0.8} className="bk-rosette" />
                  <h3>{p.name}</h3>
                  <dl>
                    <div>
                      <dt>Length</dt>
                      <dd>{p.length}</dd>
                    </div>
                    <div>
                      <dt>Fee</dt>
                      <dd>
                        {feeText(p.fee)} <Proposed standing={p.fee.standing} />
                        {p.fee.per && <small>{p.fee.per}</small>}
                      </dd>
                    </div>
                    <div>
                      <dt>For</dt>
                      <dd className="bk-for">{p.who}</dd>
                    </div>
                  </dl>
                  <ul>
                    {p.points.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <p className="bk-state">
                    {p.dates.text}. {REGISTRATION[p.registration]}.
                  </p>
                </li>
              ))}
            </ul>
            <KindLink kind="teacher" href="#register" className="ld-btn">
              Register my interest as a teacher
            </KindLink>
          </div>
        </section>

        <section className="tn">
          <div className="ld-wrap">
            <h2>What&rsquo;s in the tin</h2>
            <p className="ld-lede">The skills work with whatever your school already uses. To practise them you need real instruments, so we use the ones we know best.</p>
            <ul>
              {TOOLS.map(({ name, href, Tool, p }) => (
                <li key={name}>
                  <Tool />
                  <h3>
                    <a href={href}>{name}</a>
                  </h3>
                  <p>{p}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lv">
          <div className="ld-wrap">
            <div className="lv-text">
              <h2>In step with the national framework</h2>
              <p>
                Nigeria&rsquo;s{" "}
                <a href="https://documents.worldbank.org/en/publication/documents-reports/documentdetail/099081826104038961">National EdTech Strategy</a>{" "}
                sets four levels of digital competency for teachers. We&rsquo;re designing TTC to line up with them, so each course knows which step it is helping you reach.
              </p>
              <p>Certificates show the course you completed and the competencies you were assessed on. They aren&rsquo;t an external accreditation.</p>
            </div>
            <Seen as="ol" className="lv-steps">
              {LEVELS.map((l) => (
                <li key={l.name}>
                  <h3>{l.name}</h3>
                  <p>{l.p}</p>
                </li>
              ))}
            </Seen>
          </div>
        </section>

        <section className="pt">
          <div id="schools">
            <h2>Bring it to your staff room</h2>
            <ol>
              <li>
                <strong>You tell us about your teachers.</strong> How many, which classes, and what gets in their way.
              </li>
              <li>
                <strong>We agree a programme with you.</strong> Topics, dates and cost, in writing, before anything starts.
              </li>
              <li>
                <strong>They train, then use it in class.</strong> Afterwards we look together at what changed.
              </li>
            </ol>
            <KindLink kind="school" href="#register" className="ld-btn">
              Request training for my school
            </KindLink>
          </div>
          <div id="sponsors">
            <h2>Put teachers through</h2>
            <p className="ld-lede">Two thousand teachers in 2027 is more than fees alone will pay for. Government, education boards, companies, NGOs and associations can sponsor places, a school or a whole district.</p>
            <p>We&rsquo;ll agree with you who the places are for, what you&rsquo;ll hear back, and how the money is spent.</p>
            <KindLink kind="institution" href="#register" className="ld-btn">
              Ask about sponsorship
            </KindLink>
          </div>
        </section>

        {facilitators.length > 0 && (
          <section className="fc">
            <div className="ld-wrap">
              <h2>Your teachers</h2>
              <ul>
                {facilitators.map((f) => (
                  <li key={f.id}>
                    <h3>{f.name}</h3>
                    {f.role && <p>{f.role}</p>}
                    {f.bio && <p>{f.bio}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section id="questions" className="qs">
          <div className="ld-wrap">
            <h2>Hands up</h2>
            <div className="ld-faq">
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <Join brand="ttc" id="register" title="Put your name on it">
          <p>Teachers can register for the next programme. Schools can ask for training, and sponsors can ask how to help.</p>
        </Join>
      </main>

      <div className="tb" aria-hidden="true">
        <p>Times tables</p>
        <div>
          {TABLES.map((n) => (
            <ol key={n}>
              {Array.from({ length: 12 }, (_, i) => (
                <li key={i}>
                  <span>
                    {n} &times; {i + 1}
                  </span>
                  <span>= {n * (i + 1)}</span>
                </li>
              ))}
            </ol>
          ))}
          <ol className="tb-ours">
            <li>
              <span>1 teacher</span>
              <span>= 200</span>
            </li>
          </ol>
        </div>
      </div>
      <Foot
        brand="ttc"
        by="The Teacher Training Course in EdTech is part of the ParaLearn ecosystem, from Parakletus Hub Nigeria."
        links={[{ href: "https://pln.ng", label: "ParaLearn" }]}
        credit="The handwriting is Playwrite Nigeria, drawn from the joined writing taught in Nigerian primary schools. The patterns are times tables: 200 points on a circle, each joined to its multiple."
      />
    </div>
  );
}
