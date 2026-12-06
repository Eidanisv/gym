"use client";
import { useEffect, useState } from "react";
import { useNav, type Tab } from "@/lib/nav";
import { useGym } from "@/lib/store";
import { Icon } from "./ui";
import { Home } from "./screens/home";
import { TreinoScreen } from "./screens/treino";
import { ExerciseScreen } from "./screens/exercise";
import { RestScreen } from "./screens/rest";
import { DoneScreen } from "./screens/done";
import { HistoryScreen } from "./screens/history";
import { FichaScreen } from "./screens/ficha";

const TABS: { id: Tab; label: string; icon: "dumb" | "hist" | "list" }[] = [
  { id: "treinar", label: "Treinar", icon: "dumb" },
  { id: "historico", label: "Histórico", icon: "hist" },
  { id: "ficha", label: "Ficha", icon: "list" },
];

export function App() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { tab, stack, setTab } = useNav();
  const rest = useGym((s) => s.rest);

  if (!mounted) return <div className="min-h-dvh bg-bg" />;

  const route = stack[stack.length - 1];

  let body;
  if (route?.n === "treino") body = <TreinoScreen id={route.id} />;
  else if (route?.n === "ex") body = <ExerciseScreen treinoId={route.treinoId} exId={route.exId} />;
  else if (route?.n === "done") body = <DoneScreen sessionId={route.sessionId} />;
  else if (tab === "historico") body = <HistoryScreen />;
  else if (tab === "ficha") body = <FichaScreen />;
  else body = <Home />;

  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-bg">
      <main className="flex flex-1 flex-col">{body}</main>
      {!route && (
        <nav className="sticky bottom-0 border-t border-bd bg-bg pb-safe">
          <ul className="flex px-2 pt-2">
            {TABS.map((t) => (
              <li key={t.id} className="flex-1">
                <button onClick={() => setTab(t.id)} className={`flex w-full flex-col items-center gap-1 py-1 ${tab === t.id ? "text-acc" : "text-tx2"}`}>
                  <Icon name={t.icon} size={26} />
                  <span className="text-[12px] font-semibold">{t.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {rest && <RestScreen rest={rest} />}
    </div>
  );
}
