import { KindLink } from "../_landing/lead-form";
import { Nav } from "../_landing/nav";
import { Scene, Seen } from "../_landing/scene";
import { Foot, Join, Proposed } from "../_landing/shell";
import { feeText } from "@/lib/programmes/model";
import { loadSite } from "@/lib/programmes/store";
import { Mark, Tally } from "./tally";

export const revalidate = 300;

const HANDS = ["type", "lab", "write", "field"];

/** One question, made better five times. Made up to show the idea; it is not somebody's study. */
const ROUNDS = [
  { text: <>Phones and students</>, note: "That’s a topic. What do you want to know about it?" },
  { text: <><b>Do</b> phones <b>affect how</b> students <b>sleep?</b></>, note: "Now it asks something. Which phones? Which students?" },
  { text: <>Does using a phone <b>after 10&nbsp;pm</b> change how long <b>SS2</b> students sleep?</>, note: "You can measure this. You know who, when and what." },
  { text: <>Does using a phone after 10&nbsp;pm change how long SS2 students <b>in Port Harcourt</b> sleep <b>on school nights?</b></>, note: "Somebody has asked this elsewhere. Read them, then say what’s different here." },
  { text: <>Does using a phone after 10&nbsp;pm change how long SS2 students in Port Harcourt sleep on school nights?</>, note: "Defensible. You can say why you asked, how you’ll answer it, and what would prove you wrong." },
];

const COVERED = ["Research design", "Literature reviews", "Methodology", "Data analysis", "Academic writing", "Using AI responsibly", "Scholarly publishing"];

const FAQ = [
  { q: "Are the webinars really free?", a: "Yes. The monthly webinars cost nothing, and you don’t have to take the paid course afterwards." },
  { q: "Are these fees final?", a: "Not where the page says “proposed”. We’ll send you the final fee and dates before you commit to anything, and nothing is charged on this website." },
  { q: "Who can join?", a: "Students, researchers and academics anywhere in Africa, in any discipline. You don’t need to have published before." },
  { q: "What is the certificate worth?", a: "It says you completed the course. It isn’t an academic qualification or an external accreditation." },
  { q: "Will you write my project for me?", a: "No. We teach, question and review. The work stays yours, which is what makes it defensible." },
  { q: "Who teaches?", a: "We’re finalising agreements with our facilitators and will name them here once that’s done." },
];

const stroke = (from: number, to: number) => ({ "--from": from, "--to": to }) as React.CSSProperties;

