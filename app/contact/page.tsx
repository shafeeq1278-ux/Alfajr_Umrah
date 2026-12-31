import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return (
    <div className="wrap contact">
      <div className="stack">
        <h1>Contact us</h1>
        <p className="lead">Ask about a trip, your documents or anything else before you travel.</p>
      </div>
      <div>
        <dl className="contact-list">
          <div><dt>Phone</dt><dd><a href={SITE.phoneHref}>{SITE.phone}</a></dd></div>
          <div><dt>Email</dt><dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd></div>
        </dl>
        <dl className="contact-list contact-social">
          <div><dt>Instagram</dt><dd><a href={SITE.instagram}>alfajrumrah.mv</a></dd></div>
          <div><dt>TikTok</dt><dd><a href={SITE.tiktok}>alfajrumrah.mv</a></dd></div>
          <div><dt>Website</dt><dd><a href={SITE.website}>alfajr.mv</a></dd></div>
        </dl>
      </div>
    </div>
  );
}
