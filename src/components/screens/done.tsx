"use client";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { getTreino } from "@/lib/plan";
import { fmtDuration, fmtKg, fmtToday, sessionRecords, sessionStats } from "@/lib/calc";
import { Btn, Card, Eyebrow, Icon } from "../ui";

export function DoneScreen({ sessionId }: { sessionId: string }) {
  const sessions = useGym((s) => s.sessions);
  const reset = useNav((s) => s.reset);
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return null;
  const t = getTreino(session.treinoId)!;
  const st = sessionStats(session);
  const records = sessionRecords(session, sessions);

  return (
    <div className="flex flex-1 flex-col px-4 pb-safe pt-safe">
      <div className="flex flex-1 flex-col items-center justify-center gap-5">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-acc text-onacc">
          <Icon name="check" size={52} stroke={2.2} />
        </span>
        <div className="text-center">
          <h1 className="text-[28px] font-semibold">Treino {t.id} concluído</h1>
          <p className="mt-1 text-[14px] text-tx2">Bom trabalho! {fmtToday(new Date(session.finishedAt ?? Date.now()))}</p>
        </div>

        <Card className="grid w-full grid-cols-3 px-2 py-4 text-center">
          <div>
            <p className="text-[21px] font-semibold">{fmtDuration(st.duration)}</p>
            <p className="text-[12px] text-tx2">Duração</p>
          </div>
          <div>
            <p className="text-[21px] font-semibold">{fmtKg(st.volume)} kg</p>
            <p className="text-[12px] text-tx2">Volume</p>
          </div>
          <div>
            <p className="text-[21px] font-semibold">{st.series}</p>
            <p className="text-[12px] text-tx2">Séries</p>
          </div>
        </Card>

        {records.length > 0 && (
          <Card tone="soft" className="flex w-full flex-col gap-0.5 px-4 py-3.5">
            <Eyebrow>{records.length > 1 ? "Novos recordes" : "Novo recorde"}</Eyebrow>
            {records.map((r) => (
              <p key={r.name} className="text-[17px] font-semibold">
                {r.name} · {fmtKg(r.kg)} kg{r.reps ? ` × ${r.reps} reps` : ""}
              </p>
            ))}
          </Card>
        )}
      </div>
      <Btn onClick={reset}>Salvar e fechar</Btn>
    </div>
  );
}
