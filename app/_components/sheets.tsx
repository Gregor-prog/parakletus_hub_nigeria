import Image from "next/image";
import gsi from "../../public/dataroom/gsi.jpg";
import ijsds from "../../public/dataroom/ijsds.jpg";
import card from "../../public/dataroom/card-violet.jpg";

/**
 * Inside each leaf there is a leaf of paper: `Hand` is what somebody wrote, and
 * the second piece is what it becomes. CSS moves the second over the first as
 * the visitor scrolls (--t, 0 to 1).
 */
const Hand = ({ children }: { children: React.ReactNode }) => <div className="sh-hand">{children}</div>;

const SUMS: [string, string][] = [
  ["Amina", "14 + 17 + 52 = 83"], ["Bello", "11 + 13 + 40 = 64"], ["Chidi", "9 + 15 + 38 = 62"],
  ["Efe", "13 + 12 + 45 = 70"], ["Halima", "15 + 16 + 47 = 78"], ["Ibrahim", "10 + 9 + 35 = 54"],
  ["Kemi", "12 + 14 + 41 = 67"], ["Musa", "8 + 11 + 33 = 52"], ["Ngozi", "14 + 13 + 44 = 71"],
];
export const ParaLearnSheet = () => (
  <div className="sh" data-kind="card">
    <Hand>
      <b>JSS 2A, Mathematics</b>
      {SUMS.map(([who, sum]) => <p key={who}><span>{who}</span>{sum}</p>)}
    </Hand>
    <div className="sh-made"><Image src={card} alt="A finished report card made by ParaLearn for a sample school" sizes="(max-width: 800px) 60vw, 30vw" /></div>
  </div>
);

export const SabiNoteSheet = () => (
  <div className="sh" data-kind="note">
    <Hand>
      <b>Lesson note, week 3</b>
      <p>Topic: Multiplication</p>
      <p><s>By the end, pupils will</s></p>
      <p>Objectives: pupils should be</p><p>able to <s>know</s> multiply 2 digit</p><p>numbers by</p>
    </Hand>
    <div className="sh-made sh-typed">
      <h4>Multiplication of two-digit numbers</h4>
      <small>Mathematics, JSS 1, Term 1, Week 3</small>
      <dl>
        <dt>Objectives</dt><dd>Multiply a two-digit number by a one-digit number. Check the answer by adding.</dd>
        <dt>Materials</dt><dd>Bottle tops for counting, chalkboard, exercise books.</dd>
        <dt>Introduction</dt><dd>Ask how much 12 sachets of water cost at ₦50 each.</dd>
        <dt>Steps</dt><dd>Work one example on the board. Pupils try two in pairs. Go round and check.</dd>
        <dt>Evaluation</dt><dd>Three questions, marked in class.</dd>
      </dl>
    </div>
  </div>
);

export const PublishingSheet = () => (
  <div className="sh" data-kind="book">
    <Hand>
      <b>Chapter One</b>
      <p>The bus was late again, so</p><p>Mama Ebi <s>sat</s> waited under</p><p>the almond tree with her</p>
      <p>basket, and began to tell us</p><p>about the year the river</p><p>came into the market</p>
    </Hand>
    <div className="sh-made sh-book"><div><i /><i /><b>Your title</b><span>Your name</span></div></div>
  </div>
);

export const IjsdsSheet = () => (
  <div className="sh" data-kind="screen">
    <Hand>
      <b>Field notes, day 9</b>
      <p>31 women in the savings group</p><p>18 paid school fees from it</p><p>nobody has written this down</p>
      <p>who will publish it?</p>
    </Hand>
    <div className="sh-made"><Image src={ijsds} alt="The front page of the IJSDS journal website" sizes="(max-width: 800px) 90vw, 46vw" /></div>
  </div>
);

export const GsiSheet = () => (
  <div className="sh" data-kind="screen">
    <Hand>
      <b>Ideas</b>
      <p>who counts research that</p><p>changed a village?</p><p>need: designer, developer,</p><p>product person</p><p>+ one good weekend</p>
    </Hand>
    <div className="sh-made"><Image src={gsi} alt="The front page of the GSI Buildathon website" sizes="(max-width: 800px) 90vw, 46vw" /></div>
  </div>
);
