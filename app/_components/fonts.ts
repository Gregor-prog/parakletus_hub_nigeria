import localFont from "next/font/local";

// Kept in the repo, so a build never depends on Google's font server answering.
export const hub = localFont({ src: "../dataroom/fonts/bricolage-latin.woff2", variable: "--hub", weight: "400 800", declarations: [{ prop: "font-stretch", value: "75% 100%" }] });
/** Yoruba letters with their marks, for the name Ayọ̀lọ̀. */
export const yoruba = localFont({ src: "../dataroom/fonts/yoruba.woff2", variable: "--yoruba", weight: "400 800", preload: false });
/** Headlines: heavy, with the uneven joins of letters cut from paper. */
export const cut = localFont({ src: "./fonts/dela.woff2", variable: "--cut", weight: "400" });
/** Handwriting. */
export const pen = localFont({ src: "./fonts/cedarville.woff2", variable: "--pen", preload: false });

/** Printed on the leaves of Publishing and the Global South Index. */
const literata = localFont({ src: "./fonts/literata.woff2", variable: "--f-publishing", weight: "800", preload: false });
const anek = localFont({ src: "./fonts/anek-latin.woff2", variable: "--f-gsi", weight: "400 800", declarations: [{ prop: "font-stretch", value: "75% 100%" }], preload: false });
export const brands = [literata, anek].map((f) => f.variable).join(" ");
