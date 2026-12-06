"use client";
import { create } from "zustand";

export type Tab = "treinar" | "historico" | "ficha";
export type Route = { n: "treino"; id: number } | { n: "ex"; treinoId: number; exId: string } | { n: "done"; sessionId: string };

interface NavState {
  tab: Tab;
  stack: Route[];
  setTab: (t: Tab) => void;
  push: (r: Route) => void;
  pop: () => void;
  reset: () => void;
}

export const useNav = create<NavState>((set) => ({
  tab: "treinar",
  stack: [],
  setTab: (tab) => set({ tab, stack: [] }),
  push: (r) => set((s) => ({ stack: [...s.stack, r] })),
  pop: () => set((s) => ({ stack: s.stack.slice(0, -1) })),
  reset: () => set({ stack: [] }),
}));
