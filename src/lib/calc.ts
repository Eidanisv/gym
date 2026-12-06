import { PLAN, REST_DAYS, getTreino } from "./plan";
import type { Session, SetLog } from "./types";

export const num = (v: string): number => {
  const n = parseFloat((v || "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

export const fmtKg = (n: number): string => {
  const r = Math.round(n * 10) / 10;
  return r.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
};

export const fmtClock = (sec: number): string => {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export const fmtDuration = (ms: number): string => {
  const min = Math.max(1, Math.round(ms / 60000));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;
};

const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const WEEKDAYS_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const MONTHS_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const fmtToday = (d: Date) => `${cap(WEEKDAYS[d.getDay()])}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
export const fmtShortDate = (ts: number) => {
  const d = new Date(ts);
  return `${cap(WEEKDAYS_SHORT[d.getDay()])}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
};

export const dayKey = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

export const daysAgo = (ts: number, now = Date.now()): string => {
  const a = new Date(ts);
  const b = new Date(now);
  const diff = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / 86400000);
  if (diff <= 0) return "hoje";
  if (diff === 1) return "ontem";
  return `há ${diff} dias`;
};

export const isRestDay = (d = new Date()) => REST_DAYS.includes(d.getDay());

export const finished = (sessions: Session[]) => sessions.filter((s) => s.finishedAt).sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0));

/** Próximo treino do ciclo 1→5 depois do último concluído. */
export function suggestedTreinoId(sessions: Session[]): number {
  const last = finished(sessions)[0];
  if (!last) return 1;
  return (last.treinoId % PLAN.length) + 1;
}

export const doneSets = (logs: SetLog[]) => logs.filter((l) => l.done);

export function sessionStats(s: Session) {
  let series = 0;
  let volume = 0;
  for (const logs of Object.values(s.logs)) {
    for (const l of doneSets(logs)) {
      series++;
      volume += num(l.kg) * num(l.reps);
    }
  }
  const end = s.finishedAt ?? Date.now();
  return { series, volume, duration: end - s.startedAt };
}

export const exerciseDone = (logs: SetLog[] | undefined) => !!logs && logs.length > 0 && logs.every((l) => l.done);

/** Maior carga (kg) numa série concluída de um exercício dentro de uma sessão. */
export function bestKg(s: Session, exId: string): number {
  return Math.max(0, ...doneSets(s.logs[exId] ?? []).map((l) => num(l.kg)));
}

/** Recordes de carga da sessão (só quando já existia treino anterior do mesmo exercício). */
export function sessionRecords(s: Session, all: Session[]): { name: string; kg: number; reps: string }[] {
  const t = getTreino(s.treinoId);
  if (!t) return [];
  const before = finished(all).filter((x) => x.id !== s.id && (x.finishedAt ?? 0) < (s.finishedAt ?? Date.now()));
  const out: { name: string; kg: number; reps: string }[] = [];
  for (const e of t.exercises) {
    const kg = bestKg(s, e.id);
    if (!kg) continue;
    const prev = Math.max(0, ...before.map((x) => bestKg(x, e.id)));
    if (prev > 0 && kg > prev) {
      const top = doneSets(s.logs[e.id]).find((l) => num(l.kg) === kg);
      out.push({ name: e.name, kg, reps: top?.reps || "" });
    }
  }
  return out;
}

/** Segunda-feira 00:00 da semana de `d`. */
export function weekStart(d = new Date()): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const delta = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - delta);
  return x;
}
