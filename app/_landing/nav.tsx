"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- each subdomain has its own front page, so this is a full page load */

import { useRef } from "react";

type Item = { href: string; label: string };

/** The bar at the top of each brand's front page. On phones the links fold into a menu. */
export function Nav({ name, logo, links, cta }: { name: string; logo: React.ReactNode; links: Item[]; cta: Item }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");
  return (
    <header className="nv" onKeyDown={(e) => e.key === "Escape" && close()}>
      <a href="#main" className="ld-skip">
        Skip to the page
      </a>
      <a href="/" className="nv-name" aria-label={`${name}, home`}>
        {logo}
      </a>
      <nav className="nv-links" aria-label="Page">
        {links.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
      <a className="nv-cta" href={cta.href}>
        {cta.label}
      </a>
      {links.length > 0 && (
        <details className="nv-menu" ref={menu}>
          <summary aria-label="Menu">
            <i />
            <i />
          </summary>
          <nav aria-label="Page">
            {[...links, cta].map((l) => (
              <a key={l.href + l.label} href={l.href} onClick={close}>
                {l.label}
              </a>
            ))}
          </nav>
        </details>
      )}
    </header>
  );
}
