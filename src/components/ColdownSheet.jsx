// src/components/CooldownSheet.jsx
import React, { useEffect, useState } from "react";
import { getCooldownRemaining } from "../lib/quizStore"

export function msUntilFree() {
  return getCooldownRemaining();
}

function fmt(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m.toString().padStart(2,"0")}m : ${r.toString().padStart(2,"0")}s`;
}

export default function CooldownSheet({ open, onClose, onGoPro }) {
  const [left, setLeft] = useState(msUntilFree());
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setLeft(msUntilFree()), 1000);
    return () => clearInterval(t);
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={onClose}/>
      <div className="absolute inset-x-0 bottom-0 bg-[#28224a] text-slate-100 rounded-t-3xl p-6 border-t border-slate-700">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-violet-600 grid place-items-center text-3xl shadow-xl">🔒</div>
        <div className="text-center text-2xl font-extrabold mt-4">Time till next free session:</div>
        <div className="text-center text-emerald-400 text-3xl font-extrabold mt-2">{fmt(left)}</div>
        <p className="text-center text-slate-300 mt-4">
          Get PRO to unlock unlimited access to Pattern Sniper, Trading Crash Course and more.
        </p>
        <button
          onClick={onGoPro}
          className="mt-6 w-full rounded-2xl bg-emerald-500 text-slate-900 font-semibold py-3 hover:brightness-95"
        >
          Unlock Unlimited Pattern Sniper
        </button>
      </div>
    </div>
  );
}
