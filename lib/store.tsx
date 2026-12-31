"use client";
import { createContext, useContext, useSyncExternalStore } from "react";
import { today } from "./format";
import type { Data } from "./types";

// The server reads the database and hands the result to the pages through this context.
// Public pages get no applications: their trips already count every held slot as taken.
// The staff page nests a second provider that holds the full data.

type Store = { data: Data; live: boolean; day: string };
const Context = createContext<Store | null>(null);

export function StoreProvider({ children, ...value }: Store & { children: React.ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

function useStore(): Store {
  const store = useContext(Context);
  if (!store) throw new Error("StoreProvider is missing");
  return store;
}

export const useData = () => useStore().data;
/** False until a database is connected. Applications are refused rather than lost. */
export const useLive = () => useStore().live;

const noop = () => () => {};
/** Today in the Maldives. Starts as the day the page was rendered, then switches to the real day. */
export function useToday() {
  const { day } = useStore();
  return useSyncExternalStore(noop, today, () => day);
}
