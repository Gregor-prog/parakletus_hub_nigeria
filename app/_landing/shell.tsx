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

export function Top({ brand, logo, cta, href }: { brand: BrandKey; logo: React.ReactNode; cta?: string; href?: string }) {
  return (
    <header className="ld-top">
      <div className="ld-wrap">
        <a href={HOME} className="ld-name" aria-label={`${BRANDS[brand].name}, home`}>
          {logo}
        </a>
        {cta && (
          <a href={href} className="ld-btn">
            {cta}
          </a>
        )}
      </div>
    </header>
  );
}

export function Foot({ brand, links = [] }: { brand: BrandKey; links?: { href: string; label: string }[] }) {
  return (
    <footer className="ld-foot">
      <div className="ld-wrap">
        <p>{BRANDS[brand].name} is a Parakletus Hub Nigeria initiative.</p>
        <ul>
          {[...links, { href: "https://parakletushub.com", label: "Parakletus Hub" }, { href: `mailto:${CONTACT_EMAIL}`, label: "Email us" }].map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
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
