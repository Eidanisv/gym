"use client";
import { useRef, useState } from "react";
import { useGym } from "@/lib/store";
import { PLAN, REST_DAYS, prescription } from "@/lib/plan";
import { fmtClock } from "@/lib/calc";
import { Card, Divider, Eyebrow, Title } from "../ui";

export function FichaScreen() {
  const [tid, setTid] = useState(1);
  const t = PLAN.find((x) => x.id === tid)!;
  const { exportData, importData, restSeconds } = useGym();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");

  const backup = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gym-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setMsg("Backup baixado.");
  };

  const restore = async (f: File | undefined) => {
    if (!f) return;
    if (!window.confirm("Restaurar o backup substitui o histórico atual. Continuar?")) return;
    setMsg(importData(await f.text()) ? "Backup restaurado." : "Arquivo inválido.");
  };

  return (
    <div className="flex flex-col gap-4 px-4 pb-6 pt-safe">
      <Title title="Minha ficha" sub="5 treinos · descanso na quinta e no domingo" />

      <div className="flex rounded-[10px] bg-sup p-[3px]">
        {PLAN.map((x) => (
          <button
            key={x.id}
            onClick={() => setTid(x.id)}
            className={`h-[34px] flex-1 rounded-[8px] text-[14px] font-semibold ${tid === x.id ? "border border-bd bg-bg text-tx" : "text-tx2"}`}
          >
            Treino {x.id}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between px-2 pt-1">
        <h2 className="text-[21px] font-semibold">{t.name}</h2>
        <span className="text-[14px] text-tx2">{t.exercises.length} exercícios</span>
      </div>

      <Card>
        {t.exercises.map((e, i) => (
          <div key={e.id}>
            {i > 0 && <Divider />}
            <div className="px-4 py-3">
              <p className="text-[17px] font-semibold">{e.name}</p>
              <p className="text-[14px] text-tx2">{prescription(e.sets)}</p>
              {e.note && <p className="text-[12px] text-acc">Como fazer: {e.note}</p>}
            </div>
          </div>
        ))}
      </Card>

      <Card className="flex flex-col gap-3 px-4 py-4">
        <Eyebrow>Descanso entre séries</Eyebrow>
        <p className="text-[14px]">
          Começa em {fmtClock(restSeconds)} (2 a 3 min) e pode ser ajustado em ±30 s durante o descanso. Dias de descanso: {REST_DAYS.includes(4) ? "quinta-feira e domingo" : ""}.
        </p>
      </Card>

      <Card className="flex flex-col gap-3 px-4 py-4">
        <Eyebrow>Seus dados</Eyebrow>
        <p className="text-[14px] text-tx2">Tudo fica salvo neste aparelho. Baixe um backup de vez em quando.</p>
        <div className="flex gap-3">
          <button onClick={backup} className="h-11 flex-1 rounded-full bg-accsoft text-[14px] font-semibold text-acc">
            Baixar backup
          </button>
          <button onClick={() => fileRef.current?.click()} className="h-11 flex-1 rounded-full bg-accsoft text-[14px] font-semibold text-acc">
            Restaurar backup
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => restore(e.target.files?.[0])} />
        </div>
        {msg && <p className="text-[12px] text-tx2">{msg}</p>}
      </Card>
    </div>
  );
}
