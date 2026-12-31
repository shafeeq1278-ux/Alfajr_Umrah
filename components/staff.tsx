"use client";
import { useState, type FormEvent } from "react";
import { isBookable, JOURNEY, seatsLeft, seatsNeeded, setStage, STAGE_LABEL } from "@/lib/booking";
import { shortDate } from "@/lib/format";
import { getData, resetData, saveData, useData, useToday } from "@/lib/store";
import type { Application, Stage, Trip } from "@/lib/types";
import { PackageEditor } from "./package-editor";
import { TripEditor } from "./trip-editor";

const STAGES: Stage[] = [...JOURNEY.map((s) => s.stage), "waitlist", "cancelled"];
type Tab = "Applications" | "Trips" | "Packages" | "Testimonies";

export function Staff() {
  const [tab, setTab] = useState<Tab>("Applications");
  const [resetting, setResetting] = useState(false);
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Staff</h1>
        <p className="lead">Manage applications, trips, packages and testimonies. In this prototype the page is open and changes stay in this browser. The live site will need a staff login.</p>
      </div></div>
      <div className="wrap band">
        <div className="tabs">
          {(["Applications", "Trips", "Packages", "Testimonies"] as Tab[]).map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {tab === "Applications" && <Applications />}
        {tab === "Trips" && <Trips />}
        {tab === "Packages" && <PackageEditor />}
        {tab === "Testimonies" && <TestimonyEditor />}
        <div className="row" style={{ marginTop: 56 }}>
          {resetting ? (
            <>
              <span>Remove every change made in this browser?</span>
              <button className="btn sm" onClick={() => { resetData(); setResetting(false); }}>Yes, reset</button>
              <button className="btn sm line" onClick={() => setResetting(false)}>Keep my changes</button>
            </>
          ) : <button className="btn sm line" onClick={() => setResetting(true)}>Reset sample data</button>}
        </div>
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
      {!list.length && <p className="lead">No applications yet. Send one from the Apply page to see it here.</p>}
      {list.map((a) => <Record key={a.ref} a={a} trip={data.trips.find((t) => t.id === a.tripId)} />)}
    </>
  );
}

function Record({ a, trip }: { a: Application; trip?: Trip }) {
  const [error, setError] = useState("");
  const [note, setNote] = useState(a.note);
  const change = (stage: Stage) => {
    const result = setStage(getData(), a.ref, stage);
    if (!result.ok) return setError(result.error);
    setError("");
    saveData(result.data);
  };
  const saveNote = () => {
    const d = getData();
    saveData({ ...d, applications: d.applications.map((x) => (x.ref === a.ref ? { ...x, note: note.trim() } : x)) });
  };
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
            <select id={`s-${a.ref}`} value={a.stage} onChange={(e) => change(e.target.value as Stage)}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
            </select></div>
          <div className="field"><label htmlFor={`m-${a.ref}`}>Message shown to the customer</label>
            <textarea id={`m-${a.ref}`} rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} /></div>
          {note.trim() !== a.note && <button className="btn sm" onClick={saveNote}>Save message</button>}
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
            <div><h3>{t.name}</h3><p className="small">{t.state === "completed" ? "Completed" : isBookable(t, day) ? "Taking applications" : "Closed"}</p></div>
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
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    if (!get("name") || !get("trip") || !get("words")) return;
    const d = getData();
    saveData({ ...d, testimonies: [{ id: crypto.randomUUID(), name: get("name"), trip: get("trip"), words: get("words") }, ...d.testimonies] });
    e.currentTarget.reset();
  }
  const remove = (id: string) => {
    const d = getData();
    saveData({ ...d, testimonies: d.testimonies.filter((t) => t.id !== id) });
  };
  return (
    <div className="split" style={{ alignItems: "start" }}>
      <form onSubmit={add} className="edit">
        <div className="field"><label htmlFor="t-name">Pilgrim&apos;s name</label><input id="t-name" name="name" maxLength={80} required /></div>
        <div className="field"><label htmlFor="t-trip">Trip</label><input id="t-trip" name="trip" maxLength={80} required /></div>
        <div className="field"><label htmlFor="t-words">Their words</label><textarea id="t-words" name="words" rows={5} maxLength={500} required /></div>
        <label className="check"><input type="checkbox" required /> <span>This pilgrim gave permission to publish their words.</span></label>
        <button className="btn">Add testimony</button>
      </form>
      <div>
        <p className="small" style={{ marginBottom: 12 }}>The samples disappear from the home page once you add a real testimony.</p>
        {testimonies.map((t) => (
          <div className="record" key={t.id}>
            <p>{t.words}</p>
            <p className="small">{t.name}, {t.trip}{t.sample ? " (sample)" : ""}</p>
            <button className="btn sm line" style={{ marginTop: 10 }} onClick={() => remove(t.id)} aria-label={`Remove testimony from ${t.name}`}>Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}
