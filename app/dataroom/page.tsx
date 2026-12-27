import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentInvite } from "@/lib/dataroom/dal";
import { companyFacts, featuredPapers, paperFolders, portrait } from "@/lib/dataroom/papers";
import { loadSnapshot, mayShow, type Figure, type Income, type Pipeline, type ProductCard, type Snapshot } from "@/lib/dataroom/snapshot";
import { CloseButton } from "./_components/close-button";
import { Countdown } from "./_components/countdown";
import { DocPicker } from "./_components/doc-picker";
import { Dots } from "./_components/dots";

export const metadata: Metadata = { title: "Private briefing" };
export const dynamic = "force-dynamic";

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Africa/Lagos" });
const STAMP = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Lagos" });
const NUM = new Intl.NumberFormat("en-NG");

const SHOTS: Record<string, { src: string; alt: string }> = {
  sabinote: { src: "/dataroom/sabinote-3.jpg", alt: "The three SabiNote steps: configure the lesson, get a draft, refine and export" },
  ijsds: { src: "/dataroom/ijsds.jpg", alt: "The IJSDS website" },
  gsi: { src: "/dataroom/gsi.jpg", alt: "The Global South Index website" },
};
const HALVES = [
  { b: "#8d2f14", f: "#fff6ee" },
  { b: "#0f7a35", f: "#f2fff6" },
];
const STAGE = { Live: "Live", Launching: "Launching", Building: "Building", Roadmap: "On the roadmap" };
const WHEN = { done: "", now: ", under way", next: ", planned" };

function month(s: string): string {
  if (s.length === 4) return s;
  const t = Date.parse(s.length === 7 ? `${s}-01` : s);
  return Number.isFinite(t) ? MONTH.format(new Date(t)) : s;
}

const ONES = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
/** Small and round numbers as words, the rest as digits. */
function words(n: number): string {
  return ONES[n] ?? (n < 100 && n % 10 === 0 ? TENS[n / 10] : NUM.format(n));
}
const amount = (f: Figure) => `${f.prefix === "about" ? "About " : f.suffix === "+" ? "More than " : ""}${NUM.format(f.value)}`;
/** Whole millions as "₦20m", anything else in full. */
const naira = (n: number) => (n >= 1e6 && n % 1e5 === 0 ? `₦${n / 1e6}m` : `₦${NUM.format(n)}`);
const plural = (n: number, one: string) => (n === 1 ? one : `${one}s`);

