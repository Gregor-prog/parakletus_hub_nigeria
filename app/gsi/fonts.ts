import localFont from "next/font/local";

/** Anek: one family drawn for many scripts, by Ek Type. SIL Open Font License. */
export const anek = localFont({
  src: "../_landing/fonts/anek-latin.woff2",
  weight: "400 800",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
  variable: "--ld-sans",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
});
