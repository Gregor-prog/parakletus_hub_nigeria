import localFont from "next/font/local";

/** All three: SIL Open Font License. */
export const besley = localFont({ src: "../_landing/fonts/besley.woff2", weight: "400 900", variable: "--ld-head", display: "swap", fallback: ["Rockwell", "Georgia", "serif"] });

/** Drawn by SIL for people learning to read: no two letters look alike. */
export const andika = localFont({
  src: [
    { path: "../_landing/fonts/andika.woff2", weight: "400" },
    { path: "../_landing/fonts/andika-bold.woff2", weight: "700" },
  ],
  variable: "--ld-sans",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
});

/** Playwrite Nigeria: the joined handwriting taught in Nigerian primary schools. */
export const playwrite = localFont({ src: "../_landing/fonts/playwrite-ng.woff2", weight: "400", variable: "--ld-hand", display: "swap", preload: false, fallback: ["cursive"] });
