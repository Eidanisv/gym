import type { Exercise, SetKind, SetTemplate, Treino } from "./types";

// Ficha do Daniel (PDF "Treino_Daniel"). 5 treinos; descanso quinta-feira e domingo.
export const REST_DAYS = [4, 0]; // getDay(): quinta = 4, domingo = 0
export const REST_DEFAULT_SECONDS = 150; // 2:30, ajuste de ±30 s
export const REST_STEP = 30;

const s = (kind: SetKind, target: string, n = 1): SetTemplate[] =>
  Array.from({ length: n }, () => ({ kind, target }));

const ex = (id: string, name: string, sets: SetTemplate[], note?: string): Exercise => ({ id, name, sets, note });

export const PLAN: Treino[] = [
  {
    id: 1,
    name: "Costas e bíceps",
    exercises: [
      ex("t1-puxada", "Puxada supinada Mapfit", [...s("aquec", "15"), ...s("reconh", "8"), ...s("valida", "6 a 10", 2)]),
      ex("t1-remada-baixa", "Remada baixa aberta", s("valida", "10 a 12", 4), "Carga moderada, focar na contração."),
      ex("t1-remada-art", "Remada articulada neutra", s("valida", "8 a 10", 3), 'PC 1" · excêntrica lenta.'),
      ex("t1-pulldown", "Pulldown unilateral crossover", s("falha", "falha", 2)),
      ex("t1-rosca", "Rosca direta com halter sentado", [...s("moderada", "10"), ...s("valida", "6 a 8", 2), ...s("backoff", "falha")]),
    ],
  },
  {
    id: 2,
    name: "Peito, tríceps e ombro",
    exercises: [
      ex("t2-supino", "Supino reto barra", [...s("aquec", "12"), ...s("reconh", "6 a 8"), ...s("valida", "6 a 10", 2)]),
      ex(
        "t2-crucifixo-inc",
        "Crucifixo inclinado máquina",
        s("valida", "10 a 12", 3),
        "A máquina não permite usar muita carga. Focar na contração máxima e explorar a amplitude total.",
      ),
      ex("t2-voador", "Crucifixo voador", s("valida", "6 a 8", 3)),
      ex("t2-paralela", "Paralela", s("falha", "falha", 2)),
      ex("t2-triceps-frances", "Tríceps francês máquina", [...s("leve", "8 a 10"), ...s("valida", "6 a 8", 3)], "A primeira série é mais leve."),
      ex("t2-elevacao", "Elevação lateral unilateral banco 45°", s("valida", "10 a 12", 3)),
    ],
  },
  {
    id: 3,
    name: "Pernas",
    exercises: [
      ex("t3-agacho", "Agachamento livre", [...s("aquec", "12"), ...s("reconh", "8"), ...s("valida", "6 a 10", 2)]),
      ex("t3-extensora", "Extensora", s("valida", "8 a 10", 4)),
      ex("t3-legpress", "Leg press 45° unilateral", [...s("moderada", "12"), ...s("valida", "8 a 10", 2)]),
      ex("t3-adutora", "Adutora", s("valida", "10 a 12", 3)),
      ex("t3-flexora", "Cadeira flexora unilateral", [...s("aquec", "12"), ...s("valida", "8 a 10", 3)]),
    ],
  },
  {
    id: 4,
    name: "Superior completo",
    exercises: [
      ex("t4-supino-halter", "Supino 45° halter", [...s("aquec", "12"), ...s("reconh", "8"), ...s("valida", "8 a 10", 2)]),
      ex("t4-serrote", "Remada serrote", [...s("aquec", "10 a 12"), ...s("prep", "6 a 8"), ...s("valida", "6 a 8", 2)], "Nas séries válidas, foco na técnica."),
      ex("t4-militar", "Desenvolvimento militar", s("valida", "8 a 10", 3)),
      ex("t4-triceps-testa", "Tríceps testa crossover banco 45°", s("valida", "8 a 10", 3)),
      ex("t4-concentrada", "Rosca concentrada", s("valida", "8 a 10", 3)),
    ],
  },
  {
    id: 5,
    name: "Posterior e panturrilha",
    exercises: [
      ex("t5-mesa", "Mesa flexora", [...s("aquec", "12"), ...s("prep", "6 a 8"), ...s("valida", "6 a 8", 2), ...s("backoff", "falha")]),
      ex("t5-stiff", "Stiff barra", [...s("moderada", "10 a 12"), ...s("reconh", "6"), ...s("valida", "6 a 8", 2)]),
      ex("t5-bulgaro", "Búlgaro máquina", [...s("reconh", "8"), ...s("valida", "6 a 10", 3)]),
      ex("t5-romano", "Banco romano", s("valida", "10 a 12", 3)),
      ex("t5-panturrilha", "Panturrilha banco", s("valida", "10 a 12", 3)),
    ],
  },
];

export const KIND_TAG: Record<SetKind, string> = {
  aquec: "Aquec.",
  reconh: "Reconh.",
  prep: "Prep.",
  moderada: "Moderada",
  leve: "Leve",
  valida: "Válida",
  falha: "Falha",
  backoff: "Back off",
};

/** Séries "de trabalho" destacadas em verde; aquecimento e reconhecimento ficam apagados. */
export const WORK_KINDS: SetKind[] = ["valida", "falha", "backoff"];

const KIND_RUN: Record<SetKind, string> = {
  aquec: " aquec.",
  reconh: " reconh.",
  prep: " prep.",
  moderada: " moderada",
  leve: " mais leve",
  valida: "",
  falha: "",
  backoff: " (back off)",
};

/** "1×15 aquec. · 1×8 reconh. · 2×6 a 10" */
export function prescription(sets: SetTemplate[]): string {
  const runs: { key: string; n: number; t: SetTemplate }[] = [];
  for (const t of sets) {
    const key = `${t.kind}|${t.target}`;
    const last = runs[runs.length - 1];
    if (last && last.key === key) last.n++;
    else runs.push({ key, n: 1, t });
  }
  return runs.map((r) => `${r.n}×${r.t.target}${KIND_RUN[r.t.kind]}`).join(" · ");
}

export const getTreino = (id: number) => PLAN.find((t) => t.id === id);
export const findExercise = (treinoId: number, exId: string) => getTreino(treinoId)?.exercises.find((e) => e.id === exId);
