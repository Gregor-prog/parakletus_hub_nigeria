"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Mark from "./mark";

const LINKS = [["What we make", "/subsidiaries"], ["About", "/about"]] as const;

/** The header of every public page. Over a full-screen leaf it turns white (`data-tone`, set by the scene). */
export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const close = () => setOpen(false);
  const links = LINKS.map(([label, href]) => (
    <Link key={href} href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
  ));
  return (
    <header className="ph-nav" data-nav="" data-open={open ? "" : undefined}>
      <a href="#main" className="ph-skip">Skip to content</a>
      <Link href="/" className="ph-brand" onClick={close}>
        <Mark /><span>Parakletus Hub <i>Nigeria</i></span>
      </Link>
      <nav aria-label="Main">{links}</nav>
      <Link href="/#contact" className="ph-go" onClick={close}>Work with us</Link>
      <button ref={button} type="button" className="ph-menu" aria-expanded={open} aria-controls="ph-sheet" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <div id="ph-sheet" className="ph-sheet" hidden={!open}>
        <nav aria-label="Menu">{links}<Link href="/#contact" onClick={close}>Work with us</Link></nav>
      </div>
    </header>
  );
}
