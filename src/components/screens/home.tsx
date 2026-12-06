"use client";
import { useMemo } from "react";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { PLAN, REST_DAYS, getTreino } from "@/lib/plan";
import { dayKey, daysAgo, finished, fmtToday, isRestDay, suggestedTreinoId, weekStart } from "@/lib/calc";
import { Btn, Card, Divider, Eyebrow, Icon, SectionHead } from "../ui";

const DAY_LETTERS = ["S", "T", "Q", "Q", "S", "S", "D"];

export function Home() {
  const sessions = useGym((s) => s.sessions);
  const activeId = useGym((s) => s.activeId);
  const startSession = useGym((s) => s.startSession);
  const push = useNav((s) => s.push);

  const now = new Date();
  const rest = isRestDay(now);
  const sugId = suggestedTreinoId(sessions);
  const sug = getTreino(sugId)!;
  const active = sessions.find((s) => s.id === activeId);
  const activeTreino = active ? getTreino(active.treinoId) : undefined;
  const done = useMemo(() => finished(sessions), [sessions]);

  const week = useMemo(() => {
    const start = weekStart(now);
    const doneKeys = new Set(done.map((s) => dayKey(s.finishedAt ?? s.startedAt)));
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return {
        letter: DAY_LETTERS[i],
        done: doneKeys.has(dayKey(d.getTime())),
        today: dayKey(d.getTime()) === dayKey(now.getTime()),
        rest: REST_DAYS.includes(d.getDay()),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  const weekDone = week.filter((d) => d.done).length;

  const begin = (id: number) => {
    startSession(id);
    push({ n: "treino", id });
  };

  return (
    <div className="flex flex-col gap-4 px-4 pb-6 pt-safe">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight">Treinar</h1>
          <p className="text-[14px] text-tx2">{fmtToday(now)}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sup text-[17px] font-semibold">D</span>
      </header>

      {active && activeTreino && (
        <Card tone="soft" className="flex flex-col gap-3 p-5">
          <Eyebrow>Treino em andamento</Eyebrow>
          <p className="text-[21px] font-semibold">
            Treino {activeTreino.id} · {activeTreino.name}
          </p>
          <Btn onClick={() => push({ n: "treino", id: activeTreino.id })}>Continuar treino</Btn>
        </Card>
      )}

      {!active && (
        <Card tone="soft" className="flex flex-col gap-3 p-5">
          <Eyebrow>{rest ? "Hoje é dia de descanso" : "Sugerido para hoje"}</Eyebrow>
          <p className="text-[21px] font-semibold">
            Treino {sug.id} · {sug.name}
          </p>
          <p className="text-[14px] text-tx2">
            {sug.exercises.length} exercícios · descanso na quinta e no domingo
          </p>
          <Btn onClick={() => begin(sug.id)}>{rest ? "Treinar mesmo assim" : "Começar treino"}</Btn>
        </Card>
      )}

      <Card className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <p className="text-[17px] font-semibold">Esta semana</p>
          <p className="text-[14px] text-tx2">{weekDone} de 5 treinos</p>
        </div>
        <div className="flex justify-between">
          {week.map((d, i) => (
            <span
              key={i}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-semibold ${
                d.done ? "bg-acc text-onacc" : d.today ? "border-2 border-acc text-acc" : "bg-bg text-tx2"
              } ${d.rest && !d.done ? "opacity-40" : ""}`}
            >
              {d.letter}
            </span>
          ))}
        </div>
      </Card>

      <SectionHead title="Sua ficha" />
      <Card>
        {PLAN.map((t, i) => {
          const last = done.find((s) => s.treinoId === t.id);
          return (
            <div key={t.id}>
              {i > 0 && <Divider />}
              <button onClick={() => begin(t.id)} className="flex w-full items-center gap-3.5 px-4 py-3 text-left">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accsoft text-[17px] font-semibold text-acc">{t.id}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold">
                    Treino {t.id} · {t.name}
                  </span>
                  <span className="block text-[14px] text-tx2">
                    {t.exercises.length} exercícios{last ? ` · feito ${daysAgo(last.finishedAt ?? last.startedAt)}` : ""}
                  </span>
                </span>
                <Icon name="chev" size={18} className="text-tx2" />
              </button>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
