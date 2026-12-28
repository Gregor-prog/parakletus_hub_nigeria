import localFont from "next/font/local";

// Kept in the repo, so a build never depends on Google's font server answering.
export const hub = localFont({ src: "../dataroom/fonts/bricolage-latin.woff2", variable: "--hub", weight: "400 800", declarations: [{ prop: "font-stretch", value: "75% 100%" }] });
/** Yoruba letters with their marks, for the name Ayọ̀lọ̀. */
export const yoruba = localFont({ src: "../dataroom/fonts/yoruba.woff2", variable: "--yoruba", weight: "400 800", preload: false });
/** What the pen writes. */
export const pen = localFont({ src: "./fonts/cedarville.woff2", variable: "--pen" });
