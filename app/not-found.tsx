import Link from "next/link";
import Figure from "./_components/figure";
import Site from "./_components/site";

export default function NotFound() {
  return (
    <Site>
      <section className="nf">
        <h1>This leaf fell off.</h1>
        <p>There is no page at this address.</p>
        <p className="ph-actions"><Link href="/" className="ph-button">Go home</Link><Link href="/subsidiaries" className="ph-link">See what we make</Link></p>
        <Figure id="question" />
      </section>
    </Site>
  );
}
