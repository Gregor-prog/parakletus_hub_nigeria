"use client";

import { useEffect, useRef } from "react";

/** The same condition as `.sc` in landing.css. When it fails, a scene is an ordinary section. */
export const LIVE = "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 480px)";

/**
 * A section that holds still while it is scrolled through. It writes two things for the styles to use:
 * `data-step` (0 to steps - 1) and `--at` (0 to 1 within the whole scene). Nothing moves by itself.
 */
export function Scene({ steps, screens = 0.8, className = "", label, id, children }: { steps: number; screens?: number; className?: string; label: string; id?: string; children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const live = window.matchMedia(LIVE);
    let frame = 0;
    const paint = () => {
      frame = 0;
      if (!live.matches) {
        el.dataset.step = String(steps - 1);
        el.style.setProperty("--at", "1");
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      const at = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      el.style.setProperty("--at", at.toFixed(4));
      el.dataset.step = String(Math.min(steps - 1, Math.floor(at * steps)));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(paint);
    };
    el.classList.add("is-live");
    paint();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    live.addEventListener("change", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      live.removeEventListener("change", ask);
    };
  }, [steps]);

  return (
    <section ref={root} id={id} className={`sc ${className}`} data-step="0" style={{ "--steps": steps, "--screens": screens } as React.CSSProperties} aria-label={label}>
      <div className="sc-stage">{children}</div>
    </section>
  );
}

/** Adds `is-seen` once, the first time it comes into view. Without JavaScript nothing is hidden. */
export function Seen({ as: Tag = "div", className = "", children, ...rest }: { as?: "div" | "section" | "ol" | "ul" | "figure"; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        node.classList.add("is-seen");
        io.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={el as React.Ref<never>} className={`seen ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
