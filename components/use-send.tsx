"use client";
import { useState, useTransition } from "react";

/** Runs a server action and keeps its error, including a lost connection, for the page to show. */
export function useSend() {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  function send<T extends { ok: true }>(action: () => Promise<T | { ok: false; error: string }>, done?: (result: T) => void) {
    setError("");
    start(async () => {
      try {
        const result = await action();
        start(() => { if (result.ok) done?.(result); else setError(result.error); });
      } catch {
        start(() => setError("We could not reach the server. Check your connection and try again."));
      }
    });
  }
  return { send, pending, error, setError };
}

/** A delete button that asks once before it acts. */
export function DeleteButton({ label, question, action }: { label: string; question: string; action: () => Promise<{ ok: true } | { ok: false; error: string }> }) {
  const [asking, setAsking] = useState(false);
  const { send, pending, error } = useSend();
  return (
    <div className="stack">
      {asking ? (
        <div className="row">
          <span>{question}</span>
          <button type="button" className="btn sm" disabled={pending} onClick={() => send(action, () => setAsking(false))}>{pending ? "Deleting" : "Yes, delete"}</button>
          <button type="button" className="btn sm line" onClick={() => setAsking(false)}>Keep</button>
        </div>
      ) : <button type="button" className="btn sm line" onClick={() => setAsking(true)} aria-label={label}>Delete</button>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
