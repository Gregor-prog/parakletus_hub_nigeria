"use client";

import React, { useState, useEffect, useRef } from "react";

export default function Home() {
  // ─── State ───────────────────────────────────────────────────────
  const [scrolled, setScrolled]             = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [timeStr, setTimeStr]               = useState("20:00:00");
  const [activeIdx, setActiveIdx]           = useState(0);
  const [menuOpen, setMenuOpen]             = useState(false);

  // ─── Refs ─────────────────────────────────────────────────────────
  const navRef       = useRef<HTMLDivElement>(null);
  const linkRefs     = useRef<(HTMLAnchorElement | null)[]>([]);
  const heroSunRef   = useRef<HTMLDivElement>(null);
  const heroGrainRef = useRef<HTMLDivElement>(null);

  const [pillStyle, setPillStyle] = useState({
    transform: "translateX(0px)",
    width: "0px",
    opacity: 0,
  });

  const navLinks = [
    { label: "About Us",     href: "/about"        },
    { label: "Subsidiaries", href: "/subsidiaries" },
  ];

  // ─── Scroll detection + progress ─────────────────────────────────
  useEffect(() => {
    const handle = () => {
      setScrolled(window.scrollY > 50);
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0) setScrollProgress(window.scrollY / total);
    };
    window.addEventListener("scroll", handle, { passive: true });
    handle();
    return () => window.removeEventListener("scroll", handle);
  }, []);

  // ─── WAT clock ───────────────────────────────────────────────────
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const wat = new Date(utc + 3600000);
      const h = String(wat.getHours()).padStart(2, "0");
      const m = String(wat.getMinutes()).padStart(2, "0");
      const s = String(wat.getSeconds()).padStart(2, "0");
      setTimeStr(`${h}:${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // ─── Nav pill geometry ────────────────────────────────────────────
  useEffect(() => {
    const update = () => {
      const activeEl    = linkRefs.current[activeIdx];
      const containerEl = navRef.current;
      if (activeEl && containerEl) {
        const ar = activeEl.getBoundingClientRect();
        const cr = containerEl.getBoundingClientRect();
        setPillStyle({
          transform: `translateX(${ar.left - cr.left}px)`,
          width:     `${ar.width}px`,
          opacity:   1,
        });
      }
    };
    update();
    window.addEventListener("resize", update);
    const t = setTimeout(update, 100);
    return () => { window.removeEventListener("resize", update); clearTimeout(t); };
  }, [activeIdx]);

  // ─── Scroll-reveal (IntersectionObserver) ────────────────────────
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("reveal--visible");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -48px 0px" }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // ─── Impact counter animation ─────────────────────────────────────
  useEffect(() => {
    const counterEls = document.querySelectorAll<HTMLElement>(
      ".impactrow__k[data-target]"
    );

    const animate = (el: HTMLElement) => {
      const raw    = el.dataset.target!;
      const match  = raw.match(/[\d.]+/);
      if (!match) return;
      const numStr  = match[0];
      const numIdx  = raw.indexOf(numStr);
      const prefix  = raw.slice(0, numIdx);
      const suffix  = raw.slice(numIdx + numStr.length);
      const target  = parseFloat(numStr);
      const decimal = numStr.includes(".");
      const dur     = 1600;
      const t0      = performance.now();

      const tick = (now: number) => {
        const p     = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const v     = eased * target;
        el.textContent =
          prefix + (decimal ? v.toFixed(1) : Math.round(v).toString()) + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = raw;
      };
      requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animate(e.target as HTMLElement);
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // ─── Parallax: hero sun + grain ──────────────────────────────────
  useEffect(() => {
    let raf: number;
    let lastY  = window.scrollY;
    let ticking = false;

    const apply = () => {
      const y = lastY;
      if (heroSunRef.current)
        heroSunRef.current.style.transform = `translateY(${y * 0.15}px)`;
      if (heroGrainRef.current)
        heroGrainRef.current.style.transform = `translateY(${y * 0.08}px)`;
      ticking = false;
    };

    const onScroll = () => {
      lastY = window.scrollY;
      if (!ticking) { raf = requestAnimationFrame(apply); ticking = true; }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  // ─── Active section tracking ──────────────────────────────────────
  useEffect(() => {
    const ids      = ["home", "manifesto", "pillars", "solutions", "impact"];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = ids.indexOf(e.target.id);
            if (idx >= 0) setActiveIdx(idx);
          }
        });
      },
      { threshold: 0.35 }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  // ─── Body scroll-lock when overlay is open ────────────────────────
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  // ─── JSX ──────────────────────────────────────────────────────────
  return (
    <div id="home" style={{ scrollBehavior: "smooth" }}>

      {/* SCROLLBAR TRACKER */}
      <div className="scrollbar">
        <div
          className="scrollbar__fill"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* MOBILE OVERLAY NAV */}
      <div className={`nav__overlay ${menuOpen ? "is-open" : ""}`}>
        <nav className="nav__overlay-links">
          {navLinks.map((link, idx) => (
            <a
              key={link.label}
              href={link.href}
              className="nav__overlay-link"
              onClick={() => { setActiveIdx(idx); setMenuOpen(false); }}
            >
              {link.label}
              <div className="nav__overlay-arrow">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </a>
          ))}
        </nav>
        <div className="nav__overlay-cta-row">
          <a href="#contact" className="btn btn--primary" onClick={() => setMenuOpen(false)}>
            Partner With Us
            <span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ display: "inline", marginLeft: 4 }}>
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </a>
        </div>
      </div>

      {/* PREMIUM GLASS NAVIGATION RAIL */}
      <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
        <div className="nav__inner">

          {/* Brand */}
          <a href="#home" className="brand">
            <div className="brand__mark">
              <img src="/favicon.png" alt="Parakletus Hub Nigeria" width="36" height="36" style={{ objectFit: "contain", display: "block" }} />
            </div>
            <div className="brand__word">
              <span className="brand__lockup">PARAKLETUS</span>
              <span className="brand__sub">
                HUB NIGERIA <i className="brand__sub-dot" />
              </span>
            </div>
          </a>

          {/* Sliding pill center rail */}
          <nav ref={navRef} className="nav__rail">
            <div
              className="nav__pill"
              style={{
                transform: pillStyle.transform,
                width:     pillStyle.width,
                opacity:   pillStyle.opacity,
              }}
            />
            {navLinks.map((link, idx) => (
              <a
                key={link.label}
                ref={(el) => { linkRefs.current[idx] = el; }}
                href={link.href}
                className={`nav__link ${activeIdx === idx ? "is-active" : ""}`}
                onClick={() => { setActiveIdx(idx); setMenuOpen(false); }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right cluster */}
          <div className="nav__right">
            <div className="nav__status">
              <span className="nav__status-dot" />
              <span className="nav__status-label">PHC LIVE</span>
              <span className="nav__status-sep">/</span>
              <span className="nav__status-time">{timeStr}</span>
              <span className="nav__status-zone">WAT</span>
            </div>

            <a href="#contact" className="nav__cta">
              <span className="nav__cta-label">Partner With Us</span>
              <div className="nav__cta-arrow">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </a>

            {/* Hamburger (mobile only) */}
            <button
              className={`nav__burger ${menuOpen ? "is-open" : ""}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>

        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="hero__grain" ref={heroGrainRef} />
        <div className="hero__sun"   ref={heroSunRef}   />

        <div className="hero__container">
          <div className="hero__chip">
            <span className="hero__chip-dot" />
            Empowering the Global South
          </div>

          <h1 className="hero__title">
            Building <span className="serif-italic">Education</span> and Technology{" "}
            <span className="hero__title-accent">Infrastructure</span>.
          </h1>

          <div className="hero__row">
            <p className="hero__lede">
              Parakletus Hub Nigeria builds ParaLearn and SabiNote — education technology for K-12 schools and the teeming Nigerian youth — advancing SDG 4 across the Global South.
            </p>
            <div className="hero__ctas">
              <a href="#solutions" className="btn btn--primary">
                Explore Our Solutions{" "}
                <span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ display: "inline", marginLeft: 4 }}>
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </a>
              <a href="#manifesto" className="btn btn--ghost">
                Read Our Manifesto
              </a>
            </div>
          </div>

          {/* Stage */}
          <div className="hero__stage">
            <div className="stage">
              <div className="stage__photo">
                <div className="stage__photo-inner">
                  <svg className="stage__svg" viewBox="0 0 800 450" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="800" height="450" fill="var(--c-cream)" />
                    <circle cx="650" cy="150" r="280" fill="url(#heroSunGlow)" opacity="0.4" />
                    <line x1="50" y1="50"  x2="750" y2="50"  stroke="var(--c-line)" strokeDasharray="4 4" />
                    <line x1="50" y1="200" x2="750" y2="200" stroke="var(--c-line)" strokeDasharray="4 4" />
                    <line x1="50" y1="350" x2="750" y2="350" stroke="var(--c-line)" strokeDasharray="4 4" />
                    <line x1="200" y1="0" x2="200" y2="450" stroke="var(--c-line)" strokeDasharray="4 4" />
                    <line x1="500" y1="0" x2="500" y2="450" stroke="var(--c-line)" strokeDasharray="4 4" />
                    <path d="M50 380 Q 250 180, 500 280 T 800 120" stroke="var(--c-grove-mid)" strokeWidth="3" opacity="0.35" fill="none" />
                    <path d="M50 400 Q 300 280, 550 320 T 800 180" stroke="var(--c-grove)" strokeWidth="1.5" opacity="0.18" fill="none" />
                    <defs>
                      <radialGradient id="heroSunGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(650 150) rotate(90) scale(280)">
                        <stop stopColor="var(--c-grove-soft)" />
                        <stop offset="1" stopColor="var(--c-cream)" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                  </svg>
                  <div className="stage__photo-tag">HUB LIVE LABS</div>
                </div>
              </div>

              {/* Floating Card 1 — top left */}
              <div className="stage__card stage__card--tl">
                <div className="stage__card-row">
                  <div className="stage__card-icon" style={{ background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 2 }}>
                    <img src="/paralearn-logo.png" alt="ParaLearn Logo" width="22" height="22" style={{ objectFit: "contain" }} />
                  </div>
                  <div>
                    <div className="stage__card-name">ParaLearn</div>
                    <div className="stage__card-meta">Modern Result Management</div>
                  </div>
                </div>
                <div className="stage__card-bar"><span style={{ width: "78%" }} /></div>
                <div className="stage__card-foot">School Setup Wizard: <b>under 30 minutes</b></div>
              </div>

              {/* Floating Card 2 — center */}
              <div className="stage__card stage__card--ml">
                <div className="stage__card-row">
                  <div className="stage__card-icon" style={{ background: "rgba(31,138,91,0.1)", color: "var(--c-green)" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                    </svg>
                  </div>
                  <div>
                    <div className="stage__card-name">Explore EdTech</div>
                    <div className="stage__card-meta">International Expo</div>
                  </div>
                </div>
                <div className="stage__card-amount">1,500+ <span>ATTENDEES</span></div>
              </div>

              {/* Floating Card 3 — bottom right */}
              <div className="stage__card stage__card--br">
                <div className="stage__card-row">
                  <div className="stage__card-icon" style={{ width: "auto", height: "18px", display: "flex", alignItems: "center", background: "transparent", border: "none", padding: 0 }}>
                    <img src="/sabinote-logo.svg" alt="SabiNote Logo" style={{ height: "100%", width: "auto", objectFit: "contain" }} />
                  </div>
                  <div>
                    <div className="stage__card-name">SabiNote</div>
                    <div className="stage__card-meta">AI Lesson Note Generator</div>
                  </div>
                </div>
                <div className="stage__card-bar">
                  <span style={{ width: "100%", background: "linear-gradient(90deg,var(--c-grove),var(--c-grove-mid))" }} />
                </div>
                <div className="stage__card-foot">Scheme Coverage: <b>36 state curricula</b></div>
              </div>
            </div>
          </div>

          {/* Ticker strip */}
          <div className="hero__strip">
            <span className="hero__strip-label">CORE FOCUS AREAS</span>
            <ul className="hero__strip-list">
              <li>Result Management</li>
              <li>AI Lesson Note Generation</li>
              <li>Academic Publishing</li>
              <li>K-12 Digital Skills Training</li>
            </ul>
          </div>
        </div>
      </section>

      {/* MANIFESTO */}
      <section id="manifesto" className="manifesto">
        <div className="manifesto__inner reveal">
          <div className="section-eyebrow">
            <span className="section-eyebrow__dot" />
            Our Creed
          </div>
          <blockquote className="manifesto__copy">
            We believe that the <span className="serif-italic">Global South</span> must not merely
            consume the technological future, but actively <span className="serif-italic">architect</span> it.
          </blockquote>
          <div className="manifesto__signoff">
            PARAKLETUS HUB NIGERIA — BOARD OF TRUSTEES
          </div>
        </div>
      </section>

      {/* ECOSYSTEM PILLARS */}
      <section id="pillars" className="pillars">
        <div className="pillars__head reveal">
          <div className="section-eyebrow">
            <span className="section-eyebrow__dot" />
            The Framework
          </div>
          <h2 className="section-title">An Integrated Ecosystem</h2>
          <p className="section-lede">
            By connecting engineering, training, and literature, we build a self-sustaining ecosystem where knowledge shapes technology, and technology accelerates dissemination.
          </p>
        </div>

        <div className="pillars__grid">
          <div className="pillar pillar--tech reveal" data-delay="1">
            <span className="pillar__num">01</span>
            <span className="pillar__kicker">INFRASTRUCTURE</span>
            <h3 className="pillar__title">Parakletus Technologies</h3>
            <p className="pillar__lede">
              We design and deploy cloud networks, result management platforms, and blockchain tools calibrated for African operational constraints.
            </p>
            <div className="pillar__surface">
              <span className="pillar__surface-label">ENGINEERING STANDARD</span>
              <p>Scalable APIs, Rust/Go microservices, and AI-enabled diagnostics.</p>
            </div>
            <a href="#solutions" className="pillar__link">Explore Tech Solutions</a>
            <div className="pillar__etch">
              <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none">
                <rect x="10" y="10" width="80" height="80" rx="10" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" />
                <circle cx="50" cy="50" r="25" stroke="currentColor" strokeWidth="0.5" />
              </svg>
            </div>
          </div>

          <div className="pillar pillar--pub reveal" data-delay="2">
            <span className="pillar__num">02</span>
            <span className="pillar__kicker">LITERATURE</span>
            <h3 className="pillar__title">Parakletus Publishing</h3>
            <p className="pillar__lede">
              Our academic publishing division gives young writers and researchers access to affordable, reliable publishing — from manuscript to market.
            </p>
            <div className="pillar__surface">
              <span className="pillar__surface-label">EDITORIAL SERVICES</span>
              <p>Ghostwriting, copy &amp; developmental editing, proofreading, book cover design, report and SOP writing.</p>
            </div>
            <a href="#solutions" className="pillar__link">Explore Catalogues</a>
            <div className="pillar__etch">
              <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none">
                <line x1="20" y1="30" x2="80" y2="30" stroke="currentColor" strokeWidth="0.5" />
                <line x1="20" y1="50" x2="80" y2="50" stroke="currentColor" strokeWidth="0.5" />
                <line x1="20" y1="70" x2="60" y2="70" stroke="currentColor" strokeWidth="0.5" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUTIONS BENTO */}
      <section id="solutions" className="solutions">
        <div className="solutions__head reveal">
          <h2 className="section-title">Spotlight Solutions</h2>
          <p className="section-lede">
            Built for African realities: low bandwidth, variable power, high-demand institutions.
          </p>
        </div>

        <div className="solutions__bento">
          <a href="https://pln.ng" target="_blank" rel="noopener noreferrer" className="sol sol--lg sol--ember reveal" data-delay="1" style={{ textDecoration: "none" }}>
            <div className="sol__head">
              <div className="sol__icon" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", padding: 4 }}>
                <img src="/paralearn-logo.png" alt="ParaLearn Logo" width="32" height="32" style={{ objectFit: "contain" }} />
              </div>
              <span className="sol__tag">FLAGSHIP SOFTWARE</span>
            </div>
            <h3 className="sol__name">ParaLearn Platform</h3>
            <p className="sol__desc">
              Modern result management for African schools — from chaos to calm. ParaLearn RMS moves
              results, assessments, and reporting from paperwork to one unified digital system.
            </p>
            <ul className="sol__chips" style={{ marginTop: 16 }}>
              <li>Real-Time Master Broadsheet</li>
              <li>Offline Score Entry</li>
              <li>Secure CBT Exams</li>
            </ul>
            <div className="sol__foot">
              <span className="sol__more">Visit ParaLearn Platform →</span>
            </div>
          </a>

          <a href="https://sabinote.pln.ng" target="_blank" rel="noopener noreferrer" className="sol sol--md sol--cream reveal" data-delay="2" style={{ textDecoration: "none" }}>
            <div className="sol__head">
              <div className="sol__icon" style={{ width: "auto", height: "28px", display: "flex", alignItems: "center", background: "transparent", border: "none", padding: 0 }}>
                <img src="/sabinote-logo.svg" alt="SabiNote Logo" style={{ height: "100%", width: "auto", objectFit: "contain" }} />
              </div>
              <span className="sol__tag">FLAGSHIP AI TOOL</span>
            </div>
            <p className="sol__desc">
              NERDC-compliant lesson notes, generated in seconds. SabiNote pulls your state&rsquo;s official scheme of work and writes complete, classroom-ready lesson notes — trusted by 50+ Nigerian educators.
            </p>
            <div className="sol__foot" style={{ marginTop: "auto" }}>
              <span className="sol__more">Visit SabiNote →</span>
            </div>
          </a>

          <a href="https://ijsds.org" target="_blank" rel="noopener noreferrer" className="sol sol--md sol--cream reveal" data-delay="3" style={{ textDecoration: "none" }}>
            <div className="sol__head">
              <div className="sol__icon" style={{ width: "auto", height: "30px", display: "flex", alignItems: "center", background: "transparent", border: "none", padding: 0 }}>
                <img src="/ijsds-logo.png" alt="IJSDS Logo" style={{ height: "100%", width: "auto", objectFit: "contain" }} />
              </div>
              <span className="sol__tag">FLAGSHIP RESEARCH</span>
            </div>
            <p className="sol__desc">
              International Journal of Social Work and Development Studies — our peer-reviewed, open-access academic journal indexing and amplifying rigorous African research.
            </p>
            <div className="sol__foot" style={{ marginTop: "auto" }}>
              <span className="sol__more">Browse IJSDS Journal →</span>
            </div>
          </a>

          <div className="sol sol--md sol--ink reveal" data-delay="4">
            <div className="sol__head">
              <div className="sol__icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
              </div>
              <span className="sol__tag">ROADMAP CONCEPT</span>
            </div>
            <h3 className="sol__name">Ayọ̀lọ̀ Systems</h3>
            <p className="sol__desc">
              Stablecoin rails for cross-border payments and remittances — low-fee settlement infrastructure connecting Africa to the world.
            </p>
            <div className="sol__foot" style={{ marginTop: "auto" }}>
              <span className="sol__more" style={{ opacity: 0.5, cursor: "not-allowed" }}>Coming Soon (Unreleased)</span>
            </div>
          </div>

          <a href="https://gsi.parakletushub.com" target="_blank" rel="noopener noreferrer" className="sol sol--gsi sol--cream reveal" data-delay="5" style={{ textDecoration: "none" }}>
            <div className="sol__head">
              <div className="sol__icon" style={{ width: "auto", height: "24px", display: "flex", alignItems: "center", background: "transparent", border: "none", padding: 0 }}>
                <img src="/gsi-logo.png" alt="GSI Logo" style={{ height: "100%", width: "auto", objectFit: "contain" }} />
              </div>
              <span className="sol__tag">WAITLIST OPEN</span>
            </div>
            <p className="sol__desc">
              An open index of journals and papers from Africa and the wider Global South, in the languages they were written in. We are building it now, and the waitlist is open.
            </p>
            <div className="sol__foot" style={{ marginTop: "auto" }}>
              <span className="sol__more">Join the waitlist →</span>
            </div>
          </a>

          <div className="sol sol--flag reveal" data-delay="6">
            <div className="sol-flag__pulse">
              <span /><span /><span />
            </div>
            <div className="sol-flag__num">24/7</div>
            <div className="sol-flag__label">CORE SYSTEM OPERATIONS ONLINE</div>
            <div className="sol-flag__copy">
              <p>Our distributed microservices guarantee 99.98% uptime for primary school pipelines.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ZEBRA — technological sovereignty */}
      <section className="zebra">
        <div className="zebra__stripes">
          <span /><span /><span /><span />
        </div>

        <div className="zebra__inner">
          <div className="zebra__head reveal">
            <div className="section-eyebrow section-eyebrow--light">
              <span className="section-eyebrow__dot" />
              Structural Alignment
            </div>
            <h2 className="zebra__title" style={{ color: "#FFFDF7" }}>
              Fostering <span className="serif-italic">Technological</span> Sovereignty.
            </h2>
          </div>

          <div className="zebra__body">
            <p className="zebra__copy reveal" data-delay="1">
              We build tools that respect African realities — high mobile usage, expensive metered data, and intermittent power grids. We don't copy Silicon Valley templates; we construct native infrastructure.
            </p>

            <ul className="zebra__pillars reveal" data-delay="2">
              <li>
                <span className="zebra__k">Locally Hosted Nodes</span>
                <span className="zebra__v">In-school edge servers for fast, always-on platform access.</span>
              </li>
              <li>
                <span className="zebra__k">Stable Ledger Compliant</span>
                <span className="zebra__v">Fully compliant with local digital asset regulations.</span>
              </li>
            </ul>
          </div>

          <div className="zebra__quote reveal" data-delay="1">
            <div className="zebra__quote-mark">"</div>
            <div>
              <p>
                By building operating software for schools and stablecoin rails for cross-border payments, we lay the groundwork for sustainable development that starts from within.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SUBSIDIARY BRANDS */}
      <section className="brands">
        <div className="brands__head reveal" style={{ maxWidth: 1180, margin: "0 auto 48px" }}>
          <div className="section-eyebrow">
            <span className="section-eyebrow__dot" />
            Our Operations
          </div>
          <h2 className="section-title">The Subsidiary Grid</h2>
        </div>

        <div className="brands__grid">
          <div className="brandcard reveal" data-delay="1">
            <div className="brandcard__top">
              <span className="brandcard__code">PARALEARN</span>
              <span className="brandcard__idx">01 // EDU</span>
            </div>
            <h3 className="brandcard__name">ParaLearn Academy</h3>
            <p className="brandcard__desc">Digital skill training for K-12 students — software development, product design, smartphone graphics &amp; video editing, and Google Suite for K-12.</p>
          </div>

          <div className="brandcard reveal" data-delay="2">
            <div className="brandcard__top">
              <span className="brandcard__code">AYỌ̀LỌ̀</span>
              <span className="brandcard__idx">02 // ROADMAP</span>
            </div>
            <h3 className="brandcard__name">Ayọ̀lọ̀ Systems</h3>
            <p className="brandcard__desc">Stablecoin rails for cross-border payments and remittances, engineered for low-fee settlement across the Global South.</p>
          </div>

          <div className="brandcard reveal" data-delay="3">
            <div className="brandcard__top">
              <span className="brandcard__code">PUBLISHING</span>
              <span className="brandcard__idx">03 // PUB</span>
            </div>
            <h3 className="brandcard__name">Parakletus Publishing</h3>
            <p className="brandcard__desc">Academic publishing for young writers — ghostwriting, copy editing, developmental editing, proofreading, book cover design, and SOP writing.</p>
          </div>
        </div>
      </section>

      {/* IMPACT
      <section id="impact" className="impact">
        <div className="impact__head reveal">
          <div className="section-eyebrow">
            <span className="section-eyebrow__dot" />
            Empirical Results
          </div>
          <h2 className="section-title">Metrics of Reach</h2>
        </div>

        <div className="impact__grid">
          <div className="impactrow reveal" data-delay="1">
            <div className="impactrow__k" data-target="2k+">2k+</div>
            <div className="impactrow__body">
              <div className="impactrow__label">Students Enrolled</div>
              <div className="impactrow__note">Active daily across our LMS platform.</div>
            </div>
          </div>
          <div className="impactrow reveal" data-delay="2">
            <div className="impactrow__k" data-target="4k+">4k+</div>
            <div className="impactrow__body">
              <div className="impactrow__label">Educators on SabiNote</div>
              <div className="impactrow__note">Generating NERDC-compliant lesson notes.</div>
            </div>
          </div>
          <div className="impactrow reveal" data-delay="3">
            <div className="impactrow__k" data-target="10+">10+</div>
            <div className="impactrow__body">
              <div className="impactrow__label">Institutions</div>
              <div className="impactrow__note">Primary and secondary schools integrated.</div>
            </div>
          </div>
          <div className="impactrow reveal" data-delay="4">
            <div className="impactrow__k" data-target="18k">18k</div>
            <div className="impactrow__body">
              <div className="impactrow__label">Textbooks</div>
              <div className="impactrow__note">Printed and distributed across Nigerian schools.</div>
            </div>
          </div>
        </div>
      </section>
      */}

      {/* GLOBAL CTA */}
      <section id="contact" className="cta">
        <div className="cta__sun" />
        <div className="cta__inner">
          <div className="section-eyebrow section-eyebrow--light reveal">
            <span className="section-eyebrow__dot" />
            Next Step
          </div>
          <h2 className="cta__title reveal" data-delay="1">
            Partner With <span className="serif-italic">Parakletus</span> today.
          </h2>
          <p className="cta__lede reveal" data-delay="2">
            Whether you're a school director integrating ParaLearn, a teacher generating lesson notes on SabiNote, or an academic writer seeking publication — our Port Harcourt desk is ready.
          </p>

          <div className="cta__lanes">
            <div className="lane reveal" data-delay="1">
              <span className="lane__kicker">SCHOOL OPERATION</span>
              <h3 className="lane__title">Integrate ParaLearn</h3>
              <p className="lane__meta">Set up your school&rsquo;s digital result system in under 30 minutes.</p>
            </div>
            <div className="lane reveal" data-delay="2">
              <span className="lane__kicker">TEACHER TOOLS</span>
              <h3 className="lane__title">Plan with SabiNote</h3>
              <p className="lane__meta">Generate NERDC-compliant lesson notes from your state&rsquo;s scheme of work.</p>
            </div>
            <div className="lane reveal" data-delay="3">
              <span className="lane__kicker">ACADEMIC PRESS</span>
              <h3 className="lane__title">Submit Manuscripts</h3>
              <p className="lane__meta">Get rigorous textbook publication services.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__brand">
            <div className="footer__lockup">
              <img src="/favicon.png" alt="Parakletus Hub Nigeria" width="36" height="36" style={{ objectFit: "contain", display: "block" }} />
            </div>
            <p className="footer__caption">
              Rigorous technology and educational systems built for African institutional realities.
            </p>
            <div className="footer__cac">CAC BN: 1909664</div>
          </div>

          <div className="footer__cols">
            <div className="footer__col">
              <div className="footer__h">Solutions</div>
              <ul>
                <li><a href="https://pln.ng" target="_blank" rel="noopener noreferrer">ParaLearn</a></li>
                <li><a href="https://sabinote.pln.ng" target="_blank" rel="noopener noreferrer">SabiNote</a></li>
                <li><a href="https://ijsds.org" target="_blank" rel="noopener noreferrer">IJSDS Journal</a></li>
                <li><a href="https://gsi.parakletushub.com" target="_blank" rel="noopener noreferrer">Global South Index</a></li>
                <li><a href="https://trca.parakletushub.com" target="_blank" rel="noopener noreferrer">The Research Collective Africa</a></li>
                <li><a href="https://ttc.parakletushub.com" target="_blank" rel="noopener noreferrer">TTC in EdTech</a></li>
                <li><a href="#solutions">Ayọ̀lọ̀ (Roadmap)</a></li>
              </ul>
            </div>
            <div className="footer__col">
              <div className="footer__h">Framework</div>
              <ul>
                <li><a href="#pillars">Technology</a></li>
                <li><a href="#pillars">Publishing</a></li>
                <li><a href="#pillars">Education</a></li>
              </ul>
            </div>
            <div className="footer__col">
              <div className="footer__h">Directors</div>
              <ul>
                <li><a href="/about#team">Leadership</a></li>
                <li><a href="/about#team">Advisory Board</a></li>
                <li><a href="/about#team">CAC Status</a></li>
              </ul>
            </div>
            <div className="footer__col">
              <div className="footer__h">Desk</div>
              <ul>
                <li>Port Harcourt, Nigeria</li>
                <li><a href="tel:+2348148876125">Call/WhatsApp: 0814 887 6125</a></li>
                <li><a href="mailto:parakletus70@gmail.com" style={{ textDecoration: "underline" }}>parakletus70@gmail.com</a></li>
                <li>
                  <a href="https://t.me/parakletus_ng" target="_blank" rel="noopener noreferrer">Telegram</a>{" · "}
                  <a href="https://www.facebook.com/dparakletus" target="_blank" rel="noopener noreferrer">Facebook</a>{" · "}
                  <a href="https://www.twitter.com/parakletus_ng" target="_blank" rel="noopener noreferrer">Twitter</a>{" · "}
                  <a href="https://www.instagram.com/parakletus_ng" target="_blank" rel="noopener noreferrer">Instagram</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer__base">
          <span>© {new Date().getFullYear()} PARAKLETUS HUB NIGERIA. ALL RIGHTS RESERVED.</span>
          <span>CREATING HORIZONS IN THE GLOBAL SOUTH</span>
        </div>
      </footer>

    </div>
  );
}
