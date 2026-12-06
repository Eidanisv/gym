"use client";
import { useEffect, useRef, useState } from "react";
import { useGym } from "@/lib/store";
import { REST_STEP } from "@/lib/plan";
import { fmtClock } from "@/lib/calc";
import { beep, haptic } from "@/lib/feedback";
import type { RestState } from "@/lib/types";
import { Btn, Card, Eyebrow } from "../ui";

const R = 120;
const C = 2 * Math.PI * R;

export function RestScreen({ rest }: { rest: RestState }) {
  const { adjustRest, skipRest } = useGym();
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const remaining = Math.max(0, Math.ceil((rest.endsAt - now) / 1000));
  const over = remaining === 0;

  useEffect(() => {
    if (over && !fired.current) {
      fired.current = true;
      haptic([250, 120, 250]);
      beep();
    }
    if (!over) fired.current = false;
  }, [over]);

  // Mantém a tela acesa durante o descanso (quando o aparelho suporta).
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {});
    return () => {
      lock?.release().catch(() => {});
    };
  }, []);

  const frac = Math.min(1, remaining / rest.total);

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-[480px] flex-col bg-bg px-4 pb-safe pt-safe">
      <div className="flex flex-col items-center gap-0.5 pt-2 text-center">
        <h1 className="text-[28px] font-semibold">{over ? "Descanso concluído" : "Descanso"}</h1>
        <p className="text-[14px] text-tx2">Série concluída · {rest.exName}</p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <div className="relative h-[260px] w-[260px]">
          <svg viewBox="0 0 260 260" className="-rotate-90">
            <circle cx="130" cy="130" r={R} fill="none" stroke="var(--c-bd)" strokeWidth="18" />
            <circle
              cx="130"
              cy="130"
              r={R}
              fill="none"
              stroke="var(--c-acc)"
              strokeWidth="18"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - frac)}
              style={{ transition: "stroke-dashoffset 0.25s linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-[56px] font-semibold tabular-nums leading-none ${over ? "text-acc" : ""}`}>{fmtClock(remaining)}</span>
            <span className="mt-1 text-[14px] text-tx2">de {fmtClock(rest.total)}</span>
          </div>
        </div>

        <Card className="flex w-full flex-col gap-0.5 px-4 py-3.5">
          <Eyebrow>Próxima</Eyebrow>
          <p className="text-[17px] font-semibold">{rest.next}</p>
        </Card>

        <div className="flex w-full gap-3">
          <Btn kind="soft" onClick={() => adjustRest(-REST_STEP)}>
            − {REST_STEP} s
          </Btn>
          <Btn kind="soft" onClick={() => adjustRest(REST_STEP)}>
            + {REST_STEP} s
          </Btn>
        </div>
      </div>

      <Btn onClick={skipRest}>{over ? "Voltar ao treino" : "Pular descanso"}</Btn>
    </div>
  );
}
