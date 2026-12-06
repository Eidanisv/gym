export type SetKind =
  | "aquec"
  | "reconh"
  | "prep"
  | "moderada"
  | "leve"
  | "valida"
  | "falha"
  | "backoff";

/** Uma série prevista na ficha. `target` é o texto de repetições ("6 a 10", "falha"). */
export interface SetTemplate {
  kind: SetKind;
  target: string;
}

export interface Exercise {
  id: string;
  name: string;
  sets: SetTemplate[];
  /** "Técnica total" da ficha: como fazer o exercício. Só existe onde a ficha traz. */
  note?: string;
}

export interface Treino {
  id: number;
  name: string;
  exercises: Exercise[];
}

export interface SetLog {
  kind: SetKind;
  target: string;
  kg: string;
  reps: string;
  done: boolean;
}

export interface Session {
  id: string;
  treinoId: number;
  startedAt: number;
  finishedAt?: number;
  logs: Record<string, SetLog[]>;
}

export interface RestState {
  endsAt: number;
  total: number;
  exName: string;
  next: string;
}
