"use client";
import { useSyncExternalStore } from "react";
import { today } from "./format";
import { SEED } from "./seed";
import type { Data } from "./types";

// PROTOTYPE STORAGE: data lives in this browser only (localStorage), so nothing a
// visitor types leaves their device. For the live site, replace load/save here with
// calls to a server and database. The booking rules in lib/booking.ts stay the same.

const KEY = "alfajr.prototype.v3";
let cache: Data | null = null;
const listeners = new Set<() => void>();

function load(): Data {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Data) : null;
    cache = parsed?.packages && parsed.trips && parsed.applications && parsed.testimonies ? parsed : SEED;
  } catch {
    cache = SEED;
  }
  return cache;
}

export const getData = load;

/** Returns false when the browser refuses to store data, for example in some private windows. */
export function saveData(next: Data): boolean {
  cache = next;
  let stored = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    stored = false;
  }
  listeners.forEach((l) => l());
  return stored;
}

export function resetData() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  cache = SEED;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      listener();
    }
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useData = () => useSyncExternalStore(subscribe, load, () => SEED);
const noop = () => () => {};

/** Today in the Maldives. Starts as the build day, then switches to the real day in the browser. */
export const useToday = () => useSyncExternalStore(noop, today, () => process.env.BUILD_DAY!);
/** False during server rendering and the first paint, true once browser data is in use. */
export const useReady = () => useSyncExternalStore(noop, () => true, () => false);
