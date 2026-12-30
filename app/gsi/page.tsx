import { KindLink } from "../_landing/lead-form";
import { Foot, Join, Top } from "../_landing/shell";
import { Finder } from "./finder";
import { Logo } from "./logo";
import { Shelf } from "./shelf";

export default function GsiPage() {
  return (
    <div className="ld gx">
      <Top brand="gsi" logo={<Logo />} cta="Join the waitlist" href="#waitlist" />
      <main>
        <section className="ld-wrap gx-hero">
          <div>
            <h1>A permanent home for research the world overlooks</h1>
            <p className="ld-lede">
              The Global South Index is an open index of journals and papers from Africa and the wider Global South, in the languages they were written in. We&rsquo;re building it now.
            </p>
            <p className="gx-act">
              <a className="ld-btn" href="#waitlist">
                Join the waitlist
              </a>
              <span>Free, for researchers, journals and institutions.</span>
            </p>
          </div>
          <Finder />
        </section>

        <Shelf />

        <section className="ld-wrap gx-plan">
          <div className="gx-head">
            <h2>What GSI will do for a paper</h2>
          </div>
          <ol>
            <li>
              <div>
                <h3>Make it easy to find</h3>
                <p>One search across journals that today sit on hundreds of separate websites. A student in Accra should be able to find a study from Port Harcourt without knowing where it was published.</p>
              </div>
              <div className="gx-fig gx-find" aria-hidden="true">
                <i /><i /><i /><i /><i /><i /><i /><i /><i />
                <b />
              </div>
            </li>
            <li>
              <div>
                <h3>Connect it to everything else</h3>
                <p>Journals keep the systems they already use. GSI is planned around the open standards that libraries and indexes share, so a record can travel between them without being typed again.</p>
              </div>
              <div className="gx-fig gx-link">
                <span>OAI-PMH</span>
                <span>DOI</span>
                <span>ISSN</span>
                <span>ORCID</span>
              </div>
            </li>
            <li>
              <div>
                <h3>Keep it safe</h3>
                <p>Papers are lost when a server fails or a website is rebuilt. With the journal&rsquo;s permission, GSI will keep lasting copies in more than one place, so a paper outlives the site it first appeared on.</p>
              </div>
              <div className="gx-fig gx-keep" aria-hidden="true">
                <i /><i /><i />
              </div>
            </li>
            <li>
              <div>
                <h3>Welcome it in its own language</h3>
                <p>Research written in Yorùbá, Kiswahili or Hausa is research. Eligible local-language journals will be indexed free, and held to the same quality standards as everyone else.</p>
              </div>
              <div className="gx-fig gx-lang">
                <span lang="yo">Ìwádìí</span>
                <span lang="sw">Utafiti</span>
                <span lang="ha">Bincike</span>
                <span lang="en">Research</span>
              </div>
            </li>
          </ol>
          <p className="gx-fair">Paying for a service will never decide whether a journal is accepted.</p>
        </section>

        <section className="gx-who">
          <div className="ld-wrap">
            <h2>Who the waitlist is for</h2>
            <dl>
              <div>
                <dt>Researchers</dt>
                <dd>
                  Have your work found and credited, whichever journal it appeared in.
                  <KindLink kind="researcher" href="#waitlist" className="ld-link">
                    Join as a researcher
                  </KindLink>
                </dd>
              </div>
              <div>
                <dt>Journals</dt>
                <dd>
                  Ask to be a pilot journal. Pilots get in first and help shape how GSI works.
                  <KindLink kind="journal" href="#waitlist" className="ld-link">
                    Join as a journal
                  </KindLink>
                </dd>
              </div>
              <div>
                <dt>Institutions</dt>
                <dd>
                  Talk to us about indexing the journals your university publishes.
                  <KindLink kind="institution" href="#waitlist" className="ld-link">
                    Join as an institution
                  </KindLink>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="ld-wrap gx-now">
          <h2>Where we are</h2>
          <ol>
            <li>
              <strong>Done</strong>
              <p>
                The founding team was chosen at the <a href="/buildathon">GSI Buildathon</a> in Port Harcourt in August 2026.
              </p>
            </li>
            <li className="is-now">
              <strong>Now</strong>
              <p>We&rsquo;re building the first version of the index and listening to the people who will use it.</p>
            </li>
            <li>
              <strong>Next</strong>
              <p>Pilot journals come in first. Everyone on the waitlist hears when search opens.</p>
            </li>
          </ol>
        </section>

        <Join brand="gsi" id="waitlist" title="Join the waitlist">
          <p>It takes a minute. We&rsquo;ll write when there is something to try, and pilot journals hear first.</p>
        </Join>
      </main>
      <Foot brand="gsi" links={[{ href: "/buildathon", label: "Buildathon 2026" }]} />
    </div>
  );
}
