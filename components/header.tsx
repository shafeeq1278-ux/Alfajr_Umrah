"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV, SITE } from "@/lib/site";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const current = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <header className="top dark" onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className="wrap">
        <Link href="/" className="brand" onClick={close}>
          <Image src="/images/logo.png" alt="" width={640} height={753} sizes="50px" priority />
          {SITE.name}
        </Link>
        <button className="btn line sm burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav id="menu" className={open ? "menu open" : "menu"} aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={current(n.href) ? "page" : undefined} onClick={close}>
              {n.label}
            </Link>
          ))}
          <Link href="/apply" className="btn sm" onClick={close}>Apply</Link>
        </nav>
      </div>
    </header>
  );
}
