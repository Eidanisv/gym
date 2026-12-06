"use client";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { getTreino, prescription } from "@/lib/plan";
import { exerciseDone } from "@/lib/calc";
import { BackLink, Btn, Card, CheckCircle, Divider, Icon, SectionHead, Title } from "../ui";

export function TreinoScreen({ id }: { id: number }) {
  const t = getTreino(id)!;
  const { sessions, activeId, startSession, finishSession, discardSession } = useGym();
  const { push, pop, reset } = useNav();
  const session = sessions.find((s) => s.id === activeId && s.treinoId === id);

  const doneCount = session ? t.exercises.filter((e) => exerciseDone(session.logs[e.id])).length : 0;
  const currentId = session ? t.exercises.find((e) => !exerciseDone(session.logs[e.id]))?.id : undefined;
  const pct = Math.round((doneCount / t.exercises.length) * 100);

  const finish = () => {
    if (!session) return;
    const any = Object.values(session.logs).some((l) => l.some((x) => x.done));
    if (!any) {
      if (window.confirm("Nenhuma série foi registrada. Descartar este treino?")) {
        discardSession(session.id);
        reset();
      }
      return;
    }
    const left = t.exercises.length - doneCount;
    if (left > 0 && !window.confirm(`Ainda faltam ${left} exercício(s). Finalizar assim mesmo?`)) return;
    finishSession(session.id);
    reset();
    push({ n: "done", sessionId: session.id });
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-4 px-4 pt-safe">
        <BackLink label="Treinos" onClick={pop} />
        <Title title={`Treino ${t.id}`} sub={t.name} />

        {session && (
          <Card className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[17px] font-semibold">
                {doneCount} de {t.exercises.length} exercícios feitos
              </p>
              <p className="text-[14px] text-tx2">{pct}%</p>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-bd">
              <div className="h-full rounded-full bg-acc transition-all" style={{ width: `${pct}%` }} />
            </div>
          </Card>
        )}

        <SectionHead title="Exercícios" right={session ? "Toque para registrar" : undefined} />
        <Card>
          {t.exercises.map((e, i) => {
            const state = !session ? "todo" : exerciseDone(session.logs[e.id]) ? "done" : e.id === currentId ? "current" : "todo";
            return (
              <div key={e.id}>
                {i > 0 && <Divider />}
                <button
                  disabled={!session}
                  onClick={() => push({ n: "ex", treinoId: id, exId: e.id })}
                  className={`flex w-full items-center gap-3.5 px-4 py-3 text-left ${state === "current" ? "bg-accsoft" : ""}`}
                >
                  <CheckCircle state={state} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-semibold">{e.name}</span>
                    <span className="block text-[14px] text-tx2">{prescription(e.sets)}</span>
                    {e.note && <span className="block text-[12px] text-acc">Como fazer: {e.note}</span>}
                  </span>
                  <Icon name="chev" size={18} className="text-tx2" />
                </button>
              </div>
            );
          })}
        </Card>
      </div>

      <div className="sticky bottom-0 mt-4 flex flex-col gap-2 bg-bg px-4 pb-safe pt-3">
        {session ? (
          <>
            <Btn kind="soft" onClick={finish}>
              Finalizar treino
            </Btn>
            <button
              className="py-1 text-[14px] text-tx2"
              onClick={() => {
                if (window.confirm("Descartar este treino e tudo que foi registrado nele?")) {
                  discardSession(session.id);
                  reset();
                }
              }}
            >
              Descartar treino
            </button>
          </>
        ) : (
          <Btn onClick={() => startSession(id)}>Começar treino</Btn>
        )}
      </div>
    </div>
  );
}
