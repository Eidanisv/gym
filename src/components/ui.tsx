"use client";
import type { ReactNode } from "react";
import { haptic } from "@/lib/feedback";

type IconName = "back" | "chev" | "check" | "dumb" | "hist" | "list" | "plus" | "x";

const PATHS: Record<IconName, ReactNode> = {
  back: <path d="M15 4L7 12l8 8" />,
  chev: <path d="M9 4l8 8-8 8" />,
  check: <path d="M4 12.5l5 5L20 6.5" />,
  dumb: <path d="M4 9v6M8 6v12M16 6v12M20 9v6M8 12h8" />,
  hist: <path d="M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7.5V12l3 2" />,
  list: <path d="M5 7h14M5 12h14M5 17h9" />,
  plus: <path d="M12 5v14M5 12h14" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
};

export function Icon({ name, size = 22, className = "", stroke = 2 }: { name: IconName; size?: number; className?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {PATHS[name]}
    </svg>
  );
}

export function Btn({
  children,
  onClick,
  kind = "primary",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: "primary" | "soft" | "danger";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-acc text-onacc",
    soft: "bg-accsoft text-acc",
    danger: "bg-sup text-err",
  }[kind];
  return (
    <button
      disabled={disabled}
      onClick={() => {
        haptic();
        onClick?.();
      }}
      className={`h-[50px] w-full rounded-full px-6 text-[17px] font-semibold transition active:scale-[0.98] disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = "", tone = "sup" }: { children: ReactNode; className?: string; tone?: "sup" | "soft" }) {
  return <div className={`overflow-hidden rounded-[12px] ${tone === "soft" ? "bg-accsoft" : "bg-sup"} ${className}`}>{children}</div>;
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-[12px] font-semibold uppercase tracking-wide text-acc ${className}`}>{children}</p>;
}

export function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-sup px-3 py-1.5 text-[12px] font-semibold">{children}</span>;
}

export function BackLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 text-[17px] text-acc">
      <Icon name="back" size={20} />
      {label}
    </button>
  );
}

export function Title({ title, sub }: { title: string; sub?: string }) {
  return (
    <div>
      <h1 className="text-[28px] font-semibold leading-tight">{title}</h1>
      {sub && <p className="mt-0.5 text-[14px] text-tx2">{sub}</p>}
    </div>
  );
}

export function CheckCircle({ state, size = 28 }: { state: "done" | "current" | "todo"; size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full ${state === "done" ? "bg-acc text-onacc" : `border-2 ${state === "current" ? "border-acc" : "border-bd"}`}`}
    >
      {state === "done" && <Icon name="check" size={size * 0.55} stroke={2.6} />}
    </span>
  );
}

export function Divider() {
  return <div className="h-px bg-bd" />;
}

export function SectionHead({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-2 pt-1">
      <h2 className="text-[21px] font-semibold">{title}</h2>
      {right && <span className="text-[14px] text-tx2">{right}</span>}
    </div>
  );
}
