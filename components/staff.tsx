"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { addTestimony, changeNote, changeStage, deleteApplication, deleteTestimony, sendTestAlert, signOut } from "@/app/staff/actions";
import type { AlertStatus } from "@/lib/alert";
import { isBookable, JOURNEY, seatsLeft, seatsNeeded, STAGE_LABEL } from "@/lib/booking";
import { shortDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import { useData, useToday } from "@/lib/store";
import type { Application, Stage, Trip } from "@/lib/types";
import { PackageEditor } from "./package-editor";
import { TripEditor } from "./trip-editor";
import { DeleteButton, useSend } from "./use-send";

const STAGES: Stage[] = [...JOURNEY.map((s) => s.stage), "waitlist", "cancelled"];
type Tab = "Applications" | "Trips" | "Packages" | "Testimonies";

function Alerts({ status }: { status: AlertStatus }) {
  const { send, pending, error } = useSend();
  const [sent, setSent] = useState(false);
  if (status === "off") return <p className="small">Email alerts are off, so please check this page for new applications.</p>;
  return (
    <div className="stack">
      {status === "failing" && !error && <p className="error">The last email alert was not sent. Please check this page for new applications.</p>}
      <div className="row">
        <span className="small">New applications are emailed to {SITE.email}.</span>
        <button className="btn sm line" disabled={pending} onClick={() => { setSent(false); send(sendTestAlert, () => setSent(true)); }}>{pending ? "Sending" : "Send a test email"}</button>
      </div>
      {sent && <p className="ok" role="status">Sent. Look in the inbox, and in Spam if it is not there.</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

export function Staff({ alerts }: { alerts: AlertStatus }) {
  const [tab, setTab] = useState<Tab>("Applications");
  const data = useData();
  const router = useRouter();
  const { send, pending, error } = useSend();
  const samples = data.trips.filter((t) => t.sample).length + data.packages.filter((p) => p.sample).length;
  // Show new applications when staff come back to this tab.
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible") router.refresh(); };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Staff</h1>
        <p className="lead">Manage applications, trips, packages and testimonies. Changes appear on the website straight away.</p>
      </div></div>
      <div className="wrap band">
        {samples > 0 && <p className="error" style={{ marginBottom: 28, maxWidth: "none" }}>The website still shows {samples} sample trips and packages, and customers can apply for the sample trips. Edit or delete them before you share the site.</p>}
        <div className="tabs">
          {(["Applications", "Trips", "Packages", "Testimonies"] as Tab[]).map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {tab === "Applications" && <Applications />}
        {tab === "Trips" && <Trips />}
        {tab === "Packages" && <PackageEditor />}
        {tab === "Testimonies" && <TestimonyEditor />}
        <div style={{ marginTop: 56, marginBottom: 20 }}><Alerts status={alerts} /></div>
        <div className="row">
          <button className="btn sm line" onClick={() => router.refresh()}>Check for new applications</button>
          <button className="btn sm line" disabled={pending} onClick={() => send(signOut, () => router.refresh())}>Sign out</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </>
  );
}

function Applications() {
  const data = useData();
  const [tripId, setTripId] = useState("");
  const list = data.applications.filter((a) => !tripId || a.tripId === tripId);
  return (
    <>
      <div className="field" style={{ maxWidth: 420, marginBottom: 24 }}>
        <label htmlFor="filter">Show applications for</label>
        <select id="filter" value={tripId} onChange={(e) => setTripId(e.target.value)}>
          <option value="">All trips</option>
          {data.trips.map((t) => <option key={t.id} value={t.id}>{t.name}, {shortDate(t.start)}</option>)}
        </select>
      </div>
      {!list.length && <p className="lead">No applications yet. New ones from the website will appear here.</p>}
      {list.map((a) => <Record key={a.ref} a={a} trip={data.trips.find((t) => t.id === a.tripId)} />)}
    </>
  );
}

function Record({ a, trip }: { a: Application; trip?: Trip }) {
  const { send, pending, error } = useSend();
  const [note, setNote] = useState(a.note);
  return (
    <article className="record">
      <div className="grid">
        <div>
          <h3>{a.name}</h3>
          <p className="small">{a.ref}, applied {shortDate(a.createdAt.slice(0, 10))}</p>
          <p>{trip?.name}, {seatsNeeded(a)} {seatsNeeded(a) === 1 ? "slot" : "slots"}</p>
          <p className="small">{a.travellers.map((t) => (t.age === "adult" ? t.name : `${t.name} (${t.age})`)).join(", ")}</p>
        </div>
        <div className="small">
          <a href={`tel:${a.phone.replace(/[^\d+]/g, "")}`}>{a.phone}</a><br />
          {a.email && <><a href={`mailto:${a.email}`}>{a.email}</a><br /></>}
          {a.island}<br />{a.room}{a.needs && <><br />Needs: {a.needs}</>}
        </div>
        <div className="stack">
          <div className="field"><label htmlFor={`s-${a.ref}`}>Status</label>
            <select id={`s-${a.ref}`} value={a.stage} disabled={pending} onChange={(e) => { const stage = e.target.value; send(() => changeStage(a.ref, stage)); }}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
            </select></div>
          <div className="field"><label htmlFor={`m-${a.ref}`}>Message shown to the customer</label>
            <textarea id={`m-${a.ref}`} rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} /></div>
          {note.trim() !== a.note && <button className="btn sm" disabled={pending} onClick={() => send(() => changeNote(a.ref, note))}>Save message</button>}
          {a.stage === "cancelled" && <DeleteButton label={`Delete application ${a.ref}`} question="Delete this application for good?" action={() => deleteApplication(a.ref)} />}
        </div>
      </div>
      {error && <p className="error" role="alert" style={{ marginTop: 14 }}>{error}</p>}
    </article>
  );
}

function Trips() {
  const data = useData();
  const day = useToday();
  const [editing, setEditing] = useState<string | null>(null);
  if (editing !== null) return <TripEditor key={editing} trip={data.trips.find((t) => t.id === editing)} onClose={() => setEditing(null)} />;
  return (
    <>
      <button className="btn" onClick={() => setEditing("")} style={{ marginBottom: 24 }}>Add a trip</button>
      <ul className="departures">
        {[...data.trips].sort((a, b) => b.start.localeCompare(a.start)).map((t) => (
          <li key={t.id}>
            <div>{shortDate(t.start)}</div>
            <div><h3>{t.name}</h3><p className="small">{t.sample ? "Sample. " : ""}{t.state === "completed" ? "Completed" : isBookable(t, day) ? "Taking applications" : "Closed"}</p></div>
            <div className="price"><b>{t.seats - seatsLeft(data, t)} of {t.seats}</b><span className="small">slots taken</span></div>
            <button className="btn sm line" onClick={() => setEditing(t.id)} aria-label={`Edit ${t.name}`}>Edit</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function TestimonyEditor() {
  const { testimonies } = useData();
  const { send, pending, error } = useSend();
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const value = Object.fromEntries(new FormData(el));
    send(() => addTestimony(value), () => el.reset());
  }
  return (
    <div className="split" style={{ alignItems: "start" }}>
      <form onSubmit={add} className="edit">
        <div className="field"><label htmlFor="t-name">Pilgrim&apos;s name</label><input id="t-name" name="name" maxLength={80} required /></div>
        <div className="field"><label htmlFor="t-trip">Trip</label><input id="t-trip" name="trip" maxLength={80} required /></div>
        <div className="field"><label htmlFor="t-words">Their words</label><textarea id="t-words" name="words" rows={5} maxLength={500} required /></div>
        <label className="check"><input type="checkbox" required /> <span>This pilgrim gave permission to publish their words.</span></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={pending}>{pending ? "Saving" : "Add testimony"}</button>
      </form>
      <div>
        <p className="small" style={{ marginBottom: 12 }}>The samples disappear from the home page once you add a real testimony.</p>
        {testimonies.map((t) => (
          <div className="record" key={t.id}>
            <p>{t.words}</p>
            <p className="small">{t.name}, {t.trip}{t.sample ? " (sample)" : ""}</p>
            <div style={{ marginTop: 10 }}><DeleteButton label={`Delete testimony from ${t.name}`} question="Delete these words for good?" action={() => deleteTestimony(t.id)} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
