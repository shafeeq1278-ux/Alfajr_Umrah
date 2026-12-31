"use client";
import { useState, type FormEvent } from "react";
import { getData, saveData, useData } from "@/lib/store";
import type { DetailKind, Package } from "@/lib/types";
import { DETAILS } from "./icons";

const blank = (): Package => ({
  id: "", name: "", summary: "", excluded: [],
  details: Object.fromEntries(DETAILS.map((d) => [d.kind, ""])) as Record<DetailKind, string>,
});

export function PackageEditor() {
  const { packages } = useData();
  const [editing, setEditing] = useState<Package | null>(null);
  if (editing) return <Form key={editing.id} pack={editing} onClose={() => setEditing(null)} />;
  return (
    <>
      <button className="btn" onClick={() => setEditing(blank())}>Add a package</button>
      {packages.map((p) => (
        <div className="record bandhead" style={{ marginBottom: 0 }} key={p.id}>
          <div><h3>{p.name}</h3><p className="small">{p.summary}</p></div>
          <button className="btn sm line" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}>Edit</button>
        </div>
      ))}
    </>
  );
}

function Form({ pack, onClose }: { pack: Package; onClose: () => void }) {
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    const next: Package = {
      id: pack.id || `package-${crypto.randomUUID().slice(0, 8)}`,
      name: get("name"),
      summary: get("summary"),
      details: Object.fromEntries(DETAILS.map((d) => [d.kind, get(d.kind)])) as Record<DetailKind, string>,
      excluded: [...new Set(get("excluded").split("\n").map((x) => x.trim()).filter(Boolean))],
    };
    const d = getData();
    saveData({ ...d, packages: pack.id ? d.packages.map((p) => (p.id === pack.id ? next : p)) : [...d.packages, next] });
    onClose();
  }
  return (
    <form className="edit" onSubmit={save}>
      <h2>{pack.id ? `Edit ${pack.name}` : "Add a package"}</h2>
      <div className="two" style={{ gap: 18 }}>
        <div className="field"><label htmlFor="p-name">Package name</label><input id="p-name" name="name" defaultValue={pack.name} maxLength={80} required /></div>
        <div className="field"><label htmlFor="p-sum">Short description</label><input id="p-sum" name="summary" defaultValue={pack.summary} maxLength={200} /></div>
        {DETAILS.map((d) => (
          <div className="field" key={d.kind}><label htmlFor={`p-${d.kind}`}>{d.label}</label><input id={`p-${d.kind}`} name={d.kind} defaultValue={pack.details[d.kind]} maxLength={200} /></div>
        ))}
      </div>
      <p className="small">Leave a detail empty to hide it. The price comes from the package&apos;s trips.</p>
      <div className="field"><label htmlFor="p-exc">Not included, one per line</label><textarea id="p-exc" name="excluded" rows={4} defaultValue={pack.excluded.join("\n")} /></div>
      <div className="row"><button className="btn">Save package</button><button type="button" className="btn line" onClick={onClose}>Cancel</button></div>
    </form>
  );
}
