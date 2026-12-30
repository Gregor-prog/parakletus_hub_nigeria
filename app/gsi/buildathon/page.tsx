import type { Metadata } from "next";
import "../gsi.css";
import { BuildathonFonts } from "./fonts";
import Buildathon from "./buildathon";

export const metadata: Metadata = {
  title: "GSI Buildathon, Port Harcourt, August 2026",
  description: "The Buildathon that chose the founding team of the Global South Index.",
  alternates: { canonical: "/buildathon" },
};

export default function BuildathonPage() {
  return (
    <>
      <BuildathonFonts />
      <Buildathon />
    </>
  );
}
