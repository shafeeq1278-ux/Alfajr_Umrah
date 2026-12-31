import type { Metadata } from "next";
import { Amiri, Hanken_Grotesk, Marcellus } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { hasDatabase } from "@/lib/db";
import { today } from "@/lib/format";
import { readPublic } from "@/lib/repo";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

// Pages are rebuilt after every application or staff change, and at least every five minutes.
export const revalidate = 300;

const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--body" });
const arabic = Amiri({ weight: "400", subsets: ["arabic"], variable: "--arabic" });

export const metadata: Metadata = {
  title: { default: "Al Fajr Umrah", template: "%s | Al Fajr Umrah" },
  description: "Umrah trips from the Maldives: departures, guidance, duas and online applications.",
  robots: { index: false, follow: false }, // Keep out of search engines while the content is sample. Remove at launch.
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${arabic.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <StoreProvider data={await readPublic()} live={hasDatabase()} day={today()}>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
