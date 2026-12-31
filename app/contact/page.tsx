import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Contact us</h1>
        <p className="lead">Ask about a trip, your documents or anything else before you travel.</p>
      </div></div>
      <div className="wrap band">
        <ul className="contact">
          <li><span>Phone</span><a href={SITE.phoneHref}>{SITE.phone}</a></li>
          <li><span>Email</span><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
          <li><span>Instagram</span><a href={SITE.instagram}>alfajrumrah.mv</a></li>
          <li><span>TikTok</span><a href={SITE.tiktok}>alfajrumrah.mv</a></li>
          <li><span>Website</span><a href={SITE.website}>alfajr.mv</a></li>
        </ul>
      </div>
    </>
  );
}
