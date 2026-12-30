import { KindLink } from "../_landing/lead-form";
import { Foot, Join, Top } from "../_landing/shell";
import { Question } from "./question";

export default function TrcaPage() {
  return (
    <div className="ld tx">
      <Top brand="trca" logo="The Research Collective Africa" cta="Register" href="#register" />
      <main>
        <section className="ld-wrap tx-hero">
          <h1>
            Nobody should have to learn research <span>alone</span>
          </h1>
          <div>
            <p className="ld-lede">
              The Research Collective Africa brings researchers together to learn how good studies are made: free webinars every month, paid training when you want to go deeper, and mentorship to keep you moving.
            </p>
            <p className="tx-act">
              <a className="ld-btn" href="#register">
                Register your interest
              </a>
              <a className="ld-link" href="#ways">
                See the three ways in
              </a>
            </p>
          </div>
        </section>

        <Question />

        <section id="ways" className="ld-wrap tx-ways">
          <h2>Three ways in</h2>
          <article className="tx-free">
            <div>
              <h3>Monthly webinars</h3>
              <strong>Free</strong>
            </div>
            <div>
              <p>Open sessions on how research is done, every month. This is where to start if you&rsquo;re not sure.</p>
              <KindLink kind="webinars" href="#register" className="ld-link">
                Tell me about the webinars
              </KindLink>
            </div>
          </article>
          <article>
            <div>
              <h3>Premium training</h3>
              <strong>Paid</strong>
            </div>
            <div>
              <p>For when you want to go further than a webinar can take you. Fees and dates are being finalised. We&rsquo;ll send them to you before you commit to anything.</p>
              <KindLink kind="training" href="#register" className="ld-link">
                Tell me about the training
              </KindLink>
            </div>
          </article>
          <article>
            <div>
              <h3>Mentorship</h3>
            </div>
            <div>
              <p>Guidance from somebody who has done it before. Tell us what you&rsquo;re working on when you register, so we know what help you need.</p>
              <KindLink kind="mentorship" href="#register" className="ld-link">
                Tell me about mentorship
              </KindLink>
            </div>
          </article>
        </section>

        <section className="tx-vision">
          <div className="ld-wrap">
            <h2>What we want to see</h2>
            <p>African researchers asking their own questions, answering them well, and helping the next person do the same.</p>
          </div>
        </section>

        <Join brand="trca" id="register" title="Register your interest">
          <p>Pick what you&rsquo;d like to hear about. It costs nothing to register, and you&rsquo;re not signing up to pay for anything.</p>
        </Join>
      </main>
      <Foot brand="trca" />
    </div>
  );
}
