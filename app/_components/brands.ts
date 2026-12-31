export interface Brand {
  id: string; name: string; short?: string; site: string; href: string;
  who: string; title: string; text: string; line: string; does: string[];
}

/** In the order of PRODUCTS in tree.ts, which holds their colours. */
export const BRANDS: Brand[] = [
  {
    id: "paralearn", name: "ParaLearn", site: "pln.ng", href: "https://pln.ng",
    who: "A class teacher, the week results are due.", title: "ParaLearn adds up the marks.",
    text: "45 students, 12 subjects, three scores each. ParaLearn totals them, ranks the class and makes the report cards. It runs computer tests too.",
    line: "Results, report cards and computer tests for schools.",
    does: ["Adds up every score and ranks the class", "Makes the whole class’s report cards at once", "Runs computer-based tests", "Lets teachers enter scores with no internet"],
  },
  {
    id: "sabinote", name: "SabiNote", site: "sabinote.pln.ng", href: "https://sabinote.pln.ng",
    who: "A teacher on Sunday night.", title: "SabiNote drafts the lesson note.",
    text: "Pick the state, subject, class and week. SabiNote works from that state’s scheme of work and drafts a note the teacher can edit and print.",
    line: "Lesson notes for Nigerian teachers, drafted by AI.",
    does: ["Starts from each state’s scheme of work", "Leaves the teacher free to change every word", "Downloads as PDF or Word"],
  },
  {
    id: "ttc", name: "TTC in EdTech", short: "TTC", site: "ttc.parakletushub.com", href: "https://ttc.parakletushub.com",
    who: "A teacher, back in class as the student.", title: "TTC trains the teacher.",
    text: "Practical digital and AI training for teachers, school administrators and education leaders. Train one teacher and every student they meet gains.",
    line: "Teacher Training Course in EdTech.",
    does: ["Digital and AI skills for the classroom", "For teachers, schools and sponsors", "Taking names for the first programmes"],
  },
  {
    id: "publishing", name: "Parakletus Publishing", short: "Publishing", site: "parakletuspublishing.com.ng", href: "https://www.parakletuspublishing.com.ng",
    who: "A writer with a finished story.", title: "Publishing makes it a book.",
    text: "Editing, cover design, ISBN and printing for new authors and academics, handled from Port Harcourt.",
    line: "From manuscript to printed book.",
    does: ["Editing and proofreading", "Cover design", "Ghostwriting", "Reports and statements of purpose"],
  },
  {
    id: "ijsds", name: "IJSDS", site: "ijsds.org", href: "https://ijsds.org",
    who: "A researcher back from the field.", title: "IJSDS puts it on the record.",
    text: "The International Journal of Social Work and Development Studies. Double-blind peer review, free to read, and a DOI for every article.",
    line: "The International Journal of Social Work and Development Studies.",
    does: ["Social work, community development and policy", "Double-blind peer review", "Free for anyone to read"],
  },
  {
    id: "trca", name: "The Research Collective Africa", short: "TRCA", site: "trca.parakletushub.com", href: "https://trca.parakletushub.com",
    who: "A student staring at a topic.", title: "TRCA does research with company.",
    text: "Free monthly webinars, a ten-day course and a community for students and academics across Africa. It is taking names for the first ones now.",
    line: "Better research, together.",
    does: ["Free monthly webinars", "A ten-day course with mentors", "Training for whole departments"],
  },
  {
    id: "gsi", name: "Global South Index", short: "GSI", site: "gsi.parakletushub.com", href: "https://gsi.parakletushub.com",
    who: "A paper nobody can find.", title: "GSI makes it findable.",
    text: "An open index of journals and papers from Africa and the wider Global South, in the languages they were written in. We’re building it now, and the waitlist is open.",
    line: "An open index of research from the Global South.",
    does: ["Journals and papers in their own languages", "Built on open standards", "The waitlist is open"],
  },
];
