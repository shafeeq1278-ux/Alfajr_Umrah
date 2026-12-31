import Image from "next/image";
import Link from "next/link";
import { NAV, SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="dark stars">
      <div className="wrap band">
        <div className="cols">
          <div className="stack">
            <Image src="/images/logo.png" alt="Al Fajr" width={640} height={753} sizes="120px" style={{ width: 120 }} />
            <p className="small">Umrah trips from the Maldives to Makkah and Madinah.</p>
          </div>
          <nav aria-label="Footer">
            <ul>
              {NAV.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}
              <li><Link href="/apply">Apply</Link></li>
              <li><Link href="/track">Track an application</Link></li>
            </ul>
          </nav>
          <ul>
            <li><a href={SITE.phoneHref}>{SITE.phone}</a></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><a href={SITE.instagram}>Instagram</a></li>
            <li><a href={SITE.tiktok}>TikTok</a></li>
          </ul>
        </div>
        <hr />
        <p className="small">
          {SITE.licence ? `Ministry of Islamic Affairs licence ${SITE.licence}. ` : ""}
          Photos: <a href="https://commons.wikimedia.org/wiki/File:Tawaf_of_the_Kaaba.jpg">Tawaf of the Kaaba</a> by omar_chatriwala, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>;{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Green_dome,_Masjid_e_Nabawi,_Medina,_KSA.jpg">Green dome, Masjid e Nabawi</a> by Syed Wali Peeran, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Both cropped.{" "}
          <Link href="/staff">Staff</Link>
        </p>
      </div>
    </footer>
  );
}
