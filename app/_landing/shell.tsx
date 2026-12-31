import type { BrandKey } from "@/lib/leads/brands";
import { BRANDS, CONTACT_EMAIL } from "@/lib/leads/brands";
import { LeadForm } from "./lead-form";

const HOME = "/";

/** Each subdomain has its own front page, so this is a full page load, not a client-side route. */
export function HomeLink({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <a href={HOME} className={className}>
      {children}
    </a>
  );
}

export function Foot({ brand, by, links = [], credit }: { brand: BrandKey; by?: string; links?: { href: string; label: string }[]; credit?: string }) {
  return (
    <footer className="ld-foot">
      <div className="ld-wrap">
        <p>{by ?? `${BRANDS[brand].name} is a Parakletus Hub Nigeria initiative.`}</p>
        <ul>
          {[...links, { href: "https://parakletushub.com", label: "Parakletus Hub" }, { href: `mailto:${CONTACT_EMAIL}`, label: "Email us" }].map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
        {credit && <p className="ld-credit">{credit}</p>}
      </div>
    </footer>
  );
}

const FEE_NOTE = "Proposed, awaiting approval";

/** Says out loud that a fee or date is not final yet. Nothing at all once it is confirmed. */
export function Proposed({ standing, children = "Proposed" }: { standing: "proposed" | "confirmed"; children?: string }) {
  if (standing === "confirmed") return null;
  return (
    <span className="ld-proposed" title={FEE_NOTE}>
      {children}
    </span>
  );
}

/** The heading, a few words and the form. On its own page it is the link to share. */
export function Join({ brand, id, title, children, solo, kind }: { brand: BrandKey; id: string; title: string; children: React.ReactNode; solo?: boolean; kind?: string }) {
  const H = solo ? "h1" : "h2";
  return (
    <section id={id} className={`ld-join${solo ? " ld-solo" : ""}`}>
      <div className="ld-wrap">
        <div>
          <H>{title}</H>
          <div className="ld-lede">{children}</div>
        </div>
        <LeadForm brand={brand} kind={kind} />
      </div>
    </section>
  );
}
