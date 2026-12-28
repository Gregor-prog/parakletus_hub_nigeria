import Link from "next/link";
import Mark from "./mark";

const MAKE = [
  ["ParaLearn", "https://pln.ng"], ["SabiNote", "https://sabinote.pln.ng"],
  ["Parakletus Publishing", "https://www.parakletuspublishing.com.ng"],
  ["IJSDS Journal", "https://ijsds.org"], ["GSI Buildathon", "https://gsi.parakletushub.com"],
];
const SOCIAL = [
  ["Telegram", "https://t.me/parakletus_ng"], ["Facebook", "https://www.facebook.com/dparakletus"],
  ["Twitter", "https://www.twitter.com/parakletus_ng"], ["Instagram", "https://www.instagram.com/parakletus_ng"],
];
const out = { target: "_blank", rel: "noopener noreferrer" };

export default function SiteFooter() {
  return (
    <footer className="ph-foot">
      <address>
        <a href="https://wa.me/2348148876125" {...out}>WhatsApp 0814 887 6125</a>
        <a href="mailto:parakletus70@gmail.com">parakletus70@gmail.com</a>
        <span>Port Harcourt, Nigeria</span>
      </address>
      <nav aria-label="Footer">
        <ul>{MAKE.map(([label, href]) => <li key={href}><a href={href} {...out}>{label}</a></li>)}</ul>
        <ul>
          <li><Link href="/subsidiaries">Everything we make</Link></li>
          <li><Link href="/about">About us</Link></li>
          <li><Link href="/about#team">The team</Link></li>
          <li><Link href="/#contact">Work with us</Link></li>
        </ul>
        <ul>{SOCIAL.map(([label, href]) => <li key={href}><a href={href} {...out}>{label}</a></li>)}</ul>
      </nav>
      <p><Mark /> © {new Date().getFullYear()} Parakletus Hub Nigeria. CAC business number 1909664.</p>
    </footer>
  );
}
