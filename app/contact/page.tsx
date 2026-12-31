import type { Metadata } from "next";
import Image from "next/image";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

const Line = ({ d }: { d: string }) => <svg className={d === TIKTOK ? "ico solid" : "ico"} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

const PHONE = "M6.500 3.500 9 3l2 4.500-2 1.700a12 12 0 0 0 5.800 5.800l1.700-2 4.500 2-.5 2.500a3 3 0 0 1-3 2.500A14.500 14.500 0 0 1 4 6.500a3 3 0 0 1 2.500-3z";
const MAIL = "M4.500 5.500h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM4 6.500l8 6.500 8-6.500";
const ARROW = "M3 12h18M15 6l6 6-6 6";
const INSTAGRAM = "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17.200 6.800h.01";
const TIKTOK = "M16.600 5.820A4.280 4.280 0 0 1 15.540 3h-3.090v12.400a2.590 2.590 0 1 1-2.590-2.590c.27 0 .53.04.77.12V9.770a5.750 5.750 0 1 0 4.910 5.690V9.010a7.350 7.350 0 0 0 4.300 1.380V7.300a4.280 4.280 0 0 1-3.240-1.480z";
const GLOBE = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18M4.500 7.500h15M4.500 16.500h15";

const REACH = [
  { label: "Phone", text: SITE.phone, href: SITE.phoneHref, icon: PHONE },
  { label: "Email", text: SITE.email, href: `mailto:${SITE.email}`, icon: MAIL },
];
const FOLLOW = [
  { label: "Instagram", text: "alfajrumrah.mv", href: SITE.instagram, icon: INSTAGRAM },
  { label: "TikTok", text: "alfajrumrah.mv", href: SITE.tiktok, icon: TIKTOK },
  { label: "Website", text: "alfajr.mv", href: SITE.website, icon: GLOBE },
];

// A carved stone arch and marble column, drawn to frame the photo.
function Arch() {
  return (
    <svg className="contact-arch" viewBox="0 0 230 818" aria-hidden="true">
      <defs>
        <pattern id="lattice" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#8b6a48" />
          <g fill="none" strokeLinejoin="round">
            <path stroke="#6d5035" strokeWidth="7" d="M22 5l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM0 0l17 17M44 0L27 17M0 44l17-17M44 44L27 27M22-5V5M22 39v10M-5 22H5M39 22h10" />
            <path stroke="#dcc3a0" strokeWidth="4.500" d="M22 5l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM0 0l17 17M44 0L27 17M0 44l17-17M44 44L27 27M22-5V5M22 39v10M-5 22H5M39 22h10" />
          </g>
        </pattern>
        <linearGradient id="stone"><stop offset="0" stopColor="#f3e6d3" /><stop offset="1" stopColor="#d9c0a0" /></linearGradient>
        <linearGradient id="marble"><stop offset="0" stopColor="#d8cdc0" /><stop offset=".3" stopColor="#fbf7f1" /><stop offset=".65" stopColor="#efe7dc" /><stop offset="1" stopColor="#c9bbaa" /></linearGradient>
        <linearGradient id="gilt"><stop offset="0" stopColor="#9a6a22" /><stop offset=".35" stopColor="#f0cd84" /><stop offset=".65" stopColor="#cf9a45" /><stop offset="1" stopColor="#875a1b" /></linearGradient>
      </defs>
      <path fill="url(#stone)" d="M0 0C104 58 172 150 172 262c0 22-3 38-8 52h66V0z" />
      <path fill="url(#lattice)" stroke="#b8946a" strokeWidth="2" d="M78 0c70 56 122 140 122 246 0 20-1 36-4 52h34V0z" />
      <path fill="none" stroke="#c9a87e" strokeWidth="1.500" d="M34 0c88 58 150 146 150 256 0 18-2 32-5 46" />
      <path fill="url(#stone)" d="M156 314h74v16h-68zM164 330h66v62h-54c0-26-4-46-12-62z" />
      <path fill="url(#gilt)" d="M164 392h66v10h-66zM166 402h64l0 66h-50c-2-28-6-48-14-66zM176 468h54v12h-54z" />
      <path fill="none" stroke="#84571a" strokeOpacity=".6" strokeWidth="2" d="M172 408c10 4 16 14 16 28 0-14 6-24 16-28 10 4 16 14 16 28 0-12 4-20 10-25M178 440c8 2 12 10 12 22 0-12 6-20 14-22 8 2 14 10 14 22 0-10 4-18 12-21" />
      <path fill="url(#marble)" d="M180 480h50v338h-50z" />
      <path fill="url(#gilt)" d="M177 742h53v7h-53zM177 762h53v7h-53z" />
    </svg>
  );
}

export default function Contact() {
  return (
    <div className="contact">
      <section className="contact-intro">
        <Image src="/images/contact-kaaba-warm.webp" alt="Pilgrims around the Kaaba in daylight, with the minarets and the Makkah clock tower behind" width={1000} height={1049} sizes="(max-width: 1080px) 400px, 480px" priority />
        <Arch />
        <div className="contact-words">
          <p className="contact-label">Contact us</p>
          <h1>Let’s plan your journey.</h1>
          <p className="lead">Ask about a trip, your documents or anything else before you travel.</p>
        </div>
      </section>
      <section className="contact-ways" aria-label="Ways to reach us">
        {REACH.map((r) => (
          <a className="contact-card" href={r.href} key={r.label}>
            <span className="contact-disc"><Line d={r.icon} /></span>
            <span className="contact-text"><span>{r.label}</span><b>{r.text}</b></span>
            <Line d={ARROW} />
          </a>
        ))}
        <ul className="contact-social">
          {FOLLOW.map((f) => (
            <li key={f.label}><a href={f.href}><Line d={f.icon} /><span className="contact-text"><span>{f.label}</span><b>{f.text}</b></span></a></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
