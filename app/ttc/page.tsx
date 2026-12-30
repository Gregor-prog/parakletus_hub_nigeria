import { KindLink } from "../_landing/lead-form";
import { Foot, Join, Top } from "../_landing/shell";
import { Classes } from "./classes";

const TOPICS = [
  { h: "Using AI", p: "Let it draft, then check it. Spot what it got wrong before it reaches a class.", from: "Write a lesson note on photosynthesis.", to: "Write it for JSS2, one period, no lab, and give me three questions to check they followed." },
  { h: "Teaching methods", p: "Lessons that hold a full room, with or without a projector or steady power.", from: "Copy the note on the board.", to: "Try it in pairs first. Then we write the note together." },
  { h: "Assessment", p: "Questions that show what a student understood, on paper or on a computer.", from: "Define osmosis.", to: "Salt is sprinkled on sliced cucumber. Why does water come out?" },
  { h: "School data", p: "Read results to decide what to teach again, and keep students' records private.", from: "The class average is 54.", to: "Thirty of them missed question 6. I'll teach that part again on Monday." },
];

export default function TtcPage() {
  return (
    <div className="ld cx">
      <Top brand="ttc" logo="TTC in EdTech" cta="Enquire" href="#enquire" />
      <main>
        <section className="cx-hero">
          <div className="ld-wrap">
            <h1>Train one teacher. Reach every class they teach.</h1>
            <p className="ld-lede">TTC in EdTech gives teachers practical training in AI, teaching methods, assessment and school data, and works with schools and institutions to bring it to their staff.</p>
            <p className="cx-act">
              <KindLink kind="teacher" href="#enquire" className="ld-btn">
                I&rsquo;m a teacher
              </KindLink>
              <KindLink kind="school" href="#enquire" className="ld-btn cx-second">
                I lead a school or institution
              </KindLink>
            </p>
          </div>
        </section>

        <Classes />

        <section className="ld-wrap cx-topics">
          <h2>What teachers practise</h2>
          <ul>
            {TOPICS.map((t) => (
              <li key={t.h}>
                <div>
                  <h3>{t.h}</h3>
                  <p>{t.p}</p>
                </div>
                <div className="cx-swap">
                  <p>
                    <span>Before</span>
                    {t.from}
                  </p>
                  <p>
                    <span>After</span>
                    {t.to}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="cx-partners">
          <div className="ld-wrap">
            <h2>For schools and institutions</h2>
            <div>
              <p className="ld-lede">We plan the training around your staff: what they teach, what they find hard, and what equipment you really have.</p>
              <ol>
                <li>
                  <strong>You tell us about your teachers.</strong> How many, which classes, and what gets in their way.
                </li>
                <li>
                  <strong>We agree a programme with you.</strong> Topics, dates and cost, in writing, before anything starts.
                </li>
                <li>
                  <strong>Your teachers train and use it in class.</strong> Then we look together at what changed.
                </li>
              </ol>
              <p>Education authorities, teacher associations, NGOs and companies can partner with us too.</p>
              <KindLink kind="institution" href="#enquire" className="ld-link">
                Talk to us about a partnership
              </KindLink>
            </div>
          </div>
        </section>

        <Join brand="ttc" id="enquire" title="Ask us about training">
          <p>Teachers can register for upcoming programmes. Schools and institutions can ask about training for their staff.</p>
        </Join>
      </main>
      <Foot brand="ttc" links={[{ href: "https://pln.ng", label: "ParaLearn" }]} />
    </div>
  );
}
