import type { Metadata } from "next";
import { DUAS } from "@/lib/duas";

export const metadata: Metadata = { title: "Duas" };
const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-");

export default function Duas() {
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Duas for your Umrah</h1>
        <p className="lead">In the order you will need them. You may also ask Allah for anything, in any language.</p>
        <nav className="chips" aria-label="Moments" style={{ marginTop: 26 }}>
          {DUAS.map((g) => <a key={g.moment} href={`#${slug(g.moment)}`}>{g.moment}</a>)}
        </nav>
      </div></div>
      <div className="wrap band" style={{ maxWidth: 920 }}>
        {DUAS.map((g) => (
          <section key={g.moment} id={slug(g.moment)} className="section">
            <h2>{g.moment}</h2>
            {g.duas.map((d) => (
              <article key={d.title} className="dua">
                <h3>{d.title}</h3>
                <p className="small">{d.when}</p>
                <p className="ar" lang="ar">{d.arabic}</p>
                <p className="reading">{d.reading}</p>
                <p>{d.meaning}</p>
                <p className="small" style={{ marginTop: 10 }}>{d.source}</p>
              </article>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