export default async function TrcaPage() {
  const { programmes, sessions, facilitators } = await loadSite("trca");
  const academy = programmes.find((p) => p.id === "academy");
  const packages = programmes.filter((p) => p !== academy);
  const next = sessions[0];
  const faq = facilitators.length ? FAQ.filter((f) => f.q !== "Who teaches?") : FAQ;

  return (
    <div className="ld tx">
      <Nav
        name="The Research Collective Africa"
        logo={<Mark />}
        links={[
          { href: "#webinars", label: "Free webinars" },
          { href: "#training", label: "10-day training" },
          { href: "#departments", label: "For departments" },
          { href: "#community", label: "Community" },
          { href: "#questions", label: "Questions" },
        ]}
        cta={{ href: "#register", label: "Register" }}
      />
      <main id="main">
        <section className="tx-hero">
          <h1>
            <span className="tx-one">
              Better <br />
              research,
            </span>{" "}
            <span className="tx-art">
              <span className="tx-bars" aria-hidden="true">
                {HANDS.map((h) => (
                  <i key={h} style={{ maskImage: `url(/trca/hand-${h}.png)` }} />
                ))}
              </span>
              <span className="tx-cross">
                <span>together.</span>
              </span>
            </span>
          </h1>
          <div className="tx-intro">
            <p className="ld-lede">We train students, researchers and academics across Africa to do research that stands up, beside other people doing the same.</p>
            <p className="tx-act">
              <KindLink kind="webinar" href="#register" className="ld-btn">
                Join a free webinar
              </KindLink>
              <a className="ld-link" href="#training">
                See the 10-day training
              </a>
            </p>
          </div>
        </section>

        <Scene steps={ROUNDS.length} className="tq" label="How one question gets better">
          <div className="tq-count" aria-hidden="true">
            <i /><i /><i /><i /><i />
          </div>
          <div className="tq-rounds">
            {ROUNDS.map((r, i) => (
              <div key={i} className={`tq-round r${i}`}>
                <p className="tq-text">{r.text}</p>
                <p className="tq-note">{r.note}</p>
              </div>
            ))}
          </div>
        </Scene>

        <section id="webinars" className="tw">
          <div className="ld-wrap">
            <h2>
              Two days a month. <br />
              Free.
            </h2>
            <div className="tw-next">
              {next ? (
                <>
                  <p className="tw-when">
                    {next.when} <Proposed standing={next.standing}>Proposed theme</Proposed>
                  </p>
                  <h3>{next.title}</h3>
                </>
              ) : (
                <h3>The next theme is being chosen</h3>
              )}
              <Tally n={2} />
              <p>Two live days on one part of research, every month. Register once and we&rsquo;ll send you each date.</p>
              <KindLink kind="webinar" href="#register" className="ld-btn">
                Register for the free webinars
              </KindLink>
            </div>
            <div className="tw-all">
              <h3>What the webinars cover</h3>
              <ol>
                {COVERED.map((c, i) => (
                  <li key={c}>
                    <Tally n={i + 1} />
                    {c}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <Scene id="training" steps={3} screens={0.9} className="td" label="The ten days of premium training">
          <div className="td-head">
            <h2>Ten days, two counts of five</h2>
            <div className="td-says">
              <p className="s0">
                <strong>Days 1 to 4.</strong> Recorded lessons, watched when it suits you.
              </p>
              <p className="s1">
                <strong>Day 5.</strong> One live hour. A 60-minute masterclass that ties the four lessons together.
              </p>
              <p className="s2">
                <strong>Days 6 to 10.</strong> Your turn: practical assignments, a mentor, and feedback on what you hand in.
              </p>
            </div>
          </div>
          <div className="td-gates" aria-hidden="true">
            <div className="td-gate">
              {[1, 2, 3, 4].map((d) => (
                <i key={d} style={stroke(0.02 + (d - 1) * 0.07, 0.09 + (d - 1) * 0.07)}>
                  <b>{d}</b>
                </i>
              ))}
              <em style={stroke(0.36, 0.52)}>
                <b>5</b> Live
              </em>
            </div>
            <div className="td-gate td-work">
              {[6, 7, 8, 9].map((d) => (
                <i key={d} style={stroke(0.66 + (d - 6) * 0.05, 0.72 + (d - 6) * 0.05)}>
                  <b>{d}</b>
                </i>
              ))}
              <em style={stroke(0.87, 0.97)}>
                <b>10</b> Feedback
              </em>
            </div>
          </div>
        </Scene>

        <section className="tp">
          <div className="ld-wrap">
            <div className="tp-head">
              <h2>Take it as far as you need</h2>
              <p>The same ten days, with more of a mentor&rsquo;s time as you go up. Nothing is charged here: tell us which one interests you and we&rsquo;ll write to you before anything starts.</p>
            </div>
            <Seen as="ol" className="tp-set">
              {packages.map((p) => (
                <li key={p.id}>
                  <h3>{p.name}</h3>
                  <p className="tp-fee">
                    {feeText(p.fee)} <Proposed standing={p.fee.standing} />
                  </p>
                  <p className="tp-who">{p.who}</p>
                  <ul>
                    {p.points.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  {p.planned.map((x) => {
                    const days = Number(x.match(/^(\d{1,3}) days/)?.[1] ?? 0);
                    return (
                      <p className="tp-plan" key={x}>
                        {days > 0 && days <= 90 && <Tally n={days} />}
                        <span>
                          Planned: {x}
                        </span>
                      </p>
                    );
                  })}
                </li>
              ))}
            </Seen>
            <div className="tp-foot">
              <p>PenPal Pro is planned, not promised. We&rsquo;ll confirm it with you before your programme starts.</p>
              <KindLink kind="training" href="#register" className="ld-btn">
                I&rsquo;m interested in the training
              </KindLink>
            </div>
          </div>
        </section>

        {academy && (
          <section id="departments" className="ti">
            <div className="ld-wrap">
              <h2>Bring the whole department</h2>
              <Seen className="ti-weeks" aria-hidden="true">
                {["Week 1", "Week 2", "Week 3", "Week 4"].map((w) => (
                  <i key={w}>
                    <span>{w}</span>
                  </i>
                ))}
              </Seen>
              <div className="ti-text">
                <p className="ld-lede">
                  The {academy.name} trains your students and staff together over {academy.length.toLowerCase()}, inside your own programme.
                </p>
                <ul>
                  {academy.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <p className="ti-fee">
                  <strong>{feeText(academy.fee)}</strong> {academy.fee.per} <Proposed standing={academy.fee.standing} />
                </p>
                <KindLink kind="institution" href="#register" className="ld-btn">
                  Talk to us about your department
                </KindLink>
              </div>
            </div>
          </section>
        )}

        <section id="community" className="tc">
          <div className="ld-wrap">
            <h2>Then keep going, with company</h2>
            <dl>
              <div>
                <dt>The research community</dt>
                <dd>Somewhere to ask the question you&rsquo;d rather not ask your supervisor, and to answer somebody else&rsquo;s.</dd>
              </div>
              <div>
                <dt>Mentorship</dt>
                <dd>Guidance from people who have already been through it, in a group or one to one.</dd>
              </div>
              <div>
                <dt>Learning resources</dt>
                <dd>Material to go back to when you&rsquo;re at your desk and the session is over.</dd>
              </div>
              <div>
                <dt>
                  <a href="https://usepenpal.com">PenPal</a>
                </dt>
                <dd>A writing tool for researchers, for the drafts in between.</dd>
              </div>
              <div>
                <dt>
                  <a href="https://www.parakletuspublishing.com.ng/services">Parakletus Publishing</a>
                </dt>
                <dd>Editing, data analysis support and publishing, for when the study is ready to be read.</dd>
              </div>
            </dl>
            <KindLink kind="community" href="#register" className="ld-btn">
              Join the community
            </KindLink>
          </div>
        </section>

        {facilitators.length > 0 && (
          <section className="tf">
            <div className="ld-wrap">
              <h2>Who you&rsquo;ll learn from</h2>
              <ul>
                {facilitators.map((f) => (
                  <li key={f.id}>
                    <h3>{f.name}</h3>
                    {f.role && <p className="tf-role">{f.role}</p>}
                    {f.bio && <p>{f.bio}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section id="questions" className="tz">
          <div className="ld-wrap">
            <h2>Questions people ask first</h2>
            <div className="ld-faq">
              {faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <Join brand="trca" id="register" title="Add your stroke">
          <p>Tell us what you&rsquo;re here for. Registering is free, and you&rsquo;re not signing up to pay for anything.</p>
        </Join>
      </main>
      <div className="tx-end" aria-hidden="true">
        <i /><i /><i /><i /><b />
      </div>
      <Foot
        brand="trca"
        by="The Research Collective Africa is an initiative of Parakletus Publishing, part of Parakletus Hub Nigeria."
        links={[{ href: "https://www.parakletuspublishing.com.ng", label: "Parakletus Publishing" }]}
        credit="Photos: Image Catalog, Calum MacAulay, the USDA and the US Centers for Disease Control and Prevention, all public domain. Headlines are set in Ojuju, by Chisaokwu Joboson of Udi Foundry, Nigeria."
      />
    </div>
  );
}
