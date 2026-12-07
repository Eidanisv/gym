"use client";
import { useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis } from "recharts";
import { useGym } from "@/lib/store";
import { PLAN, getTreino } from "@/lib/plan";
import { bestKg, doneSets, finished, fmtDuration, fmtKg, fmtShortDate, num, sessionStats } from "@/lib/calc";
import { Card, Divider, SectionHead, Title } from "../ui";

const ALL = PLAN.flatMap((t) => t.exercises.map((e) => ({ id: e.id, label: e.name })));

export function HistoryScreen() {
  const sessions = useGym((s) => s.sessions);
  const done = useMemo(() => finished(sessions), [sessions]);
  const [exId, setExId] = useState("t2-supino");
  const [open, setOpen] = useState<string | null>(null);

  // Maior carga por treino, do mais antigo para o mais novo (até 10 pontos).
  const data = useMemo(() => {
    const pts = done
      .filter((s) => bestKg(s, exId) > 0)
      .reverse()
      .slice(-10)
      .map((s) => {
        const d = new Date(s.finishedAt ?? s.startedAt);
        return { d: `${d.getDate()}/${d.getMonth() + 1}`, kg: bestKg(s, exId) };
      });
    return pts;
  }, [done, exId]);
  const top = data.length ? Math.max(...data.map((p) => p.kg)) : 0;

  return (
    <div className="flex flex-col gap-4 px-4 pb-6 pt-safe">
      <Title title="Histórico" />

      <Card className="flex flex-col gap-3 px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <select
              value={exId}
              onChange={(e) => setExId(e.target.value)}
              className="w-full truncate bg-transparent text-[17px] font-semibold outline-none"
              aria-label="Exercício do gráfico"
            >
              {PLAN.map((t) => (
                <optgroup key={t.id} label={`Treino ${t.id} · ${t.name}`} className="bg-sup">
                  {t.exercises.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <p className="text-[14px] text-tx2">Maior carga por treino</p>
          </div>
          <p className="text-[21px] font-semibold text-acc">{top ? `${fmtKg(top)} kg` : "—"}</p>
        </div>
        {data.length > 0 ? (
          <div className="h-[130px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="d" axisLine={false} tickLine={false} tick={{ fill: "var(--c-tx2)", fontSize: 11 }} />
                <Bar dataKey="kg" fill="var(--c-acc)" radius={[6, 6, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-6 text-center text-[14px] text-tx2">Sem registros deste exercício ainda. Conclua séries com carga para ver a evolução.</p>
        )}
      </Card>

      <SectionHead title="Treinos recentes" />
      {done.length === 0 ? (
        <Card className="px-4 py-6 text-center text-[14px] text-tx2">Nenhum treino concluído ainda.</Card>
      ) : (
        <Card>
          {done.slice(0, 30).map((s, i) => {
            const t = getTreino(s.treinoId);
            const st = sessionStats(s);
            const isOpen = open === s.id;
            return (
              <div key={s.id}>
                {i > 0 && <Divider />}
                <button onClick={() => setOpen(isOpen ? null : s.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-semibold">
                      Treino {s.treinoId} · {t?.name}
                    </span>
                    <span className="block text-[14px] text-tx2">{fmtShortDate(s.finishedAt ?? s.startedAt)}</span>
                  </span>
                  <span className="text-right text-[12px] text-tx2">
                    {fmtDuration(st.duration)}
                    <br />
                    {st.series} {st.series === 1 ? "série" : "séries"}
                  </span>
                </button>
                {isOpen && (
                  <div className="flex flex-col gap-2 px-4 pb-3">
                    {t?.exercises.map((e) => {
                      const ds = doneSets(s.logs[e.id] ?? []);
                      if (!ds.length) return null;
                      return (
                        <div key={e.id}>
                          <p className="text-[14px] font-semibold">{e.name}</p>
                          <p className="text-[12px] text-tx2">{ds.map((l) => `${l.kg ? `${fmtKg(num(l.kg))} kg` : "corpo"} × ${l.reps}`).join(" · ")}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}

export { ALL as ALL_EXERCISES };
