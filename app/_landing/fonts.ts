import localFont from "next/font/local";

/** Kept in the repo so a build never waits on Google's font server. SIL Open Font License. */
export const tight = localFont({
  src: "./fonts/inter-tight-latin.woff2",
  weight: "400 800",
  variable: "--ld-sans",
  display: "swap",
  fallback: ["Inter", "system-ui", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
});

/** Letters with a dot below, as in Igbo and Yorùbá (10 KB). Goes before --ld-sans in a font stack. */
export const tightExt = localFont({
  src: "./fonts/inter-tight-dots.woff2",
  weight: "400 800",
  variable: "--ld-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
