import Image from "next/image";
import Link from "next/link";
import { NAV, SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="dark">
      <div className="wrap">
        <div className="cols">
          <div className="mark">
            <Image src="/images/logo.png" alt="" width={640} height={753} sizes="64px" />
            <div>
              <p className="name"><Link href="/">{SITE.name}</Link></p>
              <p className="small">From the Maldives to Makkah and Madinah</p>
            </div>
          </div>
          <nav aria-label="Footer">
            <ul>
              {[...NAV.filter((n) => n.href !== "/"), { href: "/apply", label: "Apply" }, { href: "/track", label: "Track an application" }].map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </nav>
          <ul className="reach">
            <li><a href={SITE.phoneHref}>{SITE.phone}</a></li>
            <li><a href={SITE.instagram}>Instagram</a></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><a href={SITE.tiktok}>TikTok</a></li>
          </ul>
        </div>
        <div className="credits">
          {SITE.licence && <p className="small">Ministry of Islamic Affairs licence {SITE.licence}</p>}
          <Link className="small" href="/staff">Staff</Link>
        </div>
      </div>
    </footer>
  );
}
