"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { REST_DEFAULT_SECONDS, REST_STEP, getTreino } from "./plan";
import { finished } from "./calc";
import type { RestState, Session, SetLog } from "./types";

interface GymState {
  sessions: Session[];
  activeId: string | null;
  rest: RestState | null;
  restSeconds: number;

  startSession: (treinoId: number) => string;
  discardSession: (id: string) => void;
  finishSession: (id: string) => void;
  updateSet: (sid: string, exId: string, idx: number, patch: Partial<SetLog>) => void;
  toggleSet: (sid: string, exId: string, idx: number) => void;
  addSet: (sid: string, exId: string) => void;
  startRest: (exName: string, next: string) => void;
  adjustRest: (delta: number) => void;
  skipRest: () => void;
  exportData: () => string;
  importData: (json: string) => boolean;
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const useGym = create<GymState>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeId: null,
      rest: null,
      restSeconds: REST_DEFAULT_SECONDS,

      startSession: (treinoId) => {
        const { sessions, activeId } = get();
        const cur = sessions.find((s) => s.id === activeId);
        if (cur && cur.treinoId === treinoId) return cur.id;
        const t = getTreino(treinoId);
        if (!t) return "";
        // Pré-preenche a carga com a da última vez que este treino foi feito.
        const last = finished(sessions).find((s) => s.treinoId === treinoId);
        const logs: Record<string, SetLog[]> = {};
        for (const e of t.exercises) {
          logs[e.id] = e.sets.map((st, i) => ({
            kind: st.kind,
            target: st.target,
            kg: last?.logs[e.id]?.[i]?.kg ?? "",
            reps: "",
            done: false,
          }));
        }
        const id = uid();
        const next: Session = { id, treinoId, startedAt: Date.now(), logs };
        set({ sessions: [...sessions.filter((s) => s.id !== activeId || s.finishedAt), next], activeId: id, rest: null });
        return id;
      },

      discardSession: (id) => set((st) => ({ sessions: st.sessions.filter((s) => s.id !== id), activeId: st.activeId === id ? null : st.activeId, rest: null })),

      finishSession: (id) =>
        set((st) => ({
          sessions: st.sessions.map((s) => (s.id === id ? { ...s, finishedAt: Date.now() } : s)),
          activeId: st.activeId === id ? null : st.activeId,
          rest: null,
        })),

      updateSet: (sid, exId, idx, patch) =>
        set((st) => ({
          sessions: st.sessions.map((s) =>
            s.id !== sid ? s : { ...s, logs: { ...s.logs, [exId]: s.logs[exId].map((l, i) => (i === idx ? { ...l, ...patch } : l)) } },
          ),
        })),

      toggleSet: (sid, exId, idx) =>
        set((st) => ({
          sessions: st.sessions.map((s) => {
            if (s.id !== sid) return s;
            const logs = s.logs[exId].map((l) => ({ ...l }));
            const cur = logs[idx];
            cur.done = !cur.done;
            // Ao concluir, leva a mesma carga para a próxima série (se ainda estiver vazia).
            if (cur.done && logs[idx + 1] && !logs[idx + 1].kg) logs[idx + 1].kg = cur.kg;
            return { ...s, logs: { ...s.logs, [exId]: logs } };
          }),
        })),

      addSet: (sid, exId) =>
        set((st) => ({
          sessions: st.sessions.map((s) => {
            if (s.id !== sid) return s;
            const logs = s.logs[exId];
            const last = logs[logs.length - 1];
            return { ...s, logs: { ...s.logs, [exId]: [...logs, { kind: "valida", target: last?.target ?? "", kg: last?.kg ?? "", reps: "", done: false }] } };
          }),
        })),

      startRest: (exName, next) => {
        const total = get().restSeconds;
        set({ rest: { endsAt: Date.now() + total * 1000, total, exName, next } });
      },
      adjustRest: (delta) =>
        set((st) => {
          if (!st.rest) return st;
          const total = Math.max(REST_STEP, st.rest.total + delta);
          return { rest: { ...st.rest, total, endsAt: st.rest.endsAt + delta * 1000 } };
        }),
      skipRest: () => set({ rest: null }),

      exportData: () => JSON.stringify({ app: "gym", v: 1, sessions: get().sessions }, null, 2),
      importData: (json) => {
        try {
          const d = JSON.parse(json);
          if (d?.app !== "gym" || !Array.isArray(d.sessions)) return false;
          set({ sessions: d.sessions, activeId: null, rest: null });
          return true;
        } catch {
          return false;
        }
      },
    }),
    {
      name: "gym-v1",
      partialize: (s) => ({ sessions: s.sessions, activeId: s.activeId, rest: s.rest, restSeconds: s.restSeconds }),
    },
  ),
);
