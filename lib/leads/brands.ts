/**
 * The three public landing pages and what each one's form asks for.
 * Safe to import in the browser: it holds wording only, no secrets.
 */

export type BrandKey = "gsi" | "trca" | "ttc";

export type Option = { value: string; label: string };
export type Kind = Option & { orgLabel: string; orgRequired: boolean };

export type Brand = {
  key: BrandKey;
  name: string;
  short: string;
  url: string;
  /** Path of the page that holds only the form, for sharing. */
  formPath: string;
  /** Contact lists in Brevo. `news` only ever holds people who ticked the consent box. */
  list: string;
  news: string;
  color: string;
  kinds?: { legend: string; options: Kind[] };
  /** Used when there are no kinds. */
  org: { label: string; required: boolean };
  picks?: { legend: string; options: Option[]; required: boolean };
  ask: { country?: string; languages?: string; phone?: string; notes?: string };
  button: string;
  consent: string;
  privacy: string;
  done: { title: string; text: string };
  mail: { subject: string; lines: string[] };
};

export const CONTACT_EMAIL = "parakletus70@gmail.com";

export const BRANDS: Record<BrandKey, Brand> = {
  gsi: {
    key: "gsi",
    name: "Global South Index",
    short: "GSI",
    url: "https://gsi.parakletushub.com",
    formPath: "/waitlist",
    list: "GSI waitlist",
    news: "GSI news (consented)",
    color: "#1F7A2D",
    kinds: {
      legend: "I'm joining as a",
      options: [
        { value: "researcher", label: "Researcher", orgLabel: "University or organisation", orgRequired: false },
        { value: "journal", label: "Journal", orgLabel: "Journal name", orgRequired: true },
        { value: "institution", label: "Institution", orgLabel: "Institution name", orgRequired: true },
      ],
    },
    org: { label: "Organisation", required: false },
    ask: { country: "Country", languages: "Languages you publish in" },
    button: "Join the waitlist",
    consent: "Email me GSI news and updates. I can unsubscribe at any time.",
    privacy: "We use these details to run the waitlist and to reply to you.",
    done: {
      title: "You're on the waitlist.",
      text: "We'll write to you when there is something to try. Pilot journals and early members hear first.",
    },
    mail: {
      subject: "You're on the Global South Index waitlist",
      lines: [
        "Thank you for joining the Global South Index waitlist. Your place is saved.",
        "GSI is an index of journals and papers from Africa and the wider Global South. We are building it now, and we'll write to you when there is something to try.",
        "Do you know a journal that is hard to find online? Reply with its name. We'd like to hear about it.",
      ],
    },
  },
  trca: {
    key: "trca",
    name: "The Research Collective Africa",
    short: "TRCA",
    url: "https://trca.parakletushub.com",
    formPath: "/register",
    list: "TRCA interest",
    news: "TRCA news (consented)",
    color: "#201412",
    kinds: {
      legend: "I'm here for",
      options: [
        { value: "webinar", label: "Free webinars", orgLabel: "University or organisation", orgRequired: false },
        { value: "training", label: "Premium training", orgLabel: "University or organisation", orgRequired: false },
        { value: "community", label: "The research community", orgLabel: "University or organisation", orgRequired: false },
        { value: "institution", label: "Training for my department", orgLabel: "University and department", orgRequired: true },
      ],
    },
    org: { label: "University or organisation", required: false },
    picks: {
      legend: "What do you need most help with?",
      required: false,
      options: [
        { value: "question", label: "Finding a question" },
        { value: "literature", label: "Literature review" },
        { value: "methods", label: "Methods" },
        { value: "analysis", label: "Data analysis" },
        { value: "writing", label: "Writing" },
        { value: "publishing", label: "Publishing" },
      ],
    },
    ask: { country: "Country", notes: "What are you researching?" },
    button: "Register your interest",
    consent: "Email me TRCA news and other events. I can unsubscribe at any time.",
    privacy: "We use these details to contact you about what you picked above.",
    done: {
      title: "You're registered.",
      text: "We'll email you the dates and details for what you picked.",
    },
    mail: {
      subject: "You've registered with The Research Collective Africa",
      lines: [
        "Thank you for registering your interest in The Research Collective Africa.",
        "We'll email you the dates and details for what you picked. The monthly webinars are free. Fees for training are shared before you commit to anything.",
        "Stuck on something in your research right now? Reply and tell us. It helps us choose what to cover first.",
      ],
    },
  },
  ttc: {
    key: "ttc",
    name: "TTC in EdTech",
    short: "TTC",
    url: "https://ttc.parakletushub.com",
    formPath: "/enquire",
    list: "TTC enquiries",
    news: "TTC news (consented)",
    color: "#641BC4",
    kinds: {
      legend: "I'm writing as a",
      options: [
        { value: "teacher", label: "Teacher", orgLabel: "School", orgRequired: false },
        { value: "school", label: "School leader", orgLabel: "School name", orgRequired: true },
        { value: "institution", label: "Sponsor or partner", orgLabel: "Organisation name", orgRequired: true },
      ],
    },
    org: { label: "School or organisation", required: false },
    picks: {
      legend: "Topics that matter most",
      required: false,
      options: [
        { value: "ai", label: "Using AI" },
        { value: "teaching", label: "Teaching methods" },
        { value: "assessment", label: "Assessment" },
        { value: "data", label: "School data" },
      ],
    },
    ask: { phone: "Phone or WhatsApp", notes: "What would you like to do?" },
    button: "Send enquiry",
    consent: "Email me TTC news and training dates. I can unsubscribe at any time.",
    privacy: "We use these details to answer your enquiry.",
    done: {
      title: "We have your enquiry.",
      text: "Someone from the team will reply to the email address you gave.",
    },
    mail: {
      subject: "We have your TTC in EdTech enquiry",
      lines: [
        "Thank you for writing to TTC in EdTech. Your enquiry has reached the team, and someone will reply to this address.",
        "If you are asking for a school, it helps to know how many teachers you have and what they find hardest at the moment. You can reply with that now.",
      ],
    },
  },
};

export const isBrand = (v: unknown): v is BrandKey => typeof v === "string" && Object.hasOwn(BRANDS, v);
