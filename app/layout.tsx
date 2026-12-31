import type { Metadata } from "next";
import { Amiri, Hanken_Grotesk, Marcellus } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--body" });
const arabic = Amiri({ weight: "400", subsets: ["arabic"], variable: "--arabic" });

export const metadata: Metadata = {
  title: { default: "Al Fajr Umrah", template: "%s | Al Fajr Umrah" },
  description: "Umrah trips from the Maldives: departures, guidance, duas and online applications.",
  robots: { index: false, follow: false }, // Prototype: keep out of search engines. Remove at launch.
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${arabic.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <div className="proto">
          <p className="wrap">Prototype with sample trips and prices. Applications are saved only on this device and do not reach our office.</p>
        </div>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
