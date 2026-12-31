import type { Catalogue, Fee, Programme } from "./model.ts";

/**
 * The working details of 31 December 2026. Every fee and date is still proposed. Once the private
 * store is connected (see store.ts) the console's copy replaces this one.
 */

const fee = (amount: number | null, extra: Partial<Fee> = {}): Fee => ({ amount, text: "", from: false, per: "", standing: "proposed", ...extra });

const base = { planned: [], dates: { text: "Dates to be announced", standing: "proposed" }, registration: "interest", shown: true } satisfies Partial<Programme>;

export const DEFAULTS: Catalogue = {
  trca: {
    programmes: [
      {
        ...base,
        id: "essential",
        name: "Essential",
        length: "10 days",
        who: "You want the training and people to do it with.",
        points: ["Four days of recorded lessons", "The live 60-minute masterclass", "Assignments with feedback", "The research community", "Certificate of completion"],
        planned: ["10 days of PenPal Pro"],
        fee: fee(10_000),
      },
      {
        ...base,
        id: "professional",
        name: "Professional",
        length: "10 days, then 30 days of support",
        who: "You have a study under way and want somebody to look at it.",
        points: ["Everything in Essential", "Small-group mentorship", "One personalised review of your work", "30 days of support after the course"],
        planned: ["30 days of PenPal Pro"],
        fee: fee(30_000),
      },
      {
        ...base,
        id: "accelerator",
        name: "Accelerator",
        length: "10 days, with private mentorship",
        who: "You have a deadline and want a mentor beside you.",
        points: ["Everything in Professional", "Private mentorship as well as the group", "Two personalised reviews of your work"],
        planned: ["60 days of PenPal Pro"],
        fee: fee(50_000),
      },
      {
        ...base,
        id: "academy",
        name: "Institutional Research Academy",
        length: "Four weeks",
        who: "Departments that want their students and staff trained together.",
        points: ["Built around your department's own research", "Dates agreed with you", "For students, staff or both"],
        planned: [],
        fee: fee(550_000, { per: "per department, subject to agreement" }),
      },
    ],
    sessions: [{ id: "january", title: "From Research Idea to Defensible Research Question", when: "January 2027", standing: "proposed", shown: true }],
    facilitators: [],
  },
  ttc: {
    programmes: [
      {
        ...base,
        id: "introduction",
        name: "Introduction",
        length: "3 days",
        who: "Teachers who want to see what this is before giving it more time.",
        points: ["Digital literacy for the classroom", "A first look at AI tools", "A task to try with your own class"],
        fee: fee(0, { text: "Free or sponsored" }),
      },
      {
        ...base,
        id: "foundation",
        name: "Foundation",
        length: "2 weeks",
        who: "Teachers starting out with technology.",
        points: ["EdTech foundations", "Digital literacy and productivity", "Certificate of completion"],
        fee: fee(15_000),
      },
      {
        ...base,
        id: "professional",
        name: "Professional",
        length: "4 weeks",
        who: "Teachers who want to plan, teach and test with it.",
        points: ["AI for educators and lesson preparation", "Digital assessment and computer-based tests", "Certificate for the competencies you're assessed on"],
        fee: fee(35_000),
      },
      {
        ...base,
        id: "advanced",
        name: "Advanced",
        length: "8 weeks",
        who: "Lead teachers and school administrators.",
        points: ["Learning analytics and result management", "Blended and offline-first teaching", "Data protection, cybersecurity and responsible AI", "Certificate for the competencies you're assessed on"],
        fee: fee(75_000),
      },
      {
        ...base,
        id: "trainer",
        name: "Train the trainer",
        length: "4 weeks",
        who: "Experienced teachers who will train their colleagues.",
        points: ["Running a training session", "Supporting teachers after it ends", "Assessing what they can do"],
        fee: fee(100_000),
      },
      {
        ...base,
        id: "school",
        name: "School-based training",
        length: "Planned with you",
        who: "Whole schools, at your place and pace.",
        points: ["Built around what your teachers find hard", "On the equipment you really have", "Government and sponsored programmes by agreement"],
        fee: fee(250_000, { from: true, per: "a guide price" }),
      },
    ],
    sessions: [],
    facilitators: [],
  },
};