/** The display font can't place Yoruba tone marks, so those words use a font that can. */
function Tone({ text }: { text: string }) {
  return text.split(/(\S*[\u0300-\u036f\u1ea0-\u1ef9]\S*)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="yo">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function Site({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <a className="go" href={url} target="_blank" rel="noopener noreferrer">
      Open {url.replace(/^https:\/\//, "").replace(/\/$/, "")}
    </a>
  );
}

/** Every circle is one school we want to serve. */
function Sales({ pipeline: p, income }: { pipeline?: Pipeline; income?: Income }) {
  const total = p?.stages.reduce((t, x) => t + x.value, 0) ?? 0;
  return (
    <section className="ch sales" id="sales" data-reveal="" data-b="#ffd9c7" data-f="#2a0f06">
      {p && (
        <>
          <h2>
            {NUM.format(total)} {plural(total, "school")} on our list.
          </h2>
          <p className="big">Each circle is a school we want to serve next. None of them has signed up yet.</p>
          <ul className="groups">
            {p.stages.map((x) => (
              <li key={x.label} className={x.tone}>
                <div aria-hidden="true">
                  {Array.from({ length: x.value }, (_, i) => (
                    <i key={i} style={{ ["--i" as string]: Math.min(i, 60) }} />
                  ))}
                </div>
                <b>{NUM.format(x.value)}</b> <span>{x.label}</span>
              </li>
            ))}
          </ul>
          {p.note && <p className="lead">{p.note}</p>}
          <small>
            {p.source}, {month(p.asOf)}
          </small>
        </>
      )}
      {income && (
        <div className="earned">
          <h3>What has come in so far</h3>
          <dl>
            {income.lines.map((x) => (
              <div key={x.label}>
                <dt>
                  {x.label}
                  <span>{x.covers}</span>
                </dt>
                <dd>₦{NUM.format(x.amount)}</dd>
              </div>
            ))}
          </dl>
          <small>
            {income.note} {month(income.asOf)}.
          </small>
        </div>
      )}
    </section>
  );
}

function pairs<T>(list: T[]): T[][] {
  return list.flatMap((_, i) => (i % 2 ? [] : [list.slice(i, i + 2)]));
}

export default async function DataRoomBriefing() {
  const access = await currentInvite();
  if (!access.ok) redirect("/");
  const { invite } = access;
  const { snapshot: s } = await loadSnapshot();

  const figure = (key: Figure["key"]) => s.figures.find((f) => f.key === key);
  const students = figure("students");
  const schools = figure("schools");
  const teachers = figure("teachers");
  const authors = figure("sabinote");

  if (!mayShow(s, invite.t === 1) || !students || !schools || !teachers) {
    return (
      <main className="gate">
        <i className="gate-dot" aria-hidden="true" />
        <h1>This briefing isn&rsquo;t ready yet</h1>
        <p className="big">Your link works, but the approved briefing hasn&rsquo;t been published. Please try again later.</p>
        <a className="mail" href={`mailto:${s.contact.email}`}>
          {s.contact.email}
        </a>
      </main>
    );
  }
  return <Briefing s={s} invite={invite} students={students} schools={schools} teachers={teachers} authors={authors} />;
}

function Briefing({ s, invite, students, schools, teachers, authors }: { s: Snapshot; invite: { n: string; o: string; exp: number; p?: 1 }; students: Figure; schools: Figure; teachers: Figure; authors?: Figure }) {
  const live = s.products.filter((p) => p.stage === "Live").sort((a, b) => Number(b.slug === "paralearn") - Number(a.slug === "paralearn"));
  const soon = s.products.filter((p) => p.stage !== "Live");
  const lead = live.find((p) => p.slug === "paralearn");
  const notes = live.find((p) => p.slug === "sabinote");
  const others = live.filter((p) => p !== lead && p !== notes);
  const n = students.value;
  const count = `${amount(students).toLowerCase()} ${plural(n, "student")}`;
  const inSchools = `${words(schools.value)} ${plural(schools.value, "school")}`;
  const face = s.team.find((t) => t.name === s.contact.name);
  const image = face && portrait(face);
  const mark = `${invite.n}${invite.o ? `, ${invite.o}` : ""}. Confidential. Valid to ${STAMP.format(new Date(invite.exp * 1000))} WAT`;
  const full = invite.p === 1;
  const vouched = featuredPapers(s, full);
  const updates = [...(s.updates ?? [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const nav = [
    ["work", "Products"],
    ...(vouched.length ? [["vouched", "Recognition"]] : []),
    ["why", "Why"],
    ["road", "Progress"],
    ...(s.pipeline || s.income ? [["sales", "Sales"]] : []),
    ["people", "People"],
    ...(s.documents?.length ? [["docs", "Documents"]] : []),
    ["ask", "The round"],
  ];
  const ordered: ProductCard[] = [...live, ...soon];

  return (
    <>
      <Dots
        story={{
          students: n,
          teachers: teachers.value,
          products: ordered.map((p) => ({ name: p.short ?? p.name.replace(/^(Parakletus|ParaLearn) (?=\S)/, "").replace(/ Systems$/, ""), live: p.stage === "Live" })),
          funds: s.ask.useOfFunds.map((u) => ({ label: u.label, pct: u.pct, tag: u.amount ? naira(u.amount) : `${u.pct}%` })),
        }}
      />
      <header>
        <span className="logo">
          <img src="/dataroom/parakletus-logo.png" alt="" width="40" height="40" />
          Parakletus Hub Nigeria
        </span>
        <nav aria-label="Sections">
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={id === "docs" ? "keep" : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <span className="who">
          For <Tone text={invite.n} />
          <i>
            , <Countdown exp={invite.exp} />
          </i>
        </span>
      </header>
      <div className="mark" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i}>{mark}</span>
        ))}
      </div>
      {s.status === "sample" && <p className="test">Test copy. Not approved for investors.</p>}

      <main>
        <section className="sc" id="top" data-s="0">
          <div>
            <h1>Every dot is a student.</h1>
            <p className="big">There are {amount(students).toLowerCase()} of them. Each one gets their school results through software we built in Port Harcourt. Scroll, and they will show you the company.</p>
            <ul className="facts">
              <li>
                <b>
                  {students.prefix && "~"}
                  {NUM.format(n)}
                </b>{" "}
                {plural(n, "student")}
              </li>
              <li>
                <b>{NUM.format(schools.value)}</b> {plural(schools.value, "school")}
              </li>
              <li>
                <b>
                  {teachers.prefix && "~"}
                  {NUM.format(teachers.value)}
                  {teachers.suffix}
                </b>{" "}
                {plural(teachers.value, "teacher")}
              </li>
              <li>
                <b>{live.length}</b> live {plural(live.length, "product")}
              </li>
            </ul>
          </div>
        </section>

        <section className="sc" data-s="1">
          <div>
            <h2>Now look at one term.</h2>
            <p className="big">
              Ten subjects, three scores in each. That is thirty numbers for every student, and {students.prefix && "about "}{NUM.format(n * 30)} for these {NUM.format(n)}.
            </p>
            <p className="big">Across Nigeria, many schools still add them up by hand. Then they work out grades and positions, and write every report card.</p>
            <small>A worked example. Subjects and scores differ by school.</small>
          </div>
        </section>

        <section className="sc" data-s="2">
          <div>
            <h2>ParaLearn does the adding.</h2>
            <ul className="does">
              <li>
                <b>Teachers</b>
                <span>enter scores, with or without internet.</span>
              </li>
              <li>
                <b>ParaLearn</b>
                <span>works out totals, grades and positions.</span>
              </li>
              <li>
                <b>Schools</b>
                <span>print report cards in their own design.</span>
              </li>
            </ul>
            <p className="big">
              {inSchools} and {count} use it.
            </p>
            <small>
              {students.source}, {month(students.asOf)}
            </small>
          </div>
        </section>

        <section className="sc" data-s="3">
          <div>
            <h2>{teachers.prefix ? `About ${words(teachers.value).toLowerCase()}` : words(teachers.value)} teachers work with them.</h2>
            <p className="big">The orange dots are teachers in these schools. SabiNote can draft their lesson notes from the Nigerian curriculum, so evenings go back to the people who teach.</p>
            <small>
              {teachers.source}, {month(teachers.asOf)}
              {teachers.suffix === "+" && `. More than ${NUM.format(teachers.value)}.`}
            </small>
          </div>
        </section>

        <section className="sc" data-s="4">
          <div>
            <h2>
              {words(ordered.length)} {plural(ordered.length, "product")}. {words(live.length)} {live.length === 1 ? "is" : "are"} live.
            </h2>
            <p className="big">Solid means people can use it today. Hollow means we are still building it. One team and one engineering core sit behind them all.</p>
          </div>
        </section>

        <section className="sc zoom" data-s="5" />

        {lead && (
          <section className="ch pr pl" id="work" data-b="#5a18b8" data-f="#fff">
            <div>
              <h2>{lead.name}</h2>
              <p className="big">{lead.summary}</p>
              <p className="use">
                {NUM.format(schools.value)} {plural(schools.value, "school")}, {count}
              </p>
              <small>{month(students.asOf)}</small>
              <Site url={lead.url} />
            </div>
            <div className="fan">
              <img src="/dataroom/card-green.jpg" alt="" />
              <img src="/dataroom/card-red.jpg" alt="" />
              <img src="/dataroom/card-violet.jpg" alt="Three report card designs, filled in for invented pupils" />
            </div>
          </section>
        )}

        {notes && (
          <section className="ch pr sn" id={lead ? undefined : "work"} data-reveal="" data-solid-start="" data-b="#ffc83d" data-f="#1c1503">
            <div>
              <h2>{notes.name}</h2>
              <p className="big">{notes.summary}</p>
              {authors && (
                <>
                  <p className="use">
                    {amount(authors)} {plural(authors.value, "teacher")}
                  </p>
                  <small>{month(authors.asOf)}</small>
                </>
              )}
              <Site url={notes.url} />
            </div>
            <div>
              {authors && (
                <div className="tt" aria-hidden="true">
                  {Array.from({ length: Math.min(authors.value, 200) }, (_, i) => (
                    <i key={i} style={{ ["--i" as string]: Math.min(i, 80) }} />
                  ))}
                </div>
              )}
              <img className="shot" src={SHOTS.sabinote.src} alt={SHOTS.sabinote.alt} />
            </div>
          </section>
        )}

        {pairs(others).map((two) => (
          <section key={two[0].slug} className={`ch duo ${two.length === 1 ? "solo" : ""}`} data-b={two.length === 2 ? `linear-gradient(90deg,${HALVES[0].b} 50%,${HALVES[1].b} 50%)` : HALVES[0].b} data-f={HALVES[0].f}>
            {two.map((p, i) => (
              <article key={p.slug} data-b={HALVES[i].b} style={{ background: HALVES[i].b, color: HALVES[i].f }}>
                <h2>{p.name}</h2>
                <p className="big">{p.summary}</p>
                {p.facts && (
                  <dl>
                    {p.facts.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <Site url={p.url} />
                <figure>{SHOTS[p.slug] && <img src={SHOTS[p.slug].src} alt={SHOTS[p.slug].alt} />}</figure>
              </article>
            ))}
          </section>
        ))}

        {soon.length > 0 && (
          <section className="ch nx" data-b="#f0f7f3" data-f="#10231a">
            <h2>Still hollow, for now.</h2>
            <div className="rings">
              {soon.map((p) => (
                <article key={p.slug} className={`is-${p.stage.toLowerCase()}`}>
                  <h3>
                    <Tone text={p.name} />
                  </h3>
                  <p>
                    <Tone text={p.summary} />
                  </p>
                  <span>{STAGE[p.stage]}</span>
                </article>
              ))}
            </div>
          </section>
        )}

        {vouched.length > 0 && (
          <section className="ch vou" id="vouched" data-b="#14306b" data-f="#f3f6ff">
            <h2>Recognition so far.</h2>
            <div className={`letters n${Math.min(vouched.length, 3)}`}>
              {vouched.map((d) => (
                <a key={d.title} href={d.open} target="_blank" rel="noopener noreferrer">
                  {d.preview && <img src={d.preview} alt="" />}
                  <h3>
                    <Tone text={d.title} />
                  </h3>
                  <p>{[d.issuer, d.date && month(d.date)].filter(Boolean).join(", ")}</p>
                  {d.note && <p>{d.note}</p>}
                  <span className="go">Read it</span>
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="ch why" id="why" data-b="#fff3e3" data-f="#1c1007">
          <div>
            <h2>{s.motivation.title}</h2>
            {s.motivation.paragraphs.map((p) => (
              <p key={p} className="lead">
                {p}
              </p>
            ))}
          </div>
          <div className="side">
            <div>
              <h3>Our mission</h3>
              <p>{s.direction.mission}</p>
            </div>
            <div>
              <h3>Our vision</h3>
              <p>{s.direction.vision}</p>
            </div>
          </div>
        </section>

        <section className="ch road" id="road" data-reveal="" data-b="#0F3825" data-f="#f1faf5">
          <h2>Done, doing, next.</h2>
          <ol className="track" style={{ ["--n" as string]: Math.max(1, s.milestones.length) }}>
            {s.milestones.map((m) => (
              <li key={m.title} className={m.state}>
                <span>
                  {m.when}
                  {WHEN[m.state]}
                </span>
                <h3>
                  <Tone text={m.title} />
                </h3>
                <p>
                  <Tone text={m.detail ?? ""} />
                </p>
              </li>
            ))}
          </ol>
          {updates.length > 0 && (
            <div className="news">
              <h3>Latest</h3>
              <ul>
                {updates.map((u) => (
                  <li key={u.date + u.title}>
                    <span>{month(u.date)}</span>
                    <p>
                      <b>
                        <Tone text={u.title} />
                      </b>{" "}
                      <Tone text={u.text} />
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="goals">
            {s.direction.goals.map((g) => (
              <div key={g.horizon}>
                <h3>{g.horizon}</h3>
                <p>
                  <Tone text={g.text} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {(s.pipeline || s.income) && <Sales pipeline={s.pipeline} income={s.income} />}

        <section className={`trio ${s.team.length > 3 ? "quad" : ""}`} id="people" data-reveal="" data-b="#141210" data-f="#fff8f0">
          {s.team.map((t) => (
            <article key={t.name} className="p">
              {portrait(t) && <img src={portrait(t)} alt="" />}
              <div className="cap">
                <b>
                  <Tone text={t.name} />
                </b>
                <span>{t.role}</span>
                <i>{t.bio}</i>
                {s.team.some((x) => x.linkedin) && (
                  <em>
                    {t.linkedin && (
                      <a href={t.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${t.name} on LinkedIn, opens in a new tab`}>
                        LinkedIn
                      </a>
                    )}
                  </em>
                )}
              </div>
            </article>
          ))}
        </section>
        {s.teamNote && (
          <p className="crew">
            <Tone text={s.teamNote} />
          </p>
        )}

        {s.documents && s.documents.length > 0 && (
          <section className="ch docs" id="docs" data-b="#f6f3ff" data-f="#1d1233">
            <DocPicker folders={paperFolders(s, full)} facts={companyFacts(s, full)} email={s.contact.email} />
          </section>
        )}

        <section className="sc" id="ask" data-s="6">
          <div>
            <h2>{s.ask.headline}</h2>
            <p className="big">
              The same {NUM.format(n)} dots, shared out as the money would be.
            </p>
            <ul className="does">
              <li>
                <b>Round size</b>
                <span>{s.ask.amount ?? "Shared on the call"}</span>
              </li>
              <li>
                <b>Terms</b>
                <span>{s.ask.instrument ?? "Shared on the call"}</span>
              </li>
            </ul>
            <ul className="sr">
              {s.ask.useOfFunds.map((u) => (
                <li key={u.label}>
                  {u.label}: {u.amount ? `${naira(u.amount)}, ` : ""}
                  {u.pct}%
                </li>
              ))}
            </ul>
            {s.ask.note && <small>{s.ask.note}</small>}
          </div>
        </section>

        {s.ask.part && (
          <section className="ch inside" data-b="#fff3e3" data-f="#1c1007">
            <h2>{s.ask.part.title}</h2>
            <dl>
              {s.ask.part.lines.map((l) => (
                <div key={l.label}>
                  <dt>{l.label}</dt>
                  <dd>{naira(l.amount)}</dd>
                </div>
              ))}
            </dl>
            {s.ask.part.note && <p className="lead">{s.ask.part.note}</p>}
          </section>
        )}

        <section className="sc end" data-s="7">
          <div>
            <h2>Come and see it run.</h2>
            <p className="big">{s.contact.note}</p>
            <a className="mail" href={`mailto:${s.contact.email}?subject=${encodeURIComponent("Parakletus briefing")}`}>
              {s.contact.email}
            </a>
            <div className="me">
              {image && <img src={image} alt="" />}
              <span>
                <b>{s.contact.name}</b>
                <br />
                {s.contact.role}
              </span>
            </div>
            <p className="fine">
              Confidential, and prepared for <Tone text={invite.n} />
              {invite.o && (
                <>
                  {" "}
                  of <Tone text={invite.o} />
                </>
              )}
              . Please don&rsquo;t forward your link. <Countdown exp={invite.exp} />.
            </p>
            <CloseButton />
          </div>
        </section>
      </main>
    </>
  );
}
