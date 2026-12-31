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
        {/* Both licences require this credit while the photos are in use. */}
        <p className="small" style={{ marginTop: 40, fontSize: ".82rem" }}>
          Photos: <a href="https://commons.wikimedia.org/wiki/File:Tawaf_of_the_Kaaba.jpg">Tawaf of the Kaaba</a> by omar_chatriwala, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>;{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Green_dome,_Masjid_e_Nabawi,_Medina,_KSA.jpg">Green dome, Masjid e Nabawi</a> by Syed Wali Peeran, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Both cropped.
        </p>
      </div>
    </>
  );
}
