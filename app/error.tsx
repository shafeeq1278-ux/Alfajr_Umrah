"use client";
import { SITE } from "@/lib/site";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap band stack" role="alert">
      <h1>This page could not load</h1>
      <p className="lead">Please try again in a moment, or call our office on <a href={SITE.phoneHref}>{SITE.phone}</a>.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
