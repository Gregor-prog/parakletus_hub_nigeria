import Link from "next/link";
import Site from "./_components/site";

export default function NotFound() {
  return (
    <Site>
      <section className="nf">
        <h1>This leaf fell off.</h1>
        <p>There is no page at this address.</p>
        <p className="ph-actions"><Link href="/" className="ph-button">Go home</Link><Link href="/subsidiaries" className="ph-link">See what we make</Link></p>
        <svg viewBox="0 -70 250 140" aria-hidden="true"><path d="M0 -14 C65 -79 185 -79 250 0 C185 79 65 79 0 14 L34 0Z" /></svg>
      </section>
    </Site>
  );
}
