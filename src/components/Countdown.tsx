import { useEffect, useState } from "react";

const TARGET = new Date("2026-06-13T18:00:00-04:00").getTime();

function calc() {
  const diff = Math.max(0, TARGET - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return { d, h, m, s };
}

const pad = (n: number) => n.toString().padStart(2, "0");

export function Countdown() {
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex flex-col items-center gap-3 text-brand">
      <div className="font-display text-[clamp(3.5rem,12vw,11rem)] leading-none tabular-nums">
        {pad(t.d)}:{pad(t.h)}:{pad(t.m)}:{pad(t.s)}
      </div>
      <div className="text-xs font-semibold uppercase tracking-[0.3em]">
        Until FIFA World Cup 26™ Kickoff
      </div>
    </div>
  );
}
