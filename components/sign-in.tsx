"use client";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { signIn } from "@/app/staff/actions";
import { useSend } from "./use-send";

export function SignIn({ missing }: { missing: string[] }) {
  const { send, pending, error } = useSend();
  const router = useRouter();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    send(() => signIn(password), () => router.refresh());
  }
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Staff</h1>
        <p className="lead">This page is for Al Fajr staff only.</p>
      </div></div>
      <div className="wrap band">
        {missing.length ? (
          <div className="stack">
            <h2>Setup is not finished</h2>
            <ul className="ticks no">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
            <p>Then redeploy the project, and reload this page.</p>
          </div>
        ) : (
          <form onSubmit={submit} style={{ maxWidth: 420 }}>
            <div className="field"><label htmlFor="password">Staff password</label><input id="password" name="password" type="password" autoComplete="current-password" maxLength={200} required /></div>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>
          </form>
        )}
      </div>
    </>
  );
}
