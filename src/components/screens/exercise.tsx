"use client";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { KIND_TAG, WORK_KINDS, findExercise, getTreino, prescription } from "@/lib/plan";
import { finished, fmtClock, fmtShortDate } from "@/lib/calc";
import { haptic } from "@/lib/feedback";
import { BackLink, Btn, Card, CheckCircle, Chip, Eyebrow, Icon, Title } from "../ui";

export function ExerciseScreen({ treinoId, exId }: { treinoId: number; exId: string }) {
  const ex = findExercise(treinoId, exId)!;
  const t = getTreino(treinoId)!;
  const { sessions, activeId, restSeconds, updateSet, toggleSet, addSet, startRest } = useGym();
  const pop = useNav((s) => s.pop);
  const session = sessions.find((s) => s.id === activeId);
  const logs = session?.logs[exId];
  const last = finished(sessions).find((s) => s.treinoId === treinoId && s.logs[exId]?.some((l) => l.done));

  if (!session || !logs) {
    return (
      <div className="flex flex-col gap-4 px-4 pt-safe">
        <BackLink label={`Treino ${treinoId}`} onClick={pop} />
        <p className="text-tx2">Comece o treino para registrar as séries.</p>
      </div>
    );
  }

  const nextIdx = logs.findIndex((l) => !l.done);
  const allDone = nextIdx === -1;
  const canFinishSet = !allDone && logs[nextIdx].reps.trim() !== "";

  const complete = (idx: number) => {
    const l = logs[idx];
    if (!l.done && l.reps.trim() === "") return;
    const becoming = !l.done;
    toggleSet(session.id, exId, idx);
    haptic(10);
    if (becoming && idx < logs.length - 1) {
      const nx = logs[idx + 1];
      startRest(ex.name, `Série ${idx + 2} de ${logs.length} · ${KIND_TAG[nx.kind]} · ${nx.target === "falha" ? "até a falha" : `${nx.target} reps`}`);
    }
  };

  const idxAfter = t.exercises.findIndex((e) => e.id === exId);
  const nextEx = t.exercises[idxAfter + 1];

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-4 px-4 pt-safe">
        <BackLink label={`Treino ${treinoId}`} onClick={pop} />
        <Title title={ex.name} />
        <div className="flex flex-wrap gap-2">
          <Chip>{logs.length} séries</Chip>
          <Chip>Descanso {fmtClock(restSeconds)}</Chip>
        </div>

        <Card tone="soft" className="flex flex-col gap-0.5 px-4 py-3.5">
          <Eyebrow>Ficha</Eyebrow>
          <p className="text-[14px]">{prescription(ex.sets)}</p>
        </Card>

        {ex.note && (
          <Card className="flex flex-col gap-0.5 px-4 py-3.5">
            <Eyebrow>Como fazer</Eyebrow>
            <p className="text-[14px]">{ex.note}</p>
          </Card>
        )}

        {last && (
          <Card className="flex flex-col gap-0.5 px-4 py-3.5">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-tx2">Última vez · {fmtShortDate(last.finishedAt ?? last.startedAt)}</p>
            <p className="text-[14px]">
              {last.logs[exId]
                .filter((l) => l.done)
                .map((l) => `${l.kg ? `${l.kg} kg` : "peso do corpo"} × ${l.reps}`)
                .join(" · ")}
            </p>
          </Card>
        )}

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5 pt-1 text-[12px] font-semibold uppercase tracking-wide text-tx2">
            <span className="w-14 text-center">Série</span>
            <span className="flex-1 text-center">Kg</span>
            <span className="flex-1 text-center">Reps</span>
            <span className="w-7" />
          </div>
          {logs.map((l, i) => {
            const state = l.done ? "done" : i === nextIdx ? "current" : "todo";
            return (
              <div key={i} className="flex items-center gap-2.5">
                <div className="flex w-14 flex-col items-center leading-tight">
                  <span className={`text-[17px] font-semibold ${state === "todo" ? "text-tx2" : ""}`}>{i + 1}</span>
                  <span className={`text-[12px] ${WORK_KINDS.includes(l.kind) ? "text-acc" : "text-tx2"}`}>{KIND_TAG[l.kind]}</span>
                </div>
                <input
                  inputMode="decimal"
                  value={l.kg}
                  placeholder="—"
                  onChange={(e) => updateSet(session.id, exId, i, { kg: e.target.value })}
                  className={`h-11 min-w-0 flex-1 rounded-[10px] text-center text-[17px] font-semibold outline-none ${state === "current" ? "border-2 border-acc bg-bg" : "bg-sup"}`}
                />
                <input
                  inputMode="numeric"
                  value={l.reps}
                  placeholder={l.target === "falha" ? "falha" : l.target}
                  onChange={(e) => updateSet(session.id, exId, i, { reps: e.target.value })}
                  className="h-11 min-w-0 flex-1 rounded-[10px] bg-sup text-center text-[17px] font-semibold outline-none"
                />
                <button onClick={() => complete(i)} aria-label={`Concluir série ${i + 1}`} className="shrink-0">
                  <CheckCircle state={state} />
                </button>
              </div>
            );
          })}
        </div>

        <button onClick={() => addSet(session.id, exId)} className="flex items-center justify-center gap-1 py-2 text-[17px] font-semibold text-acc">
          <Icon name="plus" size={18} /> Adicionar série
        </button>
      </div>

      <div className="sticky bottom-0 mt-4 flex flex-col gap-2 bg-bg px-4 pb-safe pt-3">
        {allDone ? (
          <Btn onClick={pop}>{nextEx ? "Exercício concluído · voltar à lista" : "Último exercício concluído"}</Btn>
        ) : (
          <>
            <Btn disabled={!canFinishSet} onClick={() => complete(nextIdx)}>
              {nextIdx === logs.length - 1 ? `Concluir série ${nextIdx + 1}` : `Concluir série ${nextIdx + 1} e descansar`}
            </Btn>
            <p className="text-center text-[12px] text-tx2">{canFinishSet ? `O descanso de ${fmtClock(restSeconds)} começa sozinho` : "Preencha as repetições para concluir a série"}</p>
          </>
        )}
      </div>
    </div>
  );
}
