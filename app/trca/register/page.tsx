import type { Metadata } from "next";
import { Foot, HomeLink, Join, Top } from "../../_landing/shell";

export const metadata: Metadata = {
  title: "Register with The Research Collective Africa",
  alternates: { canonical: "/register" },
};

export default function RegisterPage() {
  return (
    <div className="ld tx">
      <Top brand="trca" logo="The Research Collective Africa" />
      <main>
        <Join brand="trca" id="register" title="Register your interest" solo>
          <p>Free monthly webinars, paid training and mentorship for researchers across Africa. Pick what you&rsquo;d like to hear about.</p>
          <p>
            <HomeLink className="ld-link">Read about TRCA first</HomeLink>
          </p>
        </Join>
      </main>
      <Foot brand="trca" />
    </div>
  );
}
