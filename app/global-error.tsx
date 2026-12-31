"use client";
import "./globals.css";
import ErrorPage from "./error";

// Used when the layout itself cannot load, for example while the database is unreachable.
export default function GlobalError({ reset }: { reset: () => void }) {
  return <html lang="en"><body><main><ErrorPage reset={reset} /></main></body></html>;
}
